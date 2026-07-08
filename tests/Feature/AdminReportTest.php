<?php

namespace Tests\Feature;

use App\Models\DonationItem;
use App\Models\DonationRequest;
use App\Models\PickupRoute;
use App\Models\PickupRouteStop;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminReportTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $driver;
    protected Vehicle $vehicle;
    protected DonationRequest $req1;
    protected DonationRequest $req2;

    protected function setUp(): void
    {
        parent::setUp();

        // 1. Create admin & driver
        $this->admin = User::create([
            'name' => 'Admin User',
            'email' => 'admin@domain.com',
            'phone' => '081234567890',
            'password' => 'password',
            'role' => 'admin',
            'is_active' => true,
        ]);

        $this->driver = User::create([
            'name' => 'Driver Active',
            'email' => 'driver@domain.com',
            'phone' => '081234567891',
            'password' => 'password',
            'role' => 'driver',
            'is_active' => true,
        ]);

        // 2. Create vehicle
        $this->vehicle = Vehicle::create([
            'plate_number' => 'H1234AB',
            'vehicle_name' => 'Suzuki Carry',
            'vehicle_type' => 'mobil_pickup',
            'capacity_points' => 100,
            'status' => 'aktif',
        ]);

        // 3. Create donation requests
        // Request 1: Selesai (created June, completed July)
        $this->req1 = DonationRequest::create([
            'request_code' => 'DRN-20260601-0001',
            'donor_name' => 'Fulan June',
            'donor_phone' => '0812345',
            'address_text' => 'June Address',
            'source_information' => 'instagram',
            'donation_method' => 'pickup',
            'status' => 'selesai',
            'pickup_date_preferred' => '2026-06-05',
            'created_at' => '2026-06-01 10:00:00',
            'updated_at' => '2026-07-05 14:00:00', // Completed date
        ]);
        DonationItem::create([
            'donation_request_id' => $this->req1->id,
            'item_name' => 'Kemeja Batik',
            'item_category' => 'pakaian',
            'quantity' => 10,
            'size_category' => 'sedang',
            'capacity_points' => 30,
        ]);

        // Request 2: Gagal (created July, failed July)
        $this->req2 = DonationRequest::create([
            'request_code' => 'DRN-20260702-0001',
            'donor_name' => 'Fulan July',
            'donor_phone' => '0812346',
            'address_text' => 'July Address',
            'source_information' => 'whatsapp',
            'donation_method' => 'ekspedisi',
            'status' => 'gagal',
            'failed_reason' => 'Alamat tidak ditemukan.',
            'created_at' => '2026-07-02 11:00:00',
            'updated_at' => '2026-07-03 12:00:00', // Failed date
        ]);
        DonationItem::create([
            'donation_request_id' => $this->req2->id,
            'item_name' => 'Buku Ensiklopedia',
            'item_category' => 'buku',
            'quantity' => 5,
            'size_category' => 'kecil',
            'capacity_points' => 10,
        ]);

        // 4. Create pickup route and stops to simulate driver work
        $route = PickupRoute::create([
            'route_code' => 'RTE-20260705-01',
            'route_date' => '2026-07-05',
            'vehicle_id' => $this->vehicle->id,
            'driver_user_id' => $this->driver->id,
            'depot_latitude' => -6.99,
            'depot_longitude' => 110.42,
            'total_stops' => 1,
            'total_capacity_points' => 100,
            'used_capacity_points' => 30,
            'status' => 'selesai',
            'created_by_user_id' => $this->admin->id,
        ]);

        PickupRouteStop::create([
            'pickup_route_id' => $route->id,
            'donation_request_id' => $this->req1->id,
            'stop_order' => 1,
            'stop_status' => 'selesai',
        ]);
    }

    /**
     * Test admin can fetch report summary.
     */
    public function test_admin_can_view_report_summary_with_date_filters()
    {
        // July reports (date_from = 2026-07-01, date_to = 2026-07-31)
        // Entries in July: req2 (1 masuk).
        // Completed in July: req1 (1 selesai).
        // Failed in July: req2 (1 gagal).
        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/v1/admin/reports/summary?date_from=2026-07-01&date_to=2026-07-31');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'total_masuk' => 1,
                    'total_selesai' => 1,
                    'total_gagal' => 1,
                    'rekap_metode' => [
                        'diantar_langsung' => 0,
                        'ojek_online' => 0,
                        'ekspedisi' => 1,
                        'pickup' => 0,
                    ],
                ]
            ]);
    }

    /**
     * Test admin can export Excel (CSV).
     */
    public function test_admin_can_export_report_to_excel_csv_flat_dataset()
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->get('/api/v1/admin/reports/export/excel?date_from=2026-07-01&date_to=2026-07-31');

        $response->assertStatus(200)
            ->assertHeader('Content-Type', 'text/csv; charset=UTF-8');

        $content = $response->streamedContent();
        $this->assertStringContainsString('Fulan July', $content);
        $this->assertStringContainsString('DRN-20260702-0001', $content);
    }

    /**
     * Test admin can export PDF.
     */
    public function test_admin_can_export_report_to_pdf_successfully()
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->get('/api/v1/admin/reports/export/pdf?date_from=2026-07-01&date_to=2026-07-31');

        $response->assertStatus(200)
            ->assertHeader('Content-Type', 'application/pdf');
    }

    /**
     * Test driver cannot access report endpoints.
     */
    public function test_driver_cannot_access_report_endpoints()
    {
        $this->actingAs($this->driver, 'sanctum')
            ->getJson('/api/v1/admin/reports/summary')
            ->assertStatus(403);
    }
}
