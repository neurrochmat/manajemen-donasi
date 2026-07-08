<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class VehicleDriverTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $driver;
    protected User $anotherUser;

    protected function setUp(): void
    {
        parent::setUp();

        // Create admin user
        $this->admin = User::create([
            'name' => 'Admin User',
            'email' => 'admin@domain.com',
            'phone' => '081234567890',
            'password' => 'password',
            'role' => 'admin',
            'is_active' => true,
        ]);

        // Create active driver
        $this->driver = User::create([
            'name' => 'Driver Active',
            'email' => 'driver@domain.com',
            'phone' => '081234567891',
            'password' => 'password',
            'role' => 'driver',
            'is_active' => true,
        ]);

        // Create general user (non-driver)
        $this->anotherUser = User::create([
            'name' => 'General User',
            'email' => 'general@domain.com',
            'phone' => '081234567892',
            'password' => 'password',
            'role' => 'driver', // we can set it to another but wait, let's make it a driver or admin. Wait, let's make it 'admin' or something not driver.
            // Oh, wait, in our test for role check, let's create a user with a non-driver role:
            'role' => 'admin',
            'is_active' => true,
        ]);
    }

    /**
     * Test admin can perform CRUD on vehicles.
     */
    public function test_admin_can_crud_vehicles()
    {
        // 1. Create Vehicle
        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/vehicles', [
                'plate_number' => 'H1234AB',
                'vehicle_name' => 'Grand Max Pickup',
                'vehicle_type' => 'mobil_pickup',
                'capacity_points' => 50,
                'status' => 'aktif',
                'notes' => 'Box belakang tertutup.',
            ]);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
                'data' => [
                    'plate_number' => 'H1234AB',
                    'capacity_points' => 50,
                ]
            ]);

        $vehicleId = $response->json('data.id');

        // 2. Read Vehicles List
        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/v1/admin/vehicles');

        $response->assertStatus(200)
            ->assertJsonCount(1, 'data');

        // 3. Read Single Vehicle
        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson("/api/v1/admin/vehicles/{$vehicleId}");

        $response->assertStatus(200);

        // 4. Update Vehicle
        $response = $this->actingAs($this->admin, 'sanctum')
            ->putJson("/api/v1/admin/vehicles/{$vehicleId}", [
                'plate_number' => 'H1234AB', // same plate
                'vehicle_name' => 'Grand Max Pickup Upgraded',
                'vehicle_type' => 'mobil_pickup',
                'capacity_points' => 60, // changed
                'status' => 'nonaktif',
                'notes' => 'Sedang diservis.',
            ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'capacity_points' => 60,
                    'status' => 'nonaktif',
                ]
            ]);

        // 5. Delete Vehicle (soft delete)
        $response = $this->actingAs($this->admin, 'sanctum')
            ->deleteJson("/api/v1/admin/vehicles/{$vehicleId}");

        $response->assertStatus(200);

        $this->assertSoftDeleted('vehicles', [
            'id' => $vehicleId,
        ]);
    }

    /**
     * Test admin cannot create vehicle with duplicate plate number among active ones.
     */
    public function test_admin_cannot_duplicate_active_plate_numbers()
    {
        // Create first vehicle
        Vehicle::create([
            'plate_number' => 'H1234AB',
            'vehicle_name' => 'Grand Max',
            'vehicle_type' => 'mobil_pickup',
            'capacity_points' => 50,
            'status' => 'aktif',
        ]);

        // Attempt second with same plate
        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/vehicles', [
                'plate_number' => 'H1234AB',
                'vehicle_name' => 'Suzuki Carry',
                'vehicle_type' => 'mobil_pickup',
                'capacity_points' => 40,
                'status' => 'aktif',
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['plate_number']);
    }

    /**
     * Test admin CAN create vehicle with same plate number if the original was soft-deleted.
     */
    public function test_admin_can_use_plate_number_of_soft_deleted_vehicle()
    {
        // Create and soft-delete first vehicle
        $v = Vehicle::create([
            'plate_number' => 'H1234AB',
            'vehicle_name' => 'Grand Max',
            'vehicle_type' => 'mobil_pickup',
            'capacity_points' => 50,
            'status' => 'aktif',
        ]);
        $v->delete();

        // Create second with same plate (should succeed because first is deleted)
        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/vehicles', [
                'plate_number' => 'H1234AB',
                'vehicle_name' => 'Suzuki Carry',
                'vehicle_type' => 'mobil_pickup',
                'capacity_points' => 40,
                'status' => 'aktif',
            ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('vehicles', [
            'vehicle_name' => 'Suzuki Carry',
            'plate_number' => 'H1234AB',
            'deleted_at' => null,
        ]);
    }

    /**
     * Test admin can list drivers.
     */
    public function test_admin_can_list_drivers()
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/v1/admin/drivers');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'data' => [
                    '*' => ['id', 'name', 'email', 'role', 'is_active']
                ]
            ]);

        // Should return only role=driver (admin user setUp should be filtered out)
        $this->assertCount(1, $response->json('data'));
        $this->assertEquals('driver', $response->json('data.0.role'));
    }

    /**
     * Test admin can register driver with automated defaults and hashed password.
     */
    public function test_admin_can_create_driver_with_default_settings_and_hashed_password()
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/drivers', [
                'name' => 'Driver Baru',
                'email' => 'driverbaru@domain.com',
                'phone' => '089999999',
                'password' => 'secret12345',
            ]);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
                'data' => [
                    'name' => 'Driver Baru',
                    'role' => 'driver',
                    'is_active' => true,
                ]
            ]);

        // Assert database record exists
        $user = User::where('email', 'driverbaru@domain.com')->first();
        $this->assertNotNull($user);
        $this->assertTrue(Hash::check('secret12345', $user->password));
    }

    /**
     * Test admin can update active state of driver.
     */
    public function test_admin_can_update_driver_active_state()
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->patchJson("/api/v1/admin/drivers/{$this->driver->id}/active", [
                'is_active' => false,
            ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'id' => $this->driver->id,
                    'is_active' => false,
                ]
            ]);

        $this->assertDatabaseHas('users', [
            'id' => $this->driver->id,
            'is_active' => false,
        ]);
    }

    /**
     * Test admin cannot update status if user role is not driver.
     */
    public function test_admin_cannot_update_non_driver_active_state()
    {
        // Attempt to update $this->anotherUser which is an admin
        $response = $this->actingAs($this->admin, 'sanctum')
            ->patchJson("/api/v1/admin/drivers/{$this->anotherUser->id}/active", [
                'is_active' => false,
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['role']);
    }

    /**
     * Test driver cannot access vehicle CRUD or driver management endpoints.
     */
    public function test_driver_is_blocked_from_these_crud_endpoints()
    {
        // Attempt GET vehicles
        $this->actingAs($this->driver, 'sanctum')
            ->getJson('/api/v1/admin/vehicles')
            ->assertStatus(403);

        // Attempt GET drivers
        $this->actingAs($this->driver, 'sanctum')
            ->getJson('/api/v1/admin/drivers')
            ->assertStatus(403);
    }
}
