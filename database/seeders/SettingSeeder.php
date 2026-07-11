<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class SettingSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $settings = [
            [
                'setting_key' => 'depot_latitude',
                'setting_value' => '-6.9900000',
                'setting_group' => 'depot',
                'description' => 'Depot latitude coordinate',
            ],
            [
                'setting_key' => 'depot_longitude',
                'setting_value' => '110.4200000',
                'setting_group' => 'depot',
                'description' => 'Depot longitude coordinate',
            ],
            [
                'setting_key' => 'depot_address',
                'setting_value' => 'Semarang, Indonesia',
                'setting_group' => 'depot',
                'description' => 'Depot address description',
            ],
            [
                'setting_key' => 'depot_phone',
                'setting_value' => '0812-3456-7890',
                'setting_group' => 'depot',
                'description' => 'Depot contact phone number',
            ],
            [
                'setting_key' => 'openwa_base_url',
                'setting_value' => 'http://localhost:8001',
                'setting_group' => 'openwa',
                'description' => 'OpenWA WhatsApp gateway service base URL',
            ],
            [
                'setting_key' => 'openwa_api_key',
                'setting_value' => 'dummy_api_key',
                'setting_group' => 'openwa',
                'description' => 'OpenWA API authentication key',
            ],
            [
                'setting_key' => 'item_point_kecil',
                'setting_value' => '1',
                'setting_group' => 'capacity_points',
                'description' => 'Capacity points for small items',
            ],
            [
                'setting_key' => 'item_point_sedang',
                'setting_value' => '3',
                'setting_group' => 'capacity_points',
                'description' => 'Capacity points for medium items',
            ],
            [
                'setting_key' => 'item_point_besar',
                'setting_value' => '6',
                'setting_group' => 'capacity_points',
                'description' => 'Capacity points for large items',
            ],
            [
                'setting_key' => 'item_point_sangat_besar',
                'setting_value' => '10',
                'setting_group' => 'capacity_points',
                'description' => 'Capacity points for very large items',
            ],
            [
                'setting_key' => 'item_desc_kecil',
                'setting_value' => 'Buku, mainan anak, pakaian satuan',
                'setting_group' => 'capacity_descriptions',
                'description' => 'Description/analogy for small items',
            ],
            [
                'setting_key' => 'item_desc_sedang',
                'setting_value' => 'Paperbag baju besar, tas ransel, rice cooker',
                'setting_group' => 'capacity_descriptions',
                'description' => 'Description/analogy for medium items',
            ],
            [
                'setting_key' => 'item_desc_besar',
                'setting_value' => '1 Kardus pakaian/buku/mainan, kipas berdiri',
                'setting_group' => 'capacity_descriptions',
                'description' => 'Description/analogy for large items',
            ],
            [
                'setting_key' => 'item_desc_sangat_besar',
                'setting_value' => 'Meja belajar, kursi, lemari kecil, kasur lipat',
                'setting_group' => 'capacity_descriptions',
                'description' => 'Description/analogy for very large items',
            ],
            [
                'setting_key' => 'app_name',
                'setting_value' => 'Donasi Barang',
                'setting_group' => 'general',
                'description' => 'Name of the application',
            ],
            [
                'setting_key' => 'app_logo',
                'setting_value' => null,
                'setting_group' => 'general',
                'description' => 'Logo path of the application',
            ],
            [
                'setting_key' => 'item_categories',
                'setting_value' => 'pakaian, elektronik, furnitur, buku, peralatan_rt, lainnya',
                'setting_group' => 'general',
                'description' => 'List of available item categories (comma-separated)',
            ],
            [
                'setting_key' => 'pickup_time_slots',
                'setting_value' => '[{"code":"pagi","label":"Pagi","time":"08:00 - 12:00"},{"code":"siang","label":"Siang","time":"12:00 - 15:00"},{"code":"sore","label":"Sore","time":"15:00 - 17:00"}]',
                'setting_group' => 'general',
                'description' => 'List of pickup time window slots (JSON string array)',
            ],
        ];

        foreach ($settings as $setting) {
            Setting::updateOrCreate(
                ['setting_key' => $setting['setting_key']],
                $setting
            );
        }
    }
}
