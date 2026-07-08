<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\DonationRequest;
use App\Models\PickupRoute;
use App\Models\User;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminReportController extends Controller
{
    /**
     * Get summary metrics and aggregations for dashboard.
     */
    public function summary(Request $request): JsonResponse
    {
        $dateFrom = $request->query('date_from', now()->subDays(30)->toDateString());
        $dateTo = $request->query('date_to', now()->toDateString());

        $data = $this->querySummaryData($dateFrom, $dateTo);

        return response()->json([
            'success' => true,
            'message' => 'Ringkasan laporan operasional.',
            'data' => $data
        ], 200);
    }

    /**
     * Export flat transactions dataset to CSV.
     */
    public function exportExcel(Request $request): StreamedResponse
    {
        $dateFrom = $request->query('date_from', now()->subDays(30)->toDateString());
        $dateTo = $request->query('date_to', now()->toDateString());

        $requests = DonationRequest::with('items')
            ->whereBetween('created_at', [$dateFrom . ' 00:00:00', $dateTo . ' 23:59:59'])
            ->orderBy('created_at', 'desc')
            ->get();

        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"laporan_donasi_{$dateFrom}_to_{$dateTo}.csv\"",
            'Pragma' => 'no-cache',
            'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
            'Expires' => '0'
        ];

        $callback = function () use ($requests) {
            $file = fopen('php://output', 'w');

            // Write UTF-8 BOM for Excel compatibility
            fprintf($file, chr(0xEF) . chr(0xBB) . chr(0xBF));

            // Headers
            fputcsv($file, [
                'Kode Request',
                'Tanggal Masuk',
                'Tanggal Status Final',
                'Nama Donatur',
                'No WhatsApp',
                'Metode Donasi',
                'Total Qty Barang',
                'Kategori Barang List',
                'Sumber Informasi',
                'Status',
                'Alasan Gagal'
            ]);

            foreach ($requests as $req) {
                $qty = $req->items->sum('quantity');
                $categories = $req->items->pluck('item_category')->unique()->implode(', ');
                
                $finalDate = in_array($req->status, ['selesai', 'gagal'])
                    ? $req->updated_at->format('Y-m-d H:i:s')
                    : '';

                fputcsv($file, [
                    $req->request_code,
                    $req->created_at->format('Y-m-d H:i:s'),
                    $finalDate,
                    $req->donor_name,
                    $req->donor_phone,
                    $req->donation_method,
                    $qty,
                    $categories,
                    $req->source_information,
                    $req->status,
                    $req->failed_reason ?? ''
                ]);
            }
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    /**
     * Export summary aggregations as PDF using dompdf.
     */
    public function exportPdf(Request $request)
    {
        $dateFrom = $request->query('date_from', now()->subDays(30)->toDateString());
        $dateTo = $request->query('date_to', now()->toDateString());

        $data = $this->querySummaryData($dateFrom, $dateTo);

        $pdf = Pdf::loadView('reports.pdf', array_merge($data, [
            'dateFrom' => $dateFrom,
            'dateTo' => $dateTo
        ]));

        return $pdf->download("laporan_donasi_{$dateFrom}_to_{$dateTo}.pdf");
    }

    /**
     * Helper to query aggregate metrics consistently.
     */
    private function querySummaryData(string $dateFrom, string $dateTo): array
    {
        // 1. Total Permintaan Masuk
        $totalMasuk = DonationRequest::whereBetween('created_at', [$dateFrom . ' 00:00:00', $dateTo . ' 23:59:59'])->count();

        // 2. Total Selesai
        $totalSelesai = DonationRequest::where('status', 'selesai')
            ->whereBetween('updated_at', [$dateFrom . ' 00:00:00', $dateTo . ' 23:59:59'])
            ->count();

        // 3. Total Gagal
        $totalGagal = DonationRequest::where('status', 'gagal')
            ->whereBetween('updated_at', [$dateFrom . ' 00:00:00', $dateTo . ' 23:59:59'])
            ->count();

        // 4. Rekap per Metode Donasi
        $metodeRaw = DonationRequest::select('donation_method', DB::raw('count(*) as total'))
            ->whereBetween('created_at', [$dateFrom . ' 00:00:00', $dateTo . ' 23:59:59'])
            ->groupBy('donation_method')
            ->get()
            ->pluck('total', 'donation_method')
            ->toArray();

        $rekapMetode = [
            'diantar_langsung' => $metodeRaw['diantar_langsung'] ?? 0,
            'ojek_online' => $metodeRaw['ojek_online'] ?? 0,
            'ekspedisi' => $metodeRaw['ekspedisi'] ?? 0,
            'pickup' => $metodeRaw['pickup'] ?? 0,
        ];

        // 5. Rekap per Driver (hating stop aktif pada pickup route)
        $rekapDriver = DB::table('pickup_route_stops')
            ->join('pickup_routes', 'pickup_route_stops.pickup_route_id', '=', 'pickup_routes.id')
            ->join('users', 'pickup_routes.driver_user_id', '=', 'users.id')
            ->select(
                'users.name as driver_name',
                DB::raw("count(case when pickup_route_stops.stop_status = 'selesai' then 1 end) as total_selesai"),
                DB::raw("count(case when pickup_route_stops.stop_status = 'gagal' then 1 end) as total_gagal"),
                DB::raw("count(*) as total_stops")
            )
            ->whereBetween('pickup_routes.route_date', [$dateFrom, $dateTo])
            ->groupBy('users.id', 'users.name')
            ->get();

        // 6. Rekap Kategori Barang (total quantity barang terakumulasi)
        $rekapBarang = DB::table('donation_items')
            ->join('donation_requests', 'donation_items.donation_request_id', '=', 'donation_requests.id')
            ->select('donation_items.item_category', DB::raw('sum(donation_items.quantity) as total_qty'))
            ->whereBetween('donation_requests.created_at', [$dateFrom . ' 00:00:00', $dateTo . ' 23:59:59'])
            ->groupBy('donation_items.item_category')
            ->orderBy('total_qty', 'desc')
            ->get();

        // 7. Rekap Sumber Informasi
        $rekapSumber = DonationRequest::select('source_information', DB::raw('count(*) as total'))
            ->whereBetween('created_at', [$dateFrom . ' 00:00:00', $dateTo . ' 23:59:59'])
            ->groupBy('source_information')
            ->orderBy('total', 'desc')
            ->get();

        return [
            'total_masuk' => $totalMasuk,
            'total_selesai' => $totalSelesai,
            'total_gagal' => $totalGagal,
            'rasio_sukses' => $totalMasuk > 0 ? round(($totalSelesai / $totalMasuk) * 100, 1) : 0,
            'rekap_metode' => $rekapMetode,
            'rekap_driver' => $rekapDriver,
            'rekap_barang' => $rekapBarang,
            'rekap_sumber' => $rekapSumber,
        ];
    }
}
