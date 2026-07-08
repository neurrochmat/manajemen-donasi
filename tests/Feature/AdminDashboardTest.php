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

class AdminDashboardTest extends TestCase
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

        // 1. Create users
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

        // 3. Create donation requests today
        $this->req1 = DonationRequest::create([
            'request_code' => 'DRN-20260708-0001',
            'donor_name' => 'John Doe',
            'donor_phone' => '0812345',
            'address_text' => 'Address 1',
            'source_information' => 'instagram',
            'donation_method' => 'pickup',
            'status' => 'selesai',
            'pickup_date_preferred' => now()->toDateString(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        DonationItem::create([
            'donation_request_id' => $this->req1->id,
            'item_name' => 'Pakaian',
            'item_category' => 'pakaian',
            'quantity' => 2,
            'size_category' => 'sedang',
            'capacity_points' => 10,
        ]);

        $this->req2 = DonationRequest::create([
            'request_code' => 'DRN-20260708-0002',
            'donor_name' => 'Jane Doe',
            'donor_phone' => '0812346',
            'address_text' => 'Address 2',
            'source_information' => 'whatsapp',
            'donation_method' => 'ekspedisi',
            'status' => 'gagal',
            'failed_reason' => 'Alamat salah',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // 4. Create pickup route today
        $route = PickupRoute::create([
            'route_code' => 'RTE-20260708-01',
            'route_date' => now()->toDateString(),
            'vehicle_id' => $this->vehicle->id,
            'driver_user_id' => $this->driver->id,
            'depot_latitude' => -6.99,
            'depot_longitude' => 110.42,
            'total_stops' => 1,
            'total_capacity_points' => 100,
            'used_capacity_points' => 10,
            'status' => 'dalam_perjalanan',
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
     * Test admin can fetch dashboard summary.
     */
    public function test_admin_can_fetch_dashboard_summary()
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/v1/admin/dashboard/summary');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'total_requests_today' => 2,
                    'total_pickup_scheduled_today' => 1,
                    'total_completed_today' => 1,
                    'total_failed_today' => 1,
                    'donation_methods_today' => [
                        'diantar_langsung' => 0,
                        'ojek_online' => 0,
                        'ekspedisi' => 1,
                        'pickup' => 1,
                    ],
                    'active_routes_today' => 1,
                    'active_drivers_today' => 1,
                    'active_vehicles_today' => 1,
                    'total_pickup_stops_today' => 1,
                ]
            ]);

        $this->assertCount(2, $response->json('data.recent_activities'));
    }

    /**
     * Test driver cannot access dashboard summary.
     */
    public function test_driver_cannot_access_dashboard_summary()
    {
        $this->actingAs($this->driver, 'sanctum')
            ->getJson('/api/v1/admin/dashboard/summary')
            ->assertStatus(403);
    }
}
