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

class DriverTaskTest extends TestCase
{
    use RefreshDatabase;

    protected User $driver1;
    protected User $driver2;
    protected User $admin;
    protected Vehicle $vehicle;
    protected PickupRoute $route;
    protected PickupRouteStop $stop;
    protected DonationRequest $donationRequest;

    protected function setUp(): void
    {
        parent::setUp();

        // 1. Create drivers
        $this->driver1 = User::create([
            'name' => 'Driver One',
            'email' => 'driver1@domain.com',
            'phone' => '081234567890',
            'password' => 'password',
            'role' => 'driver',
            'is_active' => true,
        ]);

        $this->driver2 = User::create([
            'name' => 'Driver Two',
            'email' => 'driver2@domain.com',
            'phone' => '081234567891',
            'password' => 'password',
            'role' => 'driver',
            'is_active' => true,
        ]);

        $this->admin = User::create([
            'name' => 'Admin User',
            'email' => 'admin@domain.com',
            'phone' => '081234567892',
            'password' => 'password',
            'role' => 'admin',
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

        // 3. Create donation request
        $this->donationRequest = DonationRequest::create([
            'request_code' => 'DRN-20260708-0001',
            'donor_name' => 'John Doe',
            'donor_phone' => '085812345678', // length 12
            'address_text' => 'Semarang Tengah',
            'source_information' => 'instagram',
            'donation_method' => 'pickup',
            'status' => 'terverifikasi',
            'pickup_date_preferred' => '2026-07-10',
            'latitude' => -6.99,
            'longitude' => 110.42,
        ]);
        DonationItem::create([
            'donation_request_id' => $this->donationRequest->id,
            'item_name' => 'Kasur Busa',
            'item_category' => 'furnitur',
            'quantity' => 1,
            'size_category' => 'besar',
            'capacity_points' => 30,
        ]);

        // 4. Create pickup route assigned to driver1
        $this->route = PickupRoute::create([
            'route_code' => 'RTE-20260710-01',
            'route_date' => '2026-07-10',
            'vehicle_id' => $this->vehicle->id,
            'driver_user_id' => $this->driver1->id,
            'depot_latitude' => -6.99,
            'depot_longitude' => 110.42,
            'total_stops' => 1,
            'total_capacity_points' => 100,
            'used_capacity_points' => 30,
            'status' => 'draft',
            'created_by_user_id' => $this->admin->id,
        ]);

        // 5. Create stop
        $this->stop = PickupRouteStop::create([
            'pickup_route_id' => $this->route->id,
            'donation_request_id' => $this->donationRequest->id,
            'stop_order' => 1,
            'stop_status' => 'menunggu',
            'contact_visible_to_driver' => false,
        ]);
    }

    /**
     * Test driver can list assigned active routes.
     */
    public function test_driver_can_list_assigned_active_pickup_routes()
    {
        // driver1 has 1 route
        $response = $this->actingAs($this->driver1, 'sanctum')
            ->getJson('/api/v1/driver/pickup-routes/active');

        $response->assertStatus(200)
            ->assertJsonCount(1, 'data')
            ->assertJson([
                'success' => true,
                'data' => [
                    ['route_code' => 'RTE-20260710-01']
                ]
            ]);

        // driver2 has 0 routes
        $this->actingAs($this->driver2, 'sanctum')
            ->getJson('/api/v1/driver/pickup-routes/active')
            ->assertStatus(200)
            ->assertJsonCount(0, 'data');
    }

    /**
     * Test driver cannot view details of unassigned pickup routes.
     */
    public function test_driver_cannot_view_unassigned_pickup_routes()
    {
        $this->actingAs($this->driver2, 'sanctum')
            ->getJson("/api/v1/driver/pickup-routes/{$this->route->id}")
            ->assertStatus(403);
    }

    /**
     * Test driver sees masked phone number by default.
     */
    public function test_driver_sees_masked_phone_number_by_default()
    {
        $response = $this->actingAs($this->driver1, 'sanctum')
            ->getJson("/api/v1/driver/pickup-routes/{$this->route->id}");

        $response->assertStatus(200)
            ->assertJsonPath('data.stops.0.donor_phone', '0858****5678');
    }

    /**
     * Test driver can reveal phone number auditably.
     */
    public function test_driver_can_reveal_phone_number_auditably()
    {
        $response = $this->actingAs($this->driver1, 'sanctum')
            ->postJson("/api/v1/driver/pickup-route-stops/{$this->stop->id}/reveal-contact");

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'donor_phone' => '085812345678',
                ]
            ]);

        $freshStop = $this->stop->fresh();
        $this->assertTrue($freshStop->contact_visible_to_driver);
        $this->assertNotNull($freshStop->contact_revealed_at);
    }

    /**
     * Test driver cannot reveal contact of unassigned route stops.
     */
    public function test_driver_cannot_reveal_contact_of_unassigned_route_stops()
    {
        $this->actingAs($this->driver2, 'sanctum')
            ->postJson("/api/v1/driver/pickup-route-stops/{$this->stop->id}/reveal-contact")
            ->assertStatus(403);
    }

    /**
     * Test driver can transition stop states according to matrix.
     */
    public function test_driver_can_transition_stop_states_according_to_matrix()
    {
        // 1. menunggu -> dalam_perjalanan
        $response = $this->actingAs($this->driver1, 'sanctum')
            ->patchJson("/api/v1/driver/pickup-route-stops/{$this->stop->id}/status", [
                'stop_status' => 'dalam_perjalanan',
            ]);

        $response->assertStatus(200);
        $this->assertEquals('dalam_perjalanan', $this->stop->fresh()->stop_status);
        $this->assertEquals('dalam_penjemputan', $this->donationRequest->fresh()->status);
        $this->assertEquals('dalam_perjalanan', $this->route->fresh()->status);

        // 2. dalam_perjalanan -> selesai
        $response = $this->actingAs($this->driver1, 'sanctum')
            ->patchJson("/api/v1/driver/pickup-route-stops/{$this->stop->id}/status", [
                'stop_status' => 'selesai',
            ]);

        $response->assertStatus(200);
        $this->assertEquals('selesai', $this->stop->fresh()->stop_status);
        $this->assertEquals('selesai', $this->donationRequest->fresh()->status);
        
        // Since all stops are completed, the parent route must transition to 'selesai'
        $this->assertEquals('selesai', $this->route->fresh()->status);
    }

    /**
     * Test driver can transition from dalam_perjalanan to gagal with reason.
     */
    public function test_driver_can_transition_to_gagal_with_reason()
    {
        // Set stop to Otw first
        $this->stop->stop_status = 'dalam_perjalanan';
        $this->stop->save();

        // Try without reason (validation failure)
        $this->actingAs($this->driver1, 'sanctum')
            ->patchJson("/api/v1/driver/pickup-route-stops/{$this->stop->id}/status", [
                'stop_status' => 'gagal',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['failure_reason']);

        // Try with reason
        $response = $this->actingAs($this->driver1, 'sanctum')
            ->patchJson("/api/v1/driver/pickup-route-stops/{$this->stop->id}/status", [
                'stop_status' => 'gagal',
                'failure_reason' => 'Donatur tidak dapat dihubungi.',
            ]);

        $response->assertStatus(200);
        
        $freshStop = $this->stop->fresh();
        $this->assertEquals('gagal', $freshStop->stop_status);
        $this->assertEquals('Donatur tidak dapat dihubungi.', $freshStop->failure_reason);

        $freshRequest = $this->donationRequest->fresh();
        $this->assertEquals('gagal', $freshRequest->status);
        $this->assertEquals('Donatur tidak dapat dihubungi.', $freshRequest->failed_reason);

        // Since all stops are completed, the parent route must transition to 'selesai'
        $this->assertEquals('selesai', $this->route->fresh()->status);
    }

    /**
     * Test driver cannot transition invalid stop states (e.g. menunggu -> selesai).
     */
    public function test_driver_cannot_transition_invalid_stop_states()
    {
        // menunggu -> selesai is invalid
        $this->actingAs($this->driver1, 'sanctum')
            ->patchJson("/api/v1/driver/pickup-route-stops/{$this->stop->id}/status", [
                'stop_status' => 'selesai',
            ])
            ->assertStatus(422);
    }
}
