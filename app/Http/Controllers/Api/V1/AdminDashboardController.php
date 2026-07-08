<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\DonationRequest;
use App\Models\PickupRoute;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminDashboardController extends Controller
{
    /**
     * Get dashboard summary overview.
     */
    public function summary(Request $request): JsonResponse
    {
        $today = now()->toDateString();

        // 1. Total Permintaan Masuk Hari Ini
        $totalRequestsToday = DonationRequest::whereDate('created_at', $today)->count();

        // 2. Pickup Terjadwal Hari Ini (Total stops scheduled on a route with route_date = today)
        $totalPickupScheduledToday = DB::table('pickup_route_stops')
            ->join('pickup_routes', 'pickup_route_stops.pickup_route_id', '=', 'pickup_routes.id')
            ->whereDate('pickup_routes.route_date', $today)
            ->count();

        // 3. Donasi Selesai Hari Ini
        $totalCompletedToday = DonationRequest::where('status', 'selesai')
            ->whereDate('updated_at', $today)
            ->count();

        // 4. Donasi Gagal Hari Ini
        $totalFailedToday = DonationRequest::where('status', 'gagal')
            ->whereDate('updated_at', $today)
            ->count();

        // 5. Rekap Metode Donasi Hari Ini
        $methodsRaw = DonationRequest::select('donation_method', DB::raw('count(*) as total'))
            ->whereDate('created_at', $today)
            ->groupBy('donation_method')
            ->get()
            ->pluck('total', 'donation_method')
            ->toArray();

        $donationMethodsToday = [
            'diantar_langsung' => $methodsRaw['diantar_langsung'] ?? 0,
            'ojek_online' => $methodsRaw['ojek_online'] ?? 0,
            'ekspedisi' => $methodsRaw['ekspedisi'] ?? 0,
            'pickup' => $methodsRaw['pickup'] ?? 0,
        ];

        // 6. Ringkasan Pickup Hari Ini (Rute Aktif, Driver, Kendaraan, Total Stops)
        $activeRoutesToday = PickupRoute::whereDate('route_date', $today)
            ->whereNotIn('status', ['selesai', 'batal'])
            ->count();

        $activeDriversToday = PickupRoute::whereDate('route_date', $today)
            ->whereNotNull('driver_user_id')
            ->distinct('driver_user_id')
            ->count();

        $activeVehiclesToday = PickupRoute::whereDate('route_date', $today)
            ->whereNotNull('vehicle_id')
            ->distinct('vehicle_id')
            ->count();

        $totalPickupStopsToday = DB::table('pickup_route_stops')
            ->join('pickup_routes', 'pickup_route_stops.pickup_route_id', '=', 'pickup_routes.id')
            ->whereDate('pickup_routes.route_date', $today)
            ->count();

        // 7. Aktivitas Operasional Terbaru (Top 8 latest updated requests)
        $recentRequests = DonationRequest::orderBy('updated_at', 'desc')
            ->take(8)
            ->get();

        $recentActivities = $recentRequests->map(function ($req) {
            $description = '';
            $iconType = 'info'; // info, success, warning, error

            switch ($req->status) {
                case 'pending':
                    $description = "Permohonan donasi baru masuk dari donatur {$req->donor_name}.";
                    $iconType = 'info';
                    break;
                case 'terverifikasi':
                    $description = "Permohonan donasi {$req->request_code} telah diverifikasi disetujui.";
                    $iconType = 'success';
                    break;
                case 'ditolak':
                    $description = "Permohonan donasi {$req->request_code} ditolak oleh admin.";
                    $iconType = 'warning';
                    break;
                case 'terjadwal':
                    $description = "Penjemputan donasi {$req->request_code} telah dijadwalkan.";
                    $iconType = 'info';
                    break;
                case 'dalam_penjemputan':
                    $description = "Driver sedang menjemput donasi {$req->request_code}.";
                    $iconType = 'info';
                    break;
                case 'selesai':
                    $description = "Donasi {$req->request_code} dari donatur {$req->donor_name} sukses diterima.";
                    $iconType = 'success';
                    break;
                case 'gagal':
                    $description = "Donasi {$req->request_code} gagal dijemput. Alasan: {$req->failed_reason}";
                    $iconType = 'error';
                    break;
                default:
                    $description = "Donasi {$req->request_code} bertransisi ke status {$req->status}.";
                    $iconType = 'info';
                    break;
            }

            return [
                'id' => $req->id,
                'request_code' => $req->request_code,
                'donor_name' => $req->donor_name,
                'status' => $req->status,
                'description' => $description,
                'icon_type' => $iconType,
                'timestamp' => $req->updated_at->toISOString(),
            ];
        });

        return response()->json([
            'success' => true,
            'message' => 'Ringkasan dashboard admin.',
            'data' => [
                'total_requests_today' => $totalRequestsToday,
                'total_pickup_scheduled_today' => $totalPickupScheduledToday,
                'total_completed_today' => $totalCompletedToday,
                'total_failed_today' => $totalFailedToday,
                'donation_methods_today' => $donationMethodsToday,
                'active_routes_today' => $activeRoutesToday,
                'active_drivers_today' => $activeDriversToday,
                'active_vehicles_today' => $activeVehiclesToday,
                'total_pickup_stops_today' => $totalPickupStopsToday,
                'recent_activities' => $recentActivities,
            ]
        ], 200);
    }
}
