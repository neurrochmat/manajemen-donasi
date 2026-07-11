<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\GenerateRouteRequest;
use App\Models\DonationRequest;
use App\Models\PickupRoute;
use App\Models\PickupRouteStop;
use App\Models\Setting;
use App\Models\Vehicle;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminRouteController extends Controller
{
    /**
     * Get list of pickup routes with filters.
     */
    public function index(Request $request): JsonResponse
    {
        $query = PickupRoute::with(['vehicle', 'driver']);

        if ($request->filled('route_date')) {
            $query->whereDate('route_date', $request->query('route_date'));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        $routes = $query->orderBy('route_date', 'desc')->orderBy('id', 'desc')->get();

        return response()->json([
            'success' => true,
            'message' => 'List rute pickup.',
            'data' => $routes
        ], 200);
    }

    /**
     * Get detail of a pickup route.
     */
    public function show($id): JsonResponse
    {
        $route = PickupRoute::with(['vehicle', 'driver', 'stops.request'])->find($id);

        if (!$route) {
            return response()->json([
                'success' => false,
                'message' => 'Rute pickup tidak ditemukan.'
            ], 404);
        }

        // Format stops to match OpenAPI schemas
        $formattedStops = $route->stops->map(function ($stop) {
            return [
                'id' => $stop->id,
                'donation_request_id' => $stop->donation_request_id,
                'stop_order' => $stop->stop_order,
                'stop_status' => $stop->stop_status,
                'planned_arrival_time' => $stop->planned_arrival_time ? $stop->planned_arrival_time->toISOString() : null,
                'actual_arrival_time' => $stop->actual_arrival_time ? $stop->actual_arrival_time->toISOString() : null,
                'actual_completed_time' => $stop->actual_completed_time ? $stop->actual_completed_time->toISOString() : null,
                'failure_reason' => $stop->failure_reason,
                'donor_name' => $stop->request ? $stop->request->donor_name : '-',
                'address_text' => $stop->request ? $stop->request->address_text : '-',
                'latitude' => $stop->request ? (float) $stop->request->latitude : null,
                'longitude' => $stop->request ? (float) $stop->request->longitude : null,
                'time_window' => $stop->request ? $stop->request->time_window : null,
                'request_code' => $stop->request ? $stop->request->request_code : '-',
            ];
        });

        return response()->json([
            'success' => true,
            'message' => 'Detail rute pickup.',
            'data' => [
                'id' => $route->id,
                'route_code' => $route->route_code,
                'route_date' => $route->route_date->format('Y-m-d'),
                'vehicle_id' => $route->vehicle_id,
                'driver_user_id' => $route->driver_user_id,
                'depot_latitude' => $route->depot_latitude,
                'depot_longitude' => $route->depot_longitude,
                'total_stops' => $route->total_stops,
                'total_capacity_points' => $route->total_capacity_points,
                'used_capacity_points' => $route->used_capacity_points,
                'status' => $route->status,
                'optimization_notes' => $route->optimization_notes,
                'vehicle' => $route->vehicle,
                'driver' => $route->driver,
                'stops' => $formattedStops
            ]
        ], 200);
    }

    /**
     * Generate a new pickup route.
     */
    public function generate(GenerateRouteRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $routeDate = $validated['route_date'];
        $vehicleId = $validated['vehicle_id'];
        $driverUserId = $validated['driver_user_id'] ?? null;
        $requestIds = $validated['request_ids'] ?? null;
        $useBackupDate = $validated['use_backup_date'] ?? false;

        // 1. Fetch Depot Location
        $depotLat = (float) Setting::getValue('depot_latitude', -6.9900000);
        $depotLng = (float) Setting::getValue('depot_longitude', 110.4200000);

        // 2. Fetch Vehicle
        $vehicle = Vehicle::findOrFail($vehicleId);
        $maxCapacity = $vehicle->capacity_points;

        // 3. Find requests already in an active route to exclude them
        $activeRouteIds = PickupRoute::whereNotIn('status', ['selesai', 'dibatalkan'])->pluck('id');
        $excludedRequestIds = PickupRouteStop::whereIn('pickup_route_id', $activeRouteIds)->pluck('donation_request_id');

        // 4. Fetch Candidate Requests
        $reqQuery = DonationRequest::with('items')
            ->where('donation_method', 'pickup')
            ->where('status', 'terverifikasi')
            ->whereNotNull('latitude')
            ->whereNotNull('longitude')
            ->whereNotIn('id', $excludedRequestIds);

        // Date filter
        if ($useBackupDate) {
            $reqQuery->where(function ($q) use ($routeDate) {
                $q->whereDate('pickup_date_preferred', $routeDate)
                  ->orWhereDate('pickup_backup_date', $routeDate);
            });
        } else {
            $reqQuery->whereDate('pickup_date_preferred', $routeDate);
        }

        // Apply manual selection if specified
        if (!is_null($requestIds)) {
            $reqQuery->whereIn('id', $requestIds);
        }

        $requests = $reqQuery->get();

        // 5. Check if manual request_ids contain any invalid candidates
        if (!is_null($requestIds)) {
            if ($requests->count() !== count($requestIds)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Satu atau lebih permintaan donasi yang dipilih manual tidak memenuhi syarat atau sudah terjadwal.',
                    'errors' => [
                        'request_ids' => ['Beberapa request tidak valid sebagai kandidat (cek status terverifikasi, koordinat lat/long, dan route aktif).']
                    ]
                ], 422);
            }

            // Perform manual capacity limit check
            $totalPointsManual = 0;
            foreach ($requests as $r) {
                $totalPointsManual += $r->items->sum('capacity_points');
            }

            if ($totalPointsManual > $maxCapacity) {
                return response()->json([
                    'success' => false,
                    'message' => "Total poin penjemputan ({$totalPointsManual} pt) melebihi kapasitas kendaraan ({$maxCapacity} pt).",
                    'errors' => [
                        'vehicle_id' => ["Total poin penjemputan ({$totalPointsManual} pt) melebihi kapasitas kendaraan ({$maxCapacity} pt)."]
                    ]
                ], 422);
            }
        }

        // Check if there are any candidate requests
        if ($requests->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak ditemukan permintaan donasi terverifikasi untuk tanggal rute ini.',
                'errors' => [
                    'route_date' => ['Tidak ada kandidat donasi terverifikasi yang tersedia.']
                ]
            ], 422);
        }

        // 6. Nearest Neighbor Routing Heuristics
        $candidates = [];
        foreach ($requests as $r) {
            $candidates[] = [
                'request' => $r,
                'lat' => (float) $r->latitude,
                'lng' => (float) $r->longitude,
                'points' => $r->items->sum('capacity_points'),
            ];
        }

        $currentLat = $depotLat;
        $currentLng = $depotLng;
        $remainingCapacity = $maxCapacity;
        $stops = [];
        $usedCapacity = 0;

        while (count($candidates) > 0) {
            $bestIndex = -1;
            $minDistance = INF;

            foreach ($candidates as $index => $candidate) {
                // If automatically searching, skip if it exceeds capacity
                if (is_null($requestIds) && $candidate['points'] > $remainingCapacity) {
                    continue;
                }

                // Calculate Euclidean Distance
                $dist = sqrt(pow($currentLat - $candidate['lat'], 2) + pow($currentLng - $candidate['lng'], 2));
                if ($dist < $minDistance) {
                    $minDistance = $dist;
                    $bestIndex = $index;
                }
            }

            if ($bestIndex === -1) {
                // No candidate fits or left
                break;
            }

            $chosen = $candidates[$bestIndex];
            $stops[] = $chosen['request'];
            $usedCapacity += $chosen['points'];
            $remainingCapacity -= $chosen['points'];

            $currentLat = $chosen['lat'];
            $currentLng = $chosen['lng'];

            array_splice($candidates, $bestIndex, 1);
        }

        // Check if any stops were scheduled (e.g. automatically, if first request is too big)
        if (count($stops) === 0) {
            return response()->json([
                'success' => false,
                'message' => 'Kapasitas kendaraan tidak muat untuk item donasi pertama yang terdekat.',
                'errors' => [
                    'vehicle_id' => ['Kapasitas kendaraan terlalu kecil untuk item terdekat.']
                ]
            ], 422);
        }

        // 7. Transactional DB Insertion
        DB::beginTransaction();
        try {
            // Create the main Pickup Route (status: draft)
            $pickupRoute = PickupRoute::create([
                'route_date' => $routeDate,
                'vehicle_id' => $vehicleId,
                'driver_user_id' => $driverUserId,
                'depot_latitude' => $depotLat,
                'depot_longitude' => $depotLng,
                'total_stops' => count($stops),
                'total_capacity_points' => $maxCapacity,
                'used_capacity_points' => $usedCapacity,
                'status' => 'draft',
                'optimization_notes' => is_null($requestIds) ? 'Generated automatically via Nearest Neighbor.' : 'Generated manually with custom request selections.',
                'created_by_user_id' => $request->user()->id,
            ]);

            // Save stops and update request status to 'terjadwal'
            foreach ($stops as $idx => $stopRequest) {
                PickupRouteStop::create([
                    'pickup_route_id' => $pickupRoute->id,
                    'donation_request_id' => $stopRequest->id,
                    'stop_order' => $idx + 1,
                    'stop_status' => 'menunggu',
                ]);

                $stopRequest->status = 'terjadwal';
                $stopRequest->save();
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Rute pickup berhasil dibuat.',
                'data' => $pickupRoute->load(['vehicle', 'driver', 'stops.request'])
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Gagal memproses pembuatan rute: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Assign vehicle/driver to route and publish it.
     */
    public function assign(Request $request, $id): JsonResponse
    {
        $route = PickupRoute::with(['vehicle', 'driver', 'stops.request'])->find($id);

        if (!$route) {
            return response()->json([
                'success' => false,
                'message' => 'Rute pickup tidak ditemukan.'
            ], 404);
        }

        $request->validate([
            'vehicle_id' => 'nullable|exists:vehicles,id,deleted_at,NULL,status,aktif',
            'driver_user_id' => [
                'nullable',
                'integer',
                function ($attribute, $value, $fail) {
                    if (is_null($value)) return;
                    $user = \App\Models\User::find($value);
                    if (!$user) {
                        $fail('Driver yang dipilih tidak ditemukan.');
                        return;
                    }
                    if ($user->role !== 'driver') {
                        $fail('User yang dipilih bukan merupakan driver.');
                        return;
                    }
                    if (!$user->is_active) {
                        $fail('Driver yang dipilih sedang nonaktif.');
                    }
                }
            ],
        ]);

        if ($request->has('vehicle_id')) {
            $route->vehicle_id = $request->input('vehicle_id');
        }

        if ($request->has('driver_user_id')) {
            $route->driver_user_id = $request->input('driver_user_id');
        }

        // Change status from draft to dijadwalkan
        if ($route->status === 'draft') {
            $route->status = 'dijadwalkan';
        }

        $route->save();

        // Refresh model relations to ensure correct names in notifications
        $route->load(['vehicle', 'driver']);

        // Dispatch notifications for each stop
        foreach ($route->stops as $stop) {
            if ($stop->request) {
                \App\Jobs\SendWhatsAppNotificationJob::dispatch(
                    'pickup_scheduled',
                    $stop->request->donor_phone,
                    [
                        'donor_name' => $stop->request->donor_name,
                        'request_code' => $stop->request->request_code,
                        'route_date' => $route->route_date->format('Y-m-d'),
                        'vehicle_name' => $route->vehicle ? $route->vehicle->vehicle_name : 'Kendaraan',
                        'driver_name' => $route->driver ? $route->driver->name : 'Driver'
                    ],
                    $stop->donation_request_id,
                    $route->id,
                    $request->user()->id
                );
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Rute berhasil ditugaskan dan dijadwalkan.',
            'data' => $route
        ], 200);
    }
}
