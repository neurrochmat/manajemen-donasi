<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Admin account
        User::updateOrCreate(
            ['email' => 'admin@domain.com'],
            [
                'name' => 'Admin Utama',
                'phone' => '081234567890',
                'password' => 'password', // will be hashed automatically by cast in User model
                'role' => 'admin',
                'is_active' => true,
            ]
        );

        // Driver account
        User::updateOrCreate(
            ['email' => 'driver@domain.com'],
            [
                'name' => 'Driver Dummy',
                'phone' => '081234567891',
                'password' => 'password', // will be hashed automatically by cast in User model
                'role' => 'driver',
                'is_active' => true,
            ]
        );
    }
}
