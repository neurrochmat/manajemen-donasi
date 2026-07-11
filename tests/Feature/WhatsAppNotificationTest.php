<?php

namespace Tests\Feature;

use App\Helpers\WhatsAppMessageFormatter;
use App\Jobs\SendWhatsAppNotificationJob;
use App\Models\DonationItem;
use App\Models\DonationRequest;
use App\Models\NotificationLog;
use App\Models\PickupRoute;
use App\Models\PickupRouteStop;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Queue;
use Tests\TestCase;

class WhatsAppNotificationTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $driver;
    protected Vehicle $vehicle;
    protected DonationRequest $donationRequest;
    protected PickupRoute $route;
    protected PickupRouteStop $stop;

    protected function setUp(): void
    {
        parent::setUp();

        // Create admin
        $this->admin = User::create([
            'name' => 'Admin User',
            'email' => 'admin@domain.com',
            'phone' => '081234567892',
            'password' => 'password',
            'role' => 'admin',
            'is_active' => true,
        ]);

        // Create driver
        $this->driver = User::create([
            'name' => 'Driver Active',
            'email' => 'driver@domain.com',
            'phone' => '081234567891',
            'password' => 'password',
            'role' => 'driver',
            'is_active' => true,
        ]);

        // Create vehicle
        $this->vehicle = Vehicle::create([
            'plate_number' => 'H1234AB',
            'vehicle_name' => 'Suzuki Carry',
            'vehicle_type' => 'mobil_pickup',
            'capacity_points' => 100,
            'status' => 'aktif',
        ]);

        // Create request
        $this->donationRequest = DonationRequest::create([
            'request_code' => 'DRN-20260708-0001',
            'donor_name' => 'John Doe',
            'donor_phone' => '0858-1234-5678',
            'address_text' => 'Semarang',
            'source_information' => 'instagram',
            'donation_method' => 'pickup',
            'status' => 'terverifikasi',
            'pickup_date_preferred' => '2026-07-10',
            'latitude' => -6.99,
            'longitude' => 110.42,
        ]);
        DonationItem::create([
            'donation_request_id' => $this->donationRequest->id,
            'item_name' => 'Kasur Busa',
            'item_category' => 'furnitur',
            'quantity' => 1,
            'size_category' => 'besar',
            'capacity_points' => 30,
        ]);

        // Create draft route assigned to active driver
        $this->route = PickupRoute::create([
            'route_code' => 'RTE-20260710-01',
            'route_date' => '2026-07-10',
            'vehicle_id' => $this->vehicle->id,
            'driver_user_id' => $this->driver->id,
            'depot_latitude' => -6.99,
            'depot_longitude' => 110.42,
            'total_stops' => 1,
            'total_capacity_points' => 100,
            'used_capacity_points' => 30,
            'status' => 'draft',
            'created_by_user_id' => $this->admin->id,
        ]);

        $this->stop = PickupRouteStop::create([
            'pickup_route_id' => $this->route->id,
            'donation_request_id' => $this->donationRequest->id,
            'stop_order' => 1,
            'stop_status' => 'menunggu',
            'contact_visible_to_driver' => false,
        ]);
    }

    /**
     * Test phone number normalization helper.
     */
    public function test_phone_number_normalization_helper()
    {
        $this->assertEquals('6281234567890', WhatsAppMessageFormatter::normalizePhone('0812-3456-7890'));
        $this->assertEquals('6281234567890', WhatsAppMessageFormatter::normalizePhone('+62 812-3456-7890'));
        $this->assertEquals('6281234567890', WhatsAppMessageFormatter::normalizePhone('6281234567890'));
    }

    /**
     * Test public donation submission dispatches WhatsApp notification job.
     */
    public function test_public_donation_dispatches_notification_job()
    {
        Queue::fake();

        $response = $this->postJson('/api/v1/public/donations', [
            'donor_name' => 'Fulan',
            'donor_phone' => '081299998888',
            'address_text' => 'Semarang Barat',
            'source_information' => 'instagram',
            'donation_method' => 'pickup',
            'pickup_date_preferred' => '2026-07-15',
            'time_window' => 'pagi',
            'latitude' => -6.992,
            'longitude' => 110.415,
            'items' => [
                [
                    'item_name' => 'Buku Pelajaran',
                    'item_category' => 'buku',
                    'quantity' => 5,
                    'size_category' => 'kecil',
                ]
            ],
            'photos' => [
                UploadedFile::fake()->create('item.jpg', 100)
            ]
        ]);

        $response->assertStatus(201);
        Queue::assertPushed(SendWhatsAppNotificationJob::class);
    }

    /**
     * Test assigning vehicle/driver to route dispatches scheduled notifications.
     */
    public function test_route_assignment_dispatches_notification_job_and_changes_route_status_to_scheduled()
    {
        Queue::fake();

        $response = $this->actingAs($this->admin, 'sanctum')
            ->patchJson("/api/v1/admin/pickup-routes/{$this->route->id}/assign", [
                'vehicle_id' => $this->vehicle->id,
                'driver_user_id' => $this->driver->id,
            ]);

        $response->assertStatus(200);
        $this->assertEquals('dijadwalkan', $this->route->fresh()->status);
        Queue::assertPushed(SendWhatsAppNotificationJob::class);
    }

    /**
     * Test driver failure dispatches notification job to active admin.
     */
    public function test_driver_failure_dispatches_notification_job_to_active_admin()
    {
        Queue::fake();

        // Transition stop to dalam_perjalanan first
        $this->stop->stop_status = 'dalam_perjalanan';
        $this->stop->save();

        $response = $this->actingAs($this->driver, 'sanctum')
            ->patchJson("/api/v1/driver/pickup-route-stops/{$this->stop->id}/status", [
                'stop_status' => 'gagal',
                'failure_reason' => 'Donatur sedang keluar kota.',
            ]);

        $response->assertStatus(200);
        Queue::assertPushed(SendWhatsAppNotificationJob::class);
    }

    /**
     * Test driver failure logs failure if no active admin registered.
     */
    public function test_driver_failure_fails_if_no_active_admin_registered()
    {
        // Deactivate the admin
        $this->admin->is_active = false;
        $this->admin->save();

        $this->stop->stop_status = 'dalam_perjalanan';
        $this->stop->save();

        $response = $this->actingAs($this->driver, 'sanctum')
            ->patchJson("/api/v1/driver/pickup-route-stops/{$this->stop->id}/status", [
                'stop_status' => 'gagal',
                'failure_reason' => 'Donatur sedang keluar kota.',
            ]);

        $response->assertStatus(200);

        // A log should be created with 'failed' status and reason
        $this->assertDatabaseHas('notification_logs', [
            'status' => 'failed',
            'failed_reason' => 'Konfigurasi telepon admin tidak lengkap atau tidak ada admin aktif.',
            'notification_type' => 'pickup_failed',
        ]);
    }

    /**
     * Test job creates skipped log and runs safely in testing environment.
     */
    public function test_skipped_status_logged_in_testing_environment()
    {
        // Run the job synchronously
        SendWhatsAppNotificationJob::dispatch(
            'form_received',
            '081234567890',
            [
                'donor_name' => 'Budi',
                'request_code' => 'DRN-1111'
            ],
            $this->donationRequest->id
        );

        // Log must be created as 'skipped' since we are in PHPUnit test environment
        $this->assertDatabaseHas('notification_logs', [
            'recipient_phone' => '6281234567890',
            'notification_type' => 'form_received',
            'status' => 'skipped',
            'failed_reason' => 'Bypass: Simulated successfully in local/testing.',
        ]);
    }

    /**
     * Test idempotency prevents sending duplicate notifications.
     */
    public function test_idempotency_prevents_duplicate_notifications()
    {
        // Send first notification
        SendWhatsAppNotificationJob::dispatch(
            'form_received',
            '081234567890',
            [
                'donor_name' => 'Budi',
                'request_code' => 'DRN-1111'
            ],
            $this->donationRequest->id
        );

        $this->assertDatabaseHas('notification_logs', [
            'recipient_phone' => '6281234567890',
            'status' => 'skipped',
        ]);

        // Send second notification (duplicate)
        SendWhatsAppNotificationJob::dispatch(
            'form_received',
            '081234567890',
            [
                'donor_name' => 'Budi',
                'request_code' => 'DRN-1111'
            ],
            $this->donationRequest->id
        );

        // The second one must be logged with duplicate bypass reason
        $logs = NotificationLog::where('recipient_phone', '6281234567890')
            ->where('notification_type', 'form_received')
            ->get();

        $this->assertCount(2, $logs);
        $this->assertEquals('Bypass: duplicate notification prevented.', $logs[1]->failed_reason);
        $this->assertEquals('skipped', $logs[1]->status);
    }

    /**
     * Test driver starts trip dispatches notification job to donor.
     */
    public function test_driver_starts_trip_dispatches_notification_job_to_donor()
    {
        Queue::fake();

        $response = $this->actingAs($this->driver, 'sanctum')
            ->patchJson("/api/v1/driver/pickup-route-stops/{$this->stop->id}/status", [
                'stop_status' => 'dalam_perjalanan',
            ]);

        $response->assertStatus(200);
        Queue::assertPushed(SendWhatsAppNotificationJob::class);
    }

    /**
     * Test driver completes trip dispatches notification job to donor.
     */
    public function test_driver_completes_trip_dispatches_notification_job_to_donor()
    {
        Queue::fake();

        // First transition to dalam_perjalanan (valid matrix state transition)
        $this->stop->stop_status = 'dalam_perjalanan';
        $this->stop->save();

        $response = $this->actingAs($this->driver, 'sanctum')
            ->patchJson("/api/v1/driver/pickup-route-stops/{$this->stop->id}/status", [
                'stop_status' => 'selesai',
            ]);

        $response->assertStatus(200);
        Queue::assertPushed(SendWhatsAppNotificationJob::class);
    }
}
