<?php

namespace Tests\Feature;

use App\Models\DonationItem;
use App\Models\DonationRequest;
use App\Models\PickupRoute;
use App\Models\Setting;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PickupRouteTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $driver;
    protected User $inactiveDriver;
    protected Vehicle $vehicle;
    protected DonationRequest $req1;
    protected DonationRequest $req2;

    protected function setUp(): void
    {
        parent::setUp();

        // 1. Create admin
        $this->admin = User::create([
            'name' => 'Admin User',
            'email' => 'admin@domain.com',
            'phone' => '081234567890',
            'password' => 'password',
            'role' => 'admin',
            'is_active' => true,
        ]);

        // 2. Create active driver
        $this->driver = User::create([
            'name' => 'Driver Active',
            'email' => 'driver@domain.com',
            'phone' => '081234567891',
            'password' => 'password',
            'role' => 'driver',
            'is_active' => true,
        ]);

        // 3. Create inactive driver
        $this->inactiveDriver = User::create([
            'name' => 'Driver Inactive',
            'email' => 'driver_inactive@domain.com',
            'phone' => '081234567892',
            'password' => 'password',
            'role' => 'driver',
            'is_active' => false,
        ]);

        // 4. Create active vehicle with 100 capacity points
        $this->vehicle = Vehicle::create([
            'plate_number' => 'H1234AB',
            'vehicle_name' => 'Suzuki Carry',
            'vehicle_type' => 'mobil_pickup',
            'capacity_points' => 100,
            'status' => 'aktif',
        ]);

        // 5. Create Depot setting snapshots (Semarang Tengah)
        Setting::create([
            'setting_key' => 'depot_latitude',
            'setting_value' => '-6.9900000',
            'setting_group' => 'depot',
        ]);
        Setting::create([
            'setting_key' => 'depot_longitude',
            'setting_value' => '110.4200000',
            'setting_group' => 'depot',
        ]);

        // 6. Create candidate donation requests (both verified and pickup)
        // Request 1: Near Depot (-6.985, 110.421) - 40 points
        $this->req1 = DonationRequest::create([
            'request_code' => 'DRN-20260708-0001',
            'donor_name' => 'Donatur Dekat',
            'donor_phone' => '08112233',
            'address_text' => 'Semarang Tengah',
            'source_information' => 'instagram',
            'donation_method' => 'pickup',
            'status' => 'terverifikasi',
            'pickup_date_preferred' => '2026-07-10',
            'latitude' => -6.9850000,
            'longitude' => 110.4210000,
        ]);
        DonationItem::create([
            'donation_request_id' => $this->req1->id,
            'item_name' => 'Baju Hangat',
            'item_category' => 'pakaian',
            'quantity' => 10,
            'size_category' => 'sedang',
            'capacity_points' => 40,
        ]);

        // Request 2: Farther (-6.970, 110.430) - 70 points
        $this->req2 = DonationRequest::create([
            'request_code' => 'DRN-20260708-0002',
            'donor_name' => 'Donatur Jauh',
            'donor_phone' => '08112234',
            'address_text' => 'Semarang Utara',
            'source_information' => 'tiktok',
            'donation_method' => 'pickup',
            'status' => 'terverifikasi',
            'pickup_date_preferred' => '2026-07-10',
            'latitude' => -6.9700000,
            'longitude' => 110.4300000,
        ]);
        DonationItem::create([
            'donation_request_id' => $this->req2->id,
            'item_name' => 'Kasur Busa',
            'item_category' => 'furnitur',
            'quantity' => 1,
            'size_category' => 'besar',
            'capacity_points' => 70,
        ]);
    }

    /**
     * Test admin can automatically generate route using Nearest Neighbor heuristics.
     */
    public function test_admin_can_generate_route_automatically_with_nearest_neighbor()
    {
        // Total capacity points of req1 (40) and req2 (70) is 110, which exceeds vehicle capacity (100).
        // The Nearest Neighbor starts at Depot (-6.99, 110.42).
        // req1 is closer than req2 and fits (40 <= 100).
        // After choosing req1, remaining capacity is 60.
        // req2 requires 70, which is > 60, so it will be skipped.
        // The route should contain ONLY req1 stop.

        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/pickup-routes/generate', [
                'route_date' => '2026-07-10',
                'vehicle_id' => $this->vehicle->id,
                'driver_user_id' => $this->driver->id,
            ]);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
                'data' => [
                    'total_stops' => 1,
                    'used_capacity_points' => 40,
                    'status' => 'draft',
                ]
            ]);

        $this->assertDatabaseHas('pickup_routes', [
            'vehicle_id' => $this->vehicle->id,
            'driver_user_id' => $this->driver->id,
            'total_stops' => 1,
            'used_capacity_points' => 40,
            'status' => 'draft',
        ]);

        // Request 1 status must change to 'terjadwal'
        $this->assertEquals('terjadwal', $this->req1->fresh()->status);
        // Request 2 status must remain 'terverifikasi'
        $this->assertEquals('terverifikasi', $this->req2->fresh()->status);
    }

    /**
     * Test admin can generate route with manually selected request subset, sorted by distance.
     */
    public function test_admin_can_generate_route_with_manually_selected_requests_sorted_by_distance()
    {
        // Increase vehicle capacity to 120 so it fits both (40 + 70 = 110)
        $this->vehicle->capacity_points = 120;
        $this->vehicle->save();

        // Pass request_ids: req2 (first) and req1 (second) in the array.
        // The system must sort them so that req1 (closer to Depot) is stop_order = 1, and req2 is stop_order = 2.
        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/pickup-routes/generate', [
                'route_date' => '2026-07-10',
                'vehicle_id' => $this->vehicle->id,
                'driver_user_id' => $this->driver->id,
                'request_ids' => [$this->req2->id, $this->req1->id]
            ]);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
                'data' => [
                    'total_stops' => 2,
                    'used_capacity_points' => 110,
                ]
            ]);

        // Assert stops sequence in database
        $this->assertDatabaseHas('pickup_route_stops', [
            'donation_request_id' => $this->req1->id,
            'stop_order' => 1, // Nearest Neighbor sorted
        ]);
        $this->assertDatabaseHas('pickup_route_stops', [
            'donation_request_id' => $this->req2->id,
            'stop_order' => 2, // Second nearest
        ]);

        $this->assertEquals('terjadwal', $this->req1->fresh()->status);
        $this->assertEquals('terjadwal', $this->req2->fresh()->status);
    }

    /**
     * Test route generation fails if manually chosen requests exceed vehicle capacity.
     */
    public function test_generate_route_fails_if_exceeding_vehicle_capacity()
    {
        // Vehicle capacity is 100. Select both requests which require 110 (40 + 70).
        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/pickup-routes/generate', [
                'route_date' => '2026-07-10',
                'vehicle_id' => $this->vehicle->id,
                'request_ids' => [$this->req1->id, $this->req2->id]
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['vehicle_id']);
    }

    /**
     * Test cannot generate route with inactive driver.
     */
    public function test_cannot_generate_with_inactive_driver()
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/pickup-routes/generate', [
                'route_date' => '2026-07-10',
                'vehicle_id' => $this->vehicle->id,
                'driver_user_id' => $this->inactiveDriver->id,
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['driver_user_id']);
    }

    /**
     * Test admin can list and show pickup routes.
     */
    public function test_admin_can_list_and_view_pickup_routes()
    {
        $route = PickupRoute::create([
            'route_code' => 'RTE-20260710-01',
            'route_date' => '2026-07-10',
            'vehicle_id' => $this->vehicle->id,
            'depot_latitude' => -6.99,
            'depot_longitude' => 110.42,
            'total_stops' => 0,
            'total_capacity_points' => 100,
            'used_capacity_points' => 0,
            'status' => 'draft',
            'created_by_user_id' => $this->admin->id,
        ]);

        // Get index
        $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/v1/admin/pickup-routes')
            ->assertStatus(200)
            ->assertJsonCount(1, 'data');

        // Get show detail
        $this->actingAs($this->admin, 'sanctum')
            ->getJson("/api/v1/admin/pickup-routes/{$route->id}")
            ->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'route_code' => 'RTE-20260710-01',
                ]
            ]);
    }

    /**
     * Test driver cannot call generation endpoint.
     */
    public function test_driver_cannot_generate_routes()
    {
        $this->actingAs($this->driver, 'sanctum')
            ->postJson('/api/v1/admin/pickup-routes/generate', [
                'route_date' => '2026-07-10',
                'vehicle_id' => $this->vehicle->id,
            ])
            ->assertStatus(403);
    }
}
