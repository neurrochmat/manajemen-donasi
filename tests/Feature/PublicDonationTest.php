<?php

namespace Tests\Feature;

use App\Models\DonationRequest;
use App\Models\Setting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PublicDonationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Set custom capacity settings
        Setting::create([
            'setting_key' => 'item_point_kecil',
            'setting_value' => '2',
            'setting_group' => 'capacity_points',
        ]);
        Setting::create([
            'setting_key' => 'item_point_sedang',
            'setting_value' => '4',
            'setting_group' => 'capacity_points',
        ]);
    }

    /**
     * Test submitting a donation with pickup method successfully.
     */
    public function test_submitting_pickup_donation_successfully()
    {
        Storage::fake('public');

        $response = $this->postJson('/api/v1/public/donations', [
            'donor_name' => 'Siti Aminah',
            'donor_phone' => '081234567890',
            'donor_email' => 'siti@mail.com',
            'address_text' => 'Jl. Melati No. 10, Semarang',
            'latitude' => -6.9821,
            'longitude' => 110.4092,
            'source_information' => 'instagram',
            'donation_method' => 'pickup',
            'pickup_date_preferred' => now()->addDays(2)->format('Y-m-d'),
            'pickup_backup_date' => now()->addDays(3)->format('Y-m-d'),
            'time_window' => 'pagi',
            'floor_position' => 'Lantai 2',
            'items' => [
                [
                    'item_name' => 'Baju Bekas',
                    'item_category' => 'pakaian',
                    'quantity' => 2,
                    'size_category' => 'kecil',
                    'description' => 'Masih layak pakai',
                ],
                [
                    'item_name' => 'Meja Tulis',
                    'item_category' => 'furnitur',
                    'quantity' => 1,
                    'size_category' => 'sedang',
                    'description' => 'Kayu jati',
                ]
            ],
            'photos' => [
                UploadedFile::fake()->create('baju.jpg', 100, 'image/jpeg'),
                UploadedFile::fake()->create('meja.jpg', 100, 'image/jpeg'),
            ]
        ]);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'success',
                'message',
                'data' => [
                    'id',
                    'request_code',
                    'donor_name',
                    'donation_method',
                    'status',
                    'items',
                    'photos'
                ]
            ]);

        // Assert request code generated format DRN-YYYYMMDD-0001
        $reqCode = $response->json('data.request_code');
        $this->assertMatchesRegularExpression('/^DRN-\d{8}-\d{4}$/', $reqCode);

        // Assert items saved with points mapped from settings
        $this->assertDatabaseHas('donation_items', [
            'item_name' => 'Baju Bekas',
            'size_category' => 'kecil',
            'capacity_points' => 2, // custom set in setUp
        ]);
        $this->assertDatabaseHas('donation_items', [
            'item_name' => 'Meja Tulis',
            'size_category' => 'sedang',
            'capacity_points' => 4, // custom set in setUp
        ]);

        // Assert photo metadata saved and files exist in disk
        $photoPath1 = $response->json('data.photos.0.file_path');
        $photoPath2 = $response->json('data.photos.1.file_path');
        Storage::disk('public')->assertExists($photoPath1);
        Storage::disk('public')->assertExists($photoPath2);
    }

    /**
     * Test submitting a donation with expedition method successfully (no coordinates required).
     */
    public function test_submitting_expedition_donation_successfully()
    {
        Storage::fake('public');

        $response = $this->postJson('/api/v1/public/donations', [
            'donor_name' => 'Siti Aminah',
            'donor_phone' => '081234567890',
            'address_text' => 'Jl. Melati No. 10, Semarang',
            'source_information' => 'google_website',
            'donation_method' => 'ekspedisi',
            'expedition_name' => 'JNE',
            'tracking_number' => 'JNE123456789',
            'items' => [
                [
                    'item_name' => 'Sepatu Bekas',
                    'item_category' => 'pakaian',
                    'quantity' => 1,
                    'size_category' => 'kecil',
                ]
            ],
            'photos' => [
                UploadedFile::fake()->create('sepatu.jpg', 100, 'image/jpeg'),
            ]
        ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('donation_requests', [
            'donor_name' => 'Siti Aminah',
            'donation_method' => 'ekspedisi',
            'expedition_name' => 'JNE',
        ]);
    }

    /**
     * Test pickup method fails when coordinates are missing.
     */
    public function test_pickup_submission_fails_without_coordinates()
    {
        Storage::fake('public');

        $response = $this->postJson('/api/v1/public/donations', [
            'donor_name' => 'Siti Aminah',
            'donor_phone' => '081234567890',
            'address_text' => 'Jl. Melati No. 10, Semarang',
            'source_information' => 'google_website',
            'donation_method' => 'pickup',
            'pickup_date_preferred' => now()->addDays(2)->format('Y-m-d'),
            'time_window' => 'pagi',
            'items' => [
                [
                    'item_name' => 'Baju Bekas',
                    'item_category' => 'pakaian',
                    'quantity' => 1,
                    'size_category' => 'kecil',
                ]
            ],
            'photos' => [
                UploadedFile::fake()->create('baju.jpg', 100, 'image/jpeg'),
            ]
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['latitude', 'longitude']);
    }

    /**
     * Test submission fails when backup date is before preferred date.
     */
    public function test_pickup_submission_fails_with_invalid_backup_date()
    {
        Storage::fake('public');

        $response = $this->postJson('/api/v1/public/donations', [
            'donor_name' => 'Siti Aminah',
            'donor_phone' => '081234567890',
            'address_text' => 'Jl. Melati No. 10, Semarang',
            'latitude' => -6.9821,
            'longitude' => 110.4092,
            'source_information' => 'google_website',
            'donation_method' => 'pickup',
            'pickup_date_preferred' => now()->addDays(3)->format('Y-m-d'),
            'pickup_backup_date' => now()->addDays(2)->format('Y-m-d'), // before preferred!
            'time_window' => 'pagi',
            'items' => [
                [
                    'item_name' => 'Baju Bekas',
                    'item_category' => 'pakaian',
                    'quantity' => 1,
                    'size_category' => 'kecil',
                ]
            ],
            'photos' => [
                UploadedFile::fake()->create('baju.jpg', 100, 'image/jpeg'),
            ]
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['pickup_backup_date']);
    }

    /**
     * Test submission fails when items list is empty.
     */
    public function test_submission_fails_with_empty_items()
    {
        Storage::fake('public');

        $response = $this->postJson('/api/v1/public/donations', [
            'donor_name' => 'Siti Aminah',
            'donor_phone' => '081234567890',
            'address_text' => 'Jl. Melati No. 10, Semarang',
            'source_information' => 'google_website',
            'donation_method' => 'drop_off',
            'items' => [], // empty array
            'photos' => [
                UploadedFile::fake()->create('baju.jpg', 100, 'image/jpeg'),
            ]
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['items']);
    }

    /**
     * Test submission fails when photos list is empty.
     */
    public function test_submission_fails_with_empty_photos()
    {
        $response = $this->postJson('/api/v1/public/donations', [
            'donor_name' => 'Siti Aminah',
            'donor_phone' => '081234567890',
            'address_text' => 'Jl. Melati No. 10, Semarang',
            'source_information' => 'google_website',
            'donation_method' => 'drop_off',
            'items' => [
                [
                    'item_name' => 'Baju Bekas',
                    'item_category' => 'pakaian',
                    'quantity' => 1,
                    'size_category' => 'kecil',
                ]
            ],
            'photos' => [] // empty photos array
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['photos']);
    }
}
