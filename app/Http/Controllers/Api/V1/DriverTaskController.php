<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateStopStatusRequest;
use App\Models\PickupRoute;
use App\Models\PickupRouteStop;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DriverTaskController extends Controller
{
    /**
     * Display a listing of active routes for the authenticated driver.
     */
    public function index(Request $request): JsonResponse
    {
        $driverId = $request->user()->id;

        $routes = PickupRoute::with(['vehicle'])
            ->where('driver_user_id', $driverId)
            ->whereNotIn('status', ['selesai', 'dibatalkan'])
            ->orderBy('route_date', 'asc')
            ->orderBy('id', 'asc')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar tugas active driver.',
            'data' => $routes
        ], 200);
    }

    /**
     * Display detailed stops for a specific assigned route.
     */
    public function show(Request $request, $id): JsonResponse
    {
        $route = PickupRoute::with(['vehicle', 'stops.request'])->find($id);

        if (!$route) {
            return response()->json([
                'success' => false,
                'message' => 'Rute pickup tidak ditemukan.'
            ], 404);
        }

        // Ownership validation
        if ($route->driver_user_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak memiliki hak akses untuk tugas ini.'
            ], 403);
        }

        // Format stops, masking phone number if visible flag is false
        $formattedStops = $route->stops->map(function ($stop) {
            $phone = $stop->request ? $stop->request->donor_phone : '';
            
            if (!$stop->contact_visible_to_driver && strlen($phone) > 6) {
                $phone = substr($phone, 0, 4) . '****' . substr($phone, -4);
            }

            return [
                'id' => $stop->id,
                'donation_request_id' => $stop->donation_request_id,
                'stop_order' => $stop->stop_order,
                'stop_status' => $stop->stop_status,
                'failure_reason' => $stop->failure_reason,
                'contact_visible_to_driver' => $stop->contact_visible_to_driver,
                'donor_name' => $stop->request ? $stop->request->donor_name : '-',
                'donor_phone' => $phone,
                'address_text' => $stop->request ? $stop->request->address_text : '-',
                'latitude' => $stop->request ? $stop->request->latitude : null,
                'longitude' => $stop->request ? $stop->request->longitude : null,
                'time_window' => $stop->request ? $stop->request->time_window : null,
                'request_code' => $stop->request ? $stop->request->request_code : '-',
            ];
        });

        return response()->json([
            'success' => true,
            'message' => 'Detail tugas driver.',
            'data' => [
                'id' => $route->id,
                'route_code' => $route->route_code,
                'route_date' => $route->route_date->format('Y-m-d'),
                'vehicle_id' => $route->vehicle_id,
                'driver_user_id' => $route->driver_user_id,
                'total_stops' => $route->total_stops,
                'total_capacity_points' => $route->total_capacity_points,
                'used_capacity_points' => $route->used_capacity_points,
                'status' => $route->status,
                'vehicle' => $route->vehicle,
                'stops' => $formattedStops
            ]
        ], 200);
    }

    /**
     * Reveal and audit donor phone number.
     */
    public function revealContact(Request $request, $id): JsonResponse
    {
        $stop = PickupRouteStop::with('request')->find($id);

        if (!$stop) {
            return response()->json([
                'success' => false,
                'message' => 'Titik penjemputan tidak ditemukan.'
            ], 404);
        }

        // Ownership validation
        if ($stop->route->driver_user_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak memiliki hak akses untuk rute ini.'
            ], 403);
        }

        $stop->contact_visible_to_driver = true;
        $stop->contact_revealed_at = now();
        $stop->save();

        return response()->json([
            'success' => true,
            'message' => 'Kontak donatur berhasil dibuka.',
            'data' => [
                'donor_phone' => $stop->request ? $stop->request->donor_phone : '-'
            ]
        ], 200);
    }

    /**
     * Update stop status and propagate request state changes.
     */
    public function updateStopStatus(UpdateStopStatusRequest $request, $id): JsonResponse
    {
        $stop = PickupRouteStop::with(['route', 'request'])->find($id);

        if (!$stop) {
            return response()->json([
                'success' => false,
                'message' => 'Titik penjemputan tidak ditemukan.'
            ], 404);
        }

        $route = $stop->route;

        // Ownership validation
        if ($route->driver_user_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak memiliki wewenang untuk mengubah rute ini.'
            ], 403);
        }

        $current = $stop->stop_status;
        $target = $request->input('stop_status');
        $reason = $request->input('failure_reason');

        // No-op if status is identical
        if ($current === $target) {
            return response()->json([
                'success' => true,
                'message' => 'Status tidak berubah.',
                'data' => $stop
            ], 200);
        }

        // Enforce transition matrix
        $allowed = [
            'menunggu' => ['dalam_perjalanan'],
            'dalam_perjalanan' => ['selesai', 'gagal'],
            'selesai' => [],
            'gagal' => [],
        ];

        if (!in_array($target, $allowed[$current] ?? [])) {
            return response()->json([
                'success' => false,
                'message' => "Transisi status dari '{$current}' ke '{$target}' tidak diperbolehkan.",
                'errors' => [
                    'stop_status' => ["Transisi status dari '{$current}' ke '{$target}' tidak diperbolehkan."]
                ]
            ], 422);
        }

        // Transact changes
        DB::beginTransaction();
        try {
            // 1. Update stop
            $stop->stop_status = $target;
            if ($target === 'gagal') {
                $stop->failure_reason = $reason;
            }
            $stop->save();

            // 2. Update donation request status
            $donationRequest = $stop->request;
            if ($donationRequest) {
                if ($target === 'dalam_perjalanan') {
                    $donationRequest->status = 'dalam_penjemputan';
                } elseif ($target === 'selesai') {
                    $donationRequest->status = 'selesai';
                } elseif ($target === 'gagal') {
                    $donationRequest->status = 'gagal';
                    $donationRequest->failed_reason = $reason;
                }
                $donationRequest->save();
            }

            // 3. Propagate parent route changes
            if ($target === 'dalam_perjalanan' && in_array($route->status, ['draft', 'dijadwalkan'])) {
                $route->status = 'dalam_perjalanan';
                $route->save();
            }

            // If all stops are complete (selesai or gagal), complete the route
            $incompleteStops = $route->stops()
                ->whereNotIn('stop_status', ['selesai', 'gagal'])
                ->count();

            if ($incompleteStops === 0) {
                $route->status = 'selesai';
                $route->save();
            }

            DB::commit();

            if ($target === 'dalam_perjalanan' && $donationRequest) {
                $route->load(['vehicle', 'driver']);
                \App\Jobs\SendWhatsAppNotificationJob::dispatch(
                    'pickup_in_transit',
                    $donationRequest->donor_phone,
                    [
                        'donor_name' => $donationRequest->donor_name,
                        'request_code' => $donationRequest->request_code,
                        'driver_name' => $route->driver ? $route->driver->name : 'Driver',
                        'vehicle_name' => $route->vehicle ? $route->vehicle->vehicle_name : 'Kendaraan',
                        'plate_number' => $route->vehicle ? $route->vehicle->plate_number : '-'
                    ],
                    $donationRequest->id,
                    $route->id,
                    $request->user()->id
                );
            }

            if ($target === 'selesai' && $donationRequest) {
                \App\Jobs\SendWhatsAppNotificationJob::dispatch(
                    'pickup_completed',
                    $donationRequest->donor_phone,
                    [
                        'donor_name' => $donationRequest->donor_name,
                        'request_code' => $donationRequest->request_code
                    ],
                    $donationRequest->id,
                    $route->id,
                    $request->user()->id
                );
            }

            if ($target === 'gagal') {
                $admin = \App\Models\User::where('role', 'admin')
                    ->where('is_active', true)
                    ->whereNotNull('phone')
                    ->where('phone', '!=', '')
                    ->first();
                    
                if ($admin) {
                    \App\Jobs\SendWhatsAppNotificationJob::dispatch(
                        'pickup_failed',
                        $admin->phone,
                        [
                            'request_code' => $donationRequest->request_code ?? '-',
                            'donor_name' => $donationRequest->donor_name ?? 'Donatur',
                            'driver_name' => $request->user()->name,
                            'failure_reason' => $reason
                        ],
                        $donationRequest ? $donationRequest->id : null,
                        $route->id,
                        $request->user()->id
                    );
                } else {
                    \App\Models\NotificationLog::create([
                        'donation_request_id' => $donationRequest ? $donationRequest->id : null,
                        'pickup_route_id' => $route->id,
                        'recipient_phone' => '-',
                        'notification_type' => 'pickup_failed',
                        'payload_json' => [
                            'request_code' => $donationRequest->request_code ?? '-',
                            'donor_name' => $donationRequest->donor_name ?? 'Donatur',
                            'driver_name' => $request->user()->name,
                            'failure_reason' => $reason
                        ],
                        'status' => 'failed',
                        'failed_reason' => 'Konfigurasi telepon admin tidak lengkap atau tidak ada admin aktif.',
                        'sent_by_user_id' => $request->user()->id,
                    ]);
                }
            }

            return response()->json([
                'success' => true,
                'message' => 'Status stop berhasil diperbarui.',
                'data' => $stop
            ], 200);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Gagal memperbarui status: ' . $e->getMessage()
            ], 500);
        }
    }
}
