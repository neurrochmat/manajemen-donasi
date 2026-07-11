<?php

namespace App\Jobs;

use App\Helpers\WhatsAppMessageFormatter;
use App\Models\NotificationLog;
use App\Models\Setting;
use App\Services\OpenWAService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class SendWhatsAppNotificationJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected string $notificationType;
    protected string $recipientPhone;
    protected array $payload;
    protected ?int $donationRequestId;
    protected ?int $pickupRouteId;
    protected ?int $sentByUserId;

    /**
     * Create a new job instance.
     */
    public function __construct(
        string $notificationType,
        string $recipientPhone,
        array $payload,
        ?int $donationRequestId = null,
        ?int $pickupRouteId = null,
        ?int $sentByUserId = null
    ) {
        $this->notificationType = $notificationType;
        $this->recipientPhone = $recipientPhone;
        $this->payload = $payload;
        $this->donationRequestId = $donationRequestId;
        $this->pickupRouteId = $pickupRouteId;
        $this->sentByUserId = $sentByUserId;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        // 1. Normalize Phone Number
        $normalizedPhone = WhatsAppMessageFormatter::normalizePhone($this->recipientPhone);

        // 2. Check Idempotency (prevent duplicate sends)
        $duplicateQuery = NotificationLog::where('notification_type', $this->notificationType)
            ->where('recipient_phone', $normalizedPhone)
            ->whereIn('status', ['sent', 'pending', 'skipped']);

        if ($this->donationRequestId) {
            $duplicateQuery->where('donation_request_id', $this->donationRequestId);
        }
        if ($this->pickupRouteId) {
            $duplicateQuery->where('pickup_route_id', $this->pickupRouteId);
        }

        if ($duplicateQuery->exists()) {
            NotificationLog::create([
                'donation_request_id' => $this->donationRequestId,
                'pickup_route_id' => $this->pickupRouteId,
                'recipient_phone' => $normalizedPhone,
                'notification_type' => $this->notificationType,
                'payload_json' => $this->payload,
                'status' => 'skipped',
                'failed_reason' => 'Bypass: duplicate notification prevented.',
                'sent_by_user_id' => $this->sentByUserId,
            ]);
            return;
        }

        // 3. Create Pending Log Record
        $log = NotificationLog::create([
            'donation_request_id' => $this->donationRequestId,
            'pickup_route_id' => $this->pickupRouteId,
            'recipient_phone' => $normalizedPhone,
            'notification_type' => $this->notificationType,
            'payload_json' => $this->payload,
            'status' => 'pending',
            'sent_by_user_id' => $this->sentByUserId,
        ]);

        // 4. Format Message Text
        $messageText = '';
        switch ($this->notificationType) {
            case 'form_received':
                $messageText = WhatsAppMessageFormatter::formReceived(
                    $this->payload['donor_name'] ?? 'Donatur',
                    $this->payload['request_code'] ?? '-'
                );
                break;
            case 'pickup_scheduled':
                $messageText = WhatsAppMessageFormatter::pickupScheduled(
                    $this->payload['donor_name'] ?? 'Donatur',
                    $this->payload['request_code'] ?? '-',
                    $this->payload['route_date'] ?? '-',
                    $this->payload['vehicle_name'] ?? '-',
                    $this->payload['driver_name'] ?? 'Driver'
                );
                break;
            case 'pickup_failed':
                $messageText = WhatsAppMessageFormatter::pickupFailed(
                    $this->payload['request_code'] ?? '-',
                    $this->payload['donor_name'] ?? 'Donatur',
                    $this->payload['driver_name'] ?? 'Driver',
                    $this->payload['failure_reason'] ?? '-'
                );
                break;
            case 'pickup_in_transit':
                $messageText = WhatsAppMessageFormatter::pickupInTransit(
                    $this->payload['donor_name'] ?? 'Donatur',
                    $this->payload['request_code'] ?? '-',
                    $this->payload['driver_name'] ?? 'Driver',
                    $this->payload['vehicle_name'] ?? 'Kendaraan',
                    $this->payload['plate_number'] ?? '-'
                );
                break;
            case 'pickup_completed':
                $messageText = WhatsAppMessageFormatter::pickupCompleted(
                    $this->payload['donor_name'] ?? 'Donatur',
                    $this->payload['request_code'] ?? '-'
                );
                break;
            default:
                $log->status = 'failed';
                $log->failed_reason = "Unsupported notification type: {$this->notificationType}";
                $log->save();
                return;
        }

        // 5. Fetch Configuration
        $baseUrl = Setting::getValue('openwa_base_url');
        $apiKey = Setting::getValue('openwa_api_key');

        // 6. Safe Local/Testing Environment Bypass
        if (app()->environment('testing') || $baseUrl === 'http://localhost:8001' || $apiKey === 'dummy_api_key' || !$baseUrl) {
            $log->status = 'skipped';
            $log->failed_reason = 'Bypass: Simulated successfully in local/testing.';
            $log->response_json = ['simulated' => true, 'message' => $messageText];
            $log->save();
            return;
        }

        // 7. Perform real OpenWA call
        try {
            $service = new OpenWAService($baseUrl, $apiKey);
            $result = $service->sendMessage($normalizedPhone, $messageText);

            $log->response_json = $result['body'];

            if ($result['successful']) {
                $log->status = 'sent';
                $log->sent_at = now();
            } else {
                $log->status = 'failed';
                $log->failed_reason = "OpenWA Gateway returned error code: " . $result['status_code'];
            }
            $log->save();
        } catch (\Exception $e) {
            $log->status = 'failed';
            $log->failed_reason = "HTTP Client Exception: " . $e->getMessage();
            $log->save();
        }
    }
}
