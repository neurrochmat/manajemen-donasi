<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateDonationStatusRequest;
use App\Http\Requests\VerifyDonationRequest;
use App\Http\Requests\StoreAdminDonationRequest;
use App\Http\Requests\UpdateAdminDonationRequest;
use App\Http\Resources\DonationRequestResource;
use App\Models\DonationRequest;
use App\Models\DonationItem;
use App\Models\DonationPhoto;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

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
        $donationRequest = DonationRequest::with(['items', 'photos', 'histories.user'])->find($id);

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
                $donationRequest->statusChangeNote = $notes;
            }
        } elseif ($action === 'reject') {
            $donationRequest->status = 'gagal';
            $donationRequest->failed_reason = $notes ?? 'Ditolak oleh admin saat proses verifikasi.';
            $donationRequest->statusChangeNote = $notes ?? 'Ditolak oleh admin saat proses verifikasi.';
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

        if ($reason) {
            $donationRequest->statusChangeNote = $reason;
        }

        if ($targetStatus === 'terverifikasi') {
            $donationRequest->verified_by_user_id = $request->user()->id;
            $donationRequest->verified_at = now();
        } elseif ($targetStatus === 'gagal') {
            $donationRequest->failed_reason = $reason ?? 'Ditandai gagal oleh admin.';
        } elseif ($targetStatus === 'dibatalkan') {
            $donationRequest->cancelled_reason = $reason ?? 'Dibatalkan oleh admin.';
        } elseif ($targetStatus === 'selesai') {
            if ($reason) {
                $donationRequest->notes = ($donationRequest->notes ? $donationRequest->notes . "\n" : '') . 'Catatan Penyelesaian: ' . $reason;
            }
        }

        $donationRequest->save();

        return response()->json([
            'success' => true,
            'message' => 'Status berhasil diubah.',
            'data' => new DonationRequestResource($donationRequest->load(['items', 'photos', 'histories.user']))
        ], 200);
    }

    /**
     * Store a new donation request created by admin.
     */
    public function store(StoreAdminDonationRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $defaultPoints = [
            'kecil' => 1,
            'sedang' => 3,
            'besar' => 6,
            'sangat_besar' => 10,
        ];

        DB::beginTransaction();

        try {
            $donationRequest = DonationRequest::create([
                'donor_name' => $validated['donor_name'],
                'donor_phone' => $validated['donor_phone'],
                'donor_email' => $validated['donor_email'] ?? null,
                'address_text' => $validated['address_text'],
                'latitude' => $validated['latitude'] ?? null,
                'longitude' => $validated['longitude'] ?? null,
                'source_information' => $validated['source_information'],
                'donation_method' => $validated['donation_method'],
                'status' => 'menunggu_verifikasi',
                'notes' => $validated['notes'] ?? null,

                // Pickup fields
                'pickup_date_preferred' => $validated['pickup_date_preferred'] ?? null,
                'pickup_backup_date' => $validated['pickup_backup_date'] ?? null,
                'time_window' => $validated['time_window'] ?? null,
                'floor_position' => $validated['floor_position'] ?? null,

                // Expedition fields
                'expedition_name' => $validated['expedition_name'] ?? null,
                'tracking_number' => $validated['tracking_number'] ?? null,

                // Ojol fields
                'delivery_sender_name' => $validated['delivery_sender_name'] ?? null,
                'delivery_eta' => $validated['delivery_eta'] ?? null,

                // Dropoff fields
                'dropoff_date' => $validated['dropoff_date'] ?? null,
                'dropoff_eta' => $validated['dropoff_eta'] ?? null,
            ]);

            foreach ($validated['items'] as $itemData) {
                $size = $itemData['size_category'];
                $points = (int) Setting::getValue('item_point_' . $size, $defaultPoints[$size]);

                DonationItem::create([
                    'donation_request_id' => $donationRequest->id,
                    'item_name' => $itemData['item_name'],
                    'item_category' => $itemData['item_category'],
                    'quantity' => $itemData['quantity'],
                    'size_category' => $size,
                    'capacity_points' => $points,
                    'description' => $itemData['description'] ?? null,
                ]);
            }

            if ($request->hasFile('photos')) {
                foreach ($request->file('photos') as $file) {
                    $yearMonth = now()->format('Y/m');
                    $filePath = $file->store("donations/{$yearMonth}", 'public');

                    DonationPhoto::create([
                        'donation_request_id' => $donationRequest->id,
                        'file_path' => $filePath,
                        'file_name' => $file->getClientOriginalName(),
                        'file_type' => $file->getClientMimeType(),
                        'photo_category' => 'barang',
                        'uploaded_at' => now(),
                    ]);
                }
            }

            // Dispatch WhatsApp notification (optional but recommended for consistency)
            \App\Jobs\SendWhatsAppNotificationJob::dispatch(
                'form_received',
                $donationRequest->donor_phone,
                [
                    'donor_name' => $donationRequest->donor_name,
                    'request_code' => $donationRequest->request_code
                ],
                $donationRequest->id
            )->afterCommit();

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Permintaan donasi berhasil ditambahkan oleh admin.',
                'data' => new DonationRequestResource($donationRequest->load(['items', 'photos', 'histories.user']))
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Gagal menambahkan permintaan donasi: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update an existing donation request by admin.
     */
    public function update(UpdateAdminDonationRequest $request, $id): JsonResponse
    {
        $donationRequest = DonationRequest::find($id);

        if (!$donationRequest) {
            return response()->json([
                'success' => false,
                'message' => 'Permintaan donasi tidak ditemukan.'
            ], 404);
        }

        $validated = $request->validated();

        $defaultPoints = [
            'kecil' => 1,
            'sedang' => 3,
            'besar' => 6,
            'sangat_besar' => 10,
        ];

        DB::beginTransaction();

        try {
            $donationRequest->update([
                'donor_name' => $validated['donor_name'],
                'donor_phone' => $validated['donor_phone'],
                'donor_email' => $validated['donor_email'] ?? null,
                'address_text' => $validated['address_text'],
                'latitude' => $validated['latitude'] ?? null,
                'longitude' => $validated['longitude'] ?? null,
                'source_information' => $validated['source_information'],
                'donation_method' => $validated['donation_method'],
                'notes' => $validated['notes'] ?? null,

                // Pickup fields
                'pickup_date_preferred' => $validated['pickup_date_preferred'] ?? null,
                'pickup_backup_date' => $validated['pickup_backup_date'] ?? null,
                'time_window' => $validated['time_window'] ?? null,
                'floor_position' => $validated['floor_position'] ?? null,

                // Expedition fields
                'expedition_name' => $validated['expedition_name'] ?? null,
                'tracking_number' => $validated['tracking_number'] ?? null,

                // Ojol fields
                'delivery_sender_name' => $validated['delivery_sender_name'] ?? null,
                'delivery_eta' => $validated['delivery_eta'] ?? null,

                // Dropoff fields
                'dropoff_date' => $validated['dropoff_date'] ?? null,
                'dropoff_eta' => $validated['dropoff_eta'] ?? null,
            ]);

            // Sync items by deleting and recreating
            $donationRequest->items()->delete();

            foreach ($validated['items'] as $itemData) {
                $size = $itemData['size_category'];
                $points = (int) Setting::getValue('item_point_' . $size, $defaultPoints[$size]);

                DonationItem::create([
                    'donation_request_id' => $donationRequest->id,
                    'item_name' => $itemData['item_name'],
                    'item_category' => $itemData['item_category'],
                    'quantity' => $itemData['quantity'],
                    'size_category' => $size,
                    'capacity_points' => $points,
                    'description' => $itemData['description'] ?? null,
                ]);
            }

            // Delete requested photos
            if (!empty($validated['delete_photo_ids'])) {
                $photosToDelete = DonationPhoto::whereIn('id', $validated['delete_photo_ids'])
                    ->where('donation_request_id', $donationRequest->id)
                    ->get();

                foreach ($photosToDelete as $photo) {
                    Storage::disk('public')->delete($photo->file_path);
                    $photo->delete();
                }
            }

            // Upload new photos
            if ($request->hasFile('photos')) {
                foreach ($request->file('photos') as $file) {
                    $yearMonth = now()->format('Y/m');
                    $filePath = $file->store("donations/{$yearMonth}", 'public');

                    DonationPhoto::create([
                        'donation_request_id' => $donationRequest->id,
                        'file_path' => $filePath,
                        'file_name' => $file->getClientOriginalName(),
                        'file_type' => $file->getClientMimeType(),
                        'photo_category' => 'barang',
                        'uploaded_at' => now(),
                    ]);
                }
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Permintaan donasi berhasil diperbarui.',
                'data' => new DonationRequestResource($donationRequest->load(['items', 'photos', 'histories.user']))
            ], 200);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Gagal memperbarui permintaan donasi: ' . $e->getMessage()
            ], 500);
        }
    }
}
