<?php

namespace Tests\Feature;

use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SettingTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $driver;

    protected function setUp(): void
    {
        parent::setUp();

        // Create admin user
        $this->admin = User::create([
            'name' => 'Admin Utama',
            'email' => 'admin@domain.com',
            'phone' => '081234567890',
            'password' => 'password',
            'role' => 'admin',
            'is_active' => true,
        ]);

        // Create driver user
        $this->driver = User::create([
            'name' => 'Driver Dummy',
            'email' => 'driver@domain.com',
            'phone' => '081234567891',
            'password' => 'password',
            'role' => 'driver',
            'is_active' => true,
        ]);

        // Seed some default settings
        Setting::create([
            'setting_key' => 'depot_latitude',
            'setting_value' => '-6.9900000',
            'setting_group' => 'depot',
        ]);
        Setting::create([
            'setting_key' => 'item_point_kecil',
            'setting_value' => '1',
            'setting_group' => 'capacity_points',
        ]);
    }

    /**
     * Test admin can fetch settings.
     */
    public function test_admin_can_fetch_settings()
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/v1/admin/settings');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'message' => 'Settings sistem.',
                'data' => [
                    'depot_latitude' => -6.99,
                    'item_point_kecil' => 1,
                ]
            ]);
    }

    /**
     * Test driver cannot fetch settings.
     */
    public function test_driver_cannot_fetch_settings()
    {
        $response = $this->actingAs($this->driver, 'sanctum')
            ->getJson('/api/v1/admin/settings');

        $response->assertStatus(403);
    }

    /**
     * Test guest cannot fetch settings.
     */
    public function test_guest_cannot_fetch_settings()
    {
        $response = $this->getJson('/api/v1/admin/settings');

        $response->assertStatus(401);
    }

    /**
     * Test admin can update settings.
     */
    public function test_admin_can_update_settings()
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->patchJson('/api/v1/admin/settings', [
                'depot_latitude' => -7.12345,
                'depot_address' => 'Semarang Baru',
                'item_point_kecil' => 2,
            ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'message' => 'Settings berhasil diperbarui.'
            ]);

        $this->assertDatabaseHas('settings', [
            'setting_key' => 'depot_latitude',
            'setting_value' => '-7.12345',
            'updated_by_user_id' => $this->admin->id,
        ]);

        $this->assertDatabaseHas('settings', [
            'setting_key' => 'item_point_kecil',
            'setting_value' => '2',
        ]);
    }

    /**
     * Test validation during settings update.
     */
    public function test_admin_settings_update_validation()
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->patchJson('/api/v1/admin/settings', [
                'depot_latitude' => 'invalid-coordinate',
                'item_point_kecil' => null, // must not be null
            ]);

        $response->assertStatus(422)
            ->assertJsonStructure([
                'message',
                'errors' => [
                    'depot_latitude',
                    'item_point_kecil'
                ]
            ]);
    }

    /**
     * Test admin can update branding settings with file upload.
     */
    public function test_admin_can_update_branding_settings_with_file_upload()
    {
        \Illuminate\Support\Facades\Storage::fake('public');

        $logoFile = \Illuminate\Http\UploadedFile::fake()->create('app_logo.png', 100, 'image/png');

        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/settings', [
                'app_name' => 'Peduli Sesama',
                'app_logo' => $logoFile,
            ]);

        $response->assertStatus(200);

        $this->assertDatabaseHas('settings', [
            'setting_key' => 'app_name',
            'setting_value' => 'Peduli Sesama',
        ]);

        // Fetch settings from DB to get the path
        $logoSetting = \App\Models\Setting::where('setting_key', 'app_logo')->first();
        $this->assertNotNull($logoSetting->setting_value);
        $this->assertStringContainsString('settings/', $logoSetting->setting_value);

        // Verify the file was stored in public disk
        $relativePath = str_replace('/storage/', '', $logoSetting->setting_value);
        \Illuminate\Support\Facades\Storage::disk('public')->assertExists($relativePath);
    }
}
