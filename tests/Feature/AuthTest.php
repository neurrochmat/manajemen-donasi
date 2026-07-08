<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Create a default active admin user
        User::create([
            'name' => 'Admin Utama',
            'email' => 'admin@domain.com',
            'phone' => '081234567890',
            'password' => 'password',
            'role' => 'admin',
            'is_active' => true,
        ]);

        // Create an inactive admin user
        User::create([
            'name' => 'Inactive User',
            'email' => 'inactive@domain.com',
            'phone' => '081234567899',
            'password' => 'password',
            'role' => 'admin',
            'is_active' => false,
        ]);
    }

    /**
     * Test login with correct credentials.
     */
    public function test_user_can_login_with_correct_credentials()
    {
        $response = $this->postJson('/api/v1/auth/login', [
            'email' => 'admin@domain.com',
            'password' => 'password',
        ]);

        $response->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'message',
                'data' => [
                    'token',
                    'user' => [
                        'id',
                        'name',
                        'email',
                        'phone',
                        'role',
                        'is_active'
                    ]
                ]
            ]);

        $this->assertDatabaseHas('users', [
            'email' => 'admin@domain.com',
        ]);
        
        $user = User::where('email', 'admin@domain.com')->first();
        $this->assertNotNull($user->last_login_at);
    }

    /**
     * Test login with wrong credentials.
     */
    public function test_user_cannot_login_with_incorrect_password()
    {
        $response = $this->postJson('/api/v1/auth/login', [
            'email' => 'admin@domain.com',
            'password' => 'wrong_password',
        ]);

        $response->assertStatus(422)
            ->assertJson([
                'success' => false,
                'message' => 'Email atau password salah.',
            ]);
    }

    /**
     * Test login with inactive account.
     */
    public function test_user_cannot_login_if_inactive()
    {
        $response = $this->postJson('/api/v1/auth/login', [
            'email' => 'inactive@domain.com',
            'password' => 'password',
        ]);

        $response->assertStatus(403)
            ->assertJson([
                'success' => false,
                'message' => 'Akun Anda dinonaktifkan.',
            ]);
    }

    /**
     * Test get profile when authenticated.
     */
    public function test_user_can_get_profile_when_authenticated()
    {
        $user = User::where('email', 'admin@domain.com')->first();
        
        $response = $this->actingAs($user, 'sanctum')->getJson('/api/v1/auth/me');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'message' => 'Profil user.',
                'data' => [
                    'email' => 'admin@domain.com',
                    'role' => 'admin',
                ]
            ]);
    }

    /**
     * Test get profile when unauthenticated.
     */
    public function test_user_cannot_get_profile_when_unauthenticated()
    {
        $response = $this->getJson('/api/v1/auth/me');

        $response->assertStatus(401);
    }

    /**
     * Test logout.
     */
    public function test_user_can_logout()
    {
        $user = User::where('email', 'admin@domain.com')->first();
        
        $response = $this->actingAs($user, 'sanctum')->postJson('/api/v1/auth/logout');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'message' => 'Logout berhasil.'
            ]);
    }

    /**
     * Test authenticated user is blocked if deactivated.
     */
    public function test_authenticated_user_is_blocked_when_deactivated()
    {
        $user = User::where('email', 'admin@domain.com')->first();
        
        // Assert they can get profile first
        $response = $this->actingAs($user, 'sanctum')->getJson('/api/v1/auth/me');
        $response->assertStatus(200);

        // Deactivate user
        $user->is_active = false;
        $user->save();

        // Attempt to access again
        $response = $this->actingAs($user, 'sanctum')->getJson('/api/v1/auth/me');
        
        $response->assertStatus(403)
            ->assertJson([
                'success' => false,
                'message' => 'Akun Anda dinonaktifkan.',
            ]);
    }
}
