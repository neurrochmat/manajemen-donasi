<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateDonationStatusRequest;
use App\Http\Requests\VerifyDonationRequest;
use App\Http\Resources\DonationRequestResource;
use App\Models\DonationRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminDonationController extends Controller
{
    /**
     * Get paginated donation requests with filters.
     */
    public function index(Request $request): JsonResponse
    {
        $query = DonationRequest::query();

        // Filter by status
        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        // Filter by donation method
        if ($request->filled('donation_method')) {
            $query->where('donation_method', $request->query('donation_method'));
        }

        // Filter by source information
        if ($request->filled('source_information')) {
            $query->where('source_information', $request->query('source_information'));
        }

        // Filter by date range (on created_at)
        if ($request->filled('date_from')) {
            $query->whereDate('created_at', '>=', $request->query('date_from'));
        }
        if ($request->filled('date_to')) {
            $query->whereDate('created_at', '<=', $request->query('date_to'));
        }

        // Order by latest
        $query->orderBy('created_at', 'desc');

        // Paginate
        $perPage = $request->query('per_page', 10);
        $paginator = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'List permintaan donasi.',
            'data' => [
                'items' => DonationRequestResource::collection($paginator->items()),
                'meta' => [
                    'current_page' => $paginator->currentPage(),
                    'per_page' => $paginator->perPage(),
                    'total' => $paginator->total(),
                ]
            ]
        ], 200);
    }

    /**
     * Get a single donation request with items and photos.
     */
    public function show($id): JsonResponse
    {
        $donationRequest = DonationRequest::with(['items', 'photos'])->find($id);

        if (!$donationRequest) {
            return response()->json([
                'success' => false,
                'message' => 'Permintaan donasi tidak ditemukan.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Detail request.',
            'data' => new DonationRequestResource($donationRequest)
        ], 200);
    }

    /**
     * Verify or reject a donation request.
     */
    public function verify(VerifyDonationRequest $request, $id): JsonResponse
    {
        $donationRequest = DonationRequest::find($id);

        if (!$donationRequest) {
            return response()->json([
                'success' => false,
                'message' => 'Permintaan donasi tidak ditemukan.'
            ], 404);
        }

        // Verification only allowed if status is 'menunggu_verifikasi'
        if ($donationRequest->status !== 'menunggu_verifikasi') {
            return response()->json([
                'success' => false,
                'message' => 'Permintaan ini sudah diproses dan tidak dapat diverifikasi kembali.',
                'errors' => [
                    'status' => ['Hanya permintaan berstatus menunggu_verifikasi yang dapat diverifikasi.']
                ]
            ], 422);
        }

        $action = $request->input('action');
        $notes = $request->input('notes');

        if ($action === 'verify') {
            $donationRequest->status = 'terverifikasi';
            $donationRequest->verified_by_user_id = $request->user()->id;
            $donationRequest->verified_at = now();
            if ($notes) {
                $donationRequest->notes = ($donationRequest->notes ? $donationRequest->notes . "\n" : '') . 'Catatan Verifikasi: ' . $notes;
            }
        } elseif ($action === 'reject') {
            $donationRequest->status = 'gagal';
            $donationRequest->failed_reason = $notes ?? 'Ditolak oleh admin saat proses verifikasi.';
        }

        $donationRequest->save();

        return response()->json([
            'success' => true,
            'message' => $action === 'verify' ? 'Verifikasi berhasil disetujui.' : 'Permintaan berhasil ditolak.',
            'data' => new DonationRequestResource($donationRequest->load(['items', 'photos']))
        ], 200);
    }

    /**
     * Update request status enforcing strict state machine transitions.
     */
    public function updateStatus(UpdateDonationStatusRequest $request, $id): JsonResponse
    {
        $donationRequest = DonationRequest::find($id);

        if (!$donationRequest) {
            return response()->json([
                'success' => false,
                'message' => 'Permintaan donasi tidak ditemukan.'
            ], 404);
        }

        $currentStatus = $donationRequest->status;
        $targetStatus = $request->input('status');
        $reason = $request->input('reason');

        // No-op if status is the same
        if ($currentStatus === $targetStatus) {
            return response()->json([
                'success' => true,
                'message' => 'Status tidak berubah.',
                'data' => new DonationRequestResource($donationRequest->load(['items', 'photos']))
            ], 200);
        }

        // Allowed transitions matrix
        $allowedTransitions = [
            'menunggu_verifikasi' => ['terverifikasi', 'dibatalkan', 'gagal'],
            'terverifikasi' => ['terjadwal', 'dalam_pengiriman', 'selesai', 'dibatalkan', 'gagal'],
            'terjadwal' => ['dalam_penjemputan', 'gagal', 'dibatalkan'],
            'dalam_pengiriman' => ['selesai', 'gagal'],
            'dalam_penjemputan' => ['selesai', 'gagal'],
            'selesai' => [],
            'gagal' => [],
            'dibatalkan' => [],
        ];

        // Validate transition
        if (!in_array($targetStatus, $allowedTransitions[$currentStatus] ?? [])) {
            return response()->json([
                'success' => false,
                'message' => "Transisi status dari '{$currentStatus}' ke '{$targetStatus}' tidak diperbolehkan.",
                'errors' => [
                    'status' => ["Transisi status dari '{$currentStatus}' ke '{$targetStatus}' tidak diperbolehkan."]
                ]
            ], 422);
        }

        // Apply transition changes
        $donationRequest->status = $targetStatus;

        if ($targetStatus === 'terverifikasi') {
            $donationRequest->verified_by_user_id = $request->user()->id;
            $donationRequest->verified_at = now();
        } elseif ($targetStatus === 'gagal') {
            $donationRequest->failed_reason = $reason ?? 'Ditandai gagal oleh admin.';
        } elseif ($targetStatus === 'dibatalkan') {
            $donationRequest->cancelled_reason = $reason ?? 'Dibatalkan oleh admin.';
        }

        $donationRequest->save();

        return response()->json([
            'success' => true,
            'message' => 'Status berhasil diubah.',
            'data' => new DonationRequestResource($donationRequest->load(['items', 'photos']))
        ], 200);
    }
}
