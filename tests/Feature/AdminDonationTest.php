<?php

namespace Tests\Feature;

use App\Models\DonationItem;
use App\Models\DonationRequest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminDonationTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $driver;
    protected DonationRequest $pendingRequest;
    protected DonationRequest $verifiedRequest;

    protected function setUp(): void
    {
        parent::setUp();

        // Create admin
        $this->admin = User::create([
            'name' => 'Admin Utama',
            'email' => 'admin@domain.com',
            'phone' => '081234567890',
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

        // Create pending request
        $this->pendingRequest = DonationRequest::create([
            'request_code' => 'DRN-20260708-0001',
            'donor_name' => 'Donatur Pending',
            'donor_phone' => '0811223344',
            'address_text' => 'Semarang Tengah',
            'source_information' => 'instagram',
            'donation_method' => 'pickup',
            'status' => 'menunggu_verifikasi',
            'pickup_date_preferred' => '2026-07-10',
            'time_window' => 'pagi',
            'latitude' => -6.9,
            'longitude' => 110.4,
        ]);

        DonationItem::create([
            'donation_request_id' => $this->pendingRequest->id,
            'item_name' => 'Baju',
            'item_category' => 'pakaian',
            'quantity' => 5,
            'size_category' => 'kecil',
            'capacity_points' => 1,
        ]);

        // Create verified request
        $this->verifiedRequest = DonationRequest::create([
            'request_code' => 'DRN-20260708-0002',
            'donor_name' => 'Donatur Verified',
            'donor_phone' => '0811223345',
            'address_text' => 'Semarang Barat',
            'source_information' => 'facebook',
            'donation_method' => 'drop_off',
            'status' => 'terverifikasi',
        ]);
    }

    /**
     * Test admin can list requests with pagination and filters.
     */
    public function test_admin_can_list_donation_requests_with_filters()
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/v1/admin/donation-requests?status=menunggu_verifikasi&donation_method=pickup');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'message',
                'data' => [
                    'items' => [
                        '*' => ['id', 'request_code', 'donor_name', 'status']
                    ],
                    'meta' => ['current_page', 'per_page', 'total']
                ]
            ]);

        $this->assertCount(1, $response->json('data.items'));
        $this->assertEquals('DRN-20260708-0001', $response->json('data.items.0.request_code'));
    }

    /**
     * Test admin can view single request details.
     */
    public function test_admin_can_view_donation_request_details()
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson("/api/v1/admin/donation-requests/{$this->pendingRequest->id}");

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'request_code' => 'DRN-20260708-0001',
                    'items' => [
                        [
                            'item_name' => 'Baju',
                            'item_category' => 'pakaian',
                        ]
                    ]
                ]
            ]);
    }

    /**
     * Test admin can verify request.
     */
    public function test_admin_can_verify_pending_donation()
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson("/api/v1/admin/donation-requests/{$this->pendingRequest->id}/verify", [
                'action' => 'verify',
                'notes' => 'Alamat dan kuantitas valid.',
            ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'message' => 'Verifikasi berhasil disetujui.',
            ]);

        $this->assertDatabaseHas('donation_requests', [
            'id' => $this->pendingRequest->id,
            'status' => 'terverifikasi',
            'verified_by_user_id' => $this->admin->id,
        ]);
    }

    /**
     * Test admin can reject request.
     */
    public function test_admin_can_reject_pending_donation()
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson("/api/v1/admin/donation-requests/{$this->pendingRequest->id}/verify", [
                'action' => 'reject',
                'notes' => 'Nomor WA tidak dapat dihubungi.',
            ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'message' => 'Permintaan berhasil ditolak.',
            ]);

        $this->assertDatabaseHas('donation_requests', [
            'id' => $this->pendingRequest->id,
            'status' => 'gagal',
            'failed_reason' => 'Nomor WA tidak dapat dihubungi.',
        ]);
    }

    /**
     * Test admin can transition allowed statuses.
     */
    public function test_admin_can_transition_allowed_statuses()
    {
        // terverifikasi -> dibatalkan (allowed)
        $response = $this->actingAs($this->admin, 'sanctum')
            ->patchJson("/api/v1/admin/donation-requests/{$this->verifiedRequest->id}/status", [
                'status' => 'dibatalkan',
                'reason' => 'Permintaan dibatalkan oleh donatur.',
            ]);

        $response->assertStatus(200);
        $this->assertDatabaseHas('donation_requests', [
            'id' => $this->verifiedRequest->id,
            'status' => 'dibatalkan',
            'cancelled_reason' => 'Permintaan dibatalkan oleh donatur.',
        ]);
    }

    /**
     * Test admin cannot transition invalid statuses or modify locked final states.
     */
    public function test_admin_cannot_transition_invalid_statuses()
    {
        // terverifikasi -> menunggu_verifikasi (not allowed)
        $response = $this->actingAs($this->admin, 'sanctum')
            ->patchJson("/api/v1/admin/donation-requests/{$this->verifiedRequest->id}/status", [
                'status' => 'menunggu_verifikasi',
            ]);

        $response->assertStatus(422);

        // set request as selesai (final state)
        $this->verifiedRequest->status = 'selesai';
        $this->verifiedRequest->save();

        // selesai -> terjadwal (not allowed, final lock)
        $response = $this->actingAs($this->admin, 'sanctum')
            ->patchJson("/api/v1/admin/donation-requests/{$this->verifiedRequest->id}/status", [
                'status' => 'terjadwal',
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['status']);
    }

    /**
     * Test driver is blocked from admin requests.
     */
    public function test_driver_cannot_access_admin_endpoints()
    {
        $response = $this->actingAs($this->driver, 'sanctum')
            ->getJson('/api/v1/admin/donation-requests');

        $response->assertStatus(403);
    }

    /**
     * Test admin can create a donation request.
     */
    public function test_admin_can_create_donation_request()
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/donation-requests', [
                'donor_name' => 'Fulan Admin',
                'donor_phone' => '081299998888',
                'donor_email' => 'admin_donor@domain.com',
                'address_text' => 'Semarang Tengah',
                'source_information' => 'instagram',
                'donation_method' => 'pickup',
                'latitude' => -6.992,
                'longitude' => 110.415,
                'pickup_date_preferred' => now()->addDays(2)->format('Y-m-d'),
                'time_window' => 'pagi',
                'items' => [
                    [
                        'item_name' => 'Buku Sekolah',
                        'item_category' => 'buku',
                        'quantity' => 10,
                        'size_category' => 'kecil',
                    ]
                ]
            ]);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
                'message' => 'Permintaan donasi berhasil ditambahkan oleh admin.',
            ]);

        $this->assertDatabaseHas('donation_requests', [
            'donor_name' => 'Fulan Admin',
            'donor_phone' => '081299998888',
            'status' => 'menunggu_verifikasi',
        ]);

        $this->assertDatabaseHas('donation_items', [
            'item_name' => 'Buku Sekolah',
            'item_category' => 'buku',
            'quantity' => 10,
        ]);
    }

    /**
     * Test admin can update a donation request.
     */
    public function test_admin_can_update_donation_request()
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson("/api/v1/admin/donation-requests/{$this->pendingRequest->id}", [
                'donor_name' => 'Donatur Pending Terupdate',
                'donor_phone' => '0811223344',
                'donor_email' => 'updated_donor@domain.com',
                'address_text' => 'Semarang Utara',
                'source_information' => 'tiktok',
                'donation_method' => 'pickup',
                'latitude' => -6.91,
                'longitude' => 110.41,
                'pickup_date_preferred' => '2026-07-12',
                'time_window' => 'siang',
                'items' => [
                    [
                        'item_name' => 'Baju Hangat Baru',
                        'item_category' => 'pakaian',
                        'quantity' => 3,
                        'size_category' => 'sedang',
                    ]
                ]
            ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'message' => 'Permintaan donasi berhasil diperbarui.',
            ]);

        $this->assertDatabaseHas('donation_requests', [
            'id' => $this->pendingRequest->id,
            'donor_name' => 'Donatur Pending Terupdate',
            'address_text' => 'Semarang Utara',
        ]);

        // Verify old items deleted and new items synced
        $this->assertDatabaseMissing('donation_items', [
            'item_name' => 'Baju',
        ]);

        $this->assertDatabaseHas('donation_items', [
            'donation_request_id' => $this->pendingRequest->id,
            'item_name' => 'Baju Hangat Baru',
            'quantity' => 3,
        ]);
    }

    /**
     * Test status transitions log histories.
     */
    public function test_admin_status_transitions_logs_histories()
    {
        // When verifyRequest was created in setUp, a history log is created.
        $this->assertDatabaseHas('donation_status_histories', [
            'donation_request_id' => $this->pendingRequest->id,
            'from_status' => null,
            'to_status' => 'menunggu_verifikasi',
        ]);

        // Perform status update to terverifikasi
        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson("/api/v1/admin/donation-requests/{$this->pendingRequest->id}/verify", [
                'action' => 'verify',
                'notes' => 'Telah diverifikasi oleh Admin.',
            ]);

        $response->assertStatus(200);

        // Verify history log was created
        $this->assertDatabaseHas('donation_status_histories', [
            'donation_request_id' => $this->pendingRequest->id,
            'from_status' => 'menunggu_verifikasi',
            'to_status' => 'terverifikasi',
            'changed_by_user_id' => $this->admin->id,
            'notes' => 'Telah diverifikasi oleh Admin.',
        ]);
    }

    /**
     * Test admin can complete a donation request with notes.
     */
    public function test_admin_can_complete_donation_request_with_notes()
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->patchJson("/api/v1/admin/donation-requests/{$this->verifiedRequest->id}/status", [
                'status' => 'selesai',
                'reason' => 'Barang diantar langsung ke depot dalam kondisi sangat bagus.',
            ]);

        $response->assertStatus(200);

        $this->assertDatabaseHas('donation_requests', [
            'id' => $this->verifiedRequest->id,
            'status' => 'selesai',
        ]);

        $this->assertDatabaseHas('donation_status_histories', [
            'donation_request_id' => $this->verifiedRequest->id,
            'from_status' => 'terverifikasi',
            'to_status' => 'selesai',
            'changed_by_user_id' => $this->admin->id,
            'notes' => 'Barang diantar langsung ke depot dalam kondisi sangat bagus.',
        ]);
    }
}
