<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePublicDonationRequest;
use App\Http\Resources\DonationRequestResource;
use App\Models\DonationItem;
use App\Models\DonationPhoto;
use App\Models\DonationRequest;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class PublicDonationController extends Controller
{
    /**
     * Submit a public donation request.
     */
    public function submit(StorePublicDonationRequest $request): JsonResponse
    {
        $validated = $request->validated();

        // Default points mapping configuration
        $defaultPoints = [
            'kecil' => 1,
            'sedang' => 3,
            'besar' => 6,
            'sangat_besar' => 10,
        ];

        // Begin Transaction
        DB::beginTransaction();

        try {
            // 1. Create the main Donation Request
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

            // 2. Create the associated Items
            foreach ($validated['items'] as $itemData) {
                $size = $itemData['size_category'];
                
                // Read from DB settings or fall back to default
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

            // 3. Save uploaded photos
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

            // Load relations to return complete data
            $donationRequest->load(['items', 'photos']);

            return response()->json([
                'success' => true,
                'message' => 'Permintaan donasi berhasil dibuat.',
                'data' => new DonationRequestResource($donationRequest)
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            
            // Clean up any files stored before failure
            if (isset($filePath)) {
                Storage::disk('public')->deleteDirectory("donations/" . now()->format('Y/m'));
            }

            return response()->json([
                'success' => false,
                'message' => 'Gagal memproses permintaan donasi: ' . $e->getMessage()
            ], 500);
        }
    }
}
