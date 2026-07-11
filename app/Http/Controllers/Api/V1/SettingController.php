<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateSettingsRequest;
use App\Http\Resources\SettingResource;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    /**
     * Get system settings.
     */
    public function get(Request $request): JsonResponse
    {
        $settings = Setting::all()->pluck('setting_value', 'setting_key')->toArray();

        return response()->json([
            'success' => true,
            'message' => 'Settings sistem.',
            'data' => new SettingResource($settings),
        ], 200);
    }

    /**
     * Update system settings.
     */
    public function update(UpdateSettingsRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $userId = $request->user()->id;

        if ($request->hasFile('app_logo')) {
            $path = $request->file('app_logo')->store('settings', 'public');
            Setting::updateOrCreate(
                ['setting_key' => 'app_logo'],
                [
                    'setting_value' => '/storage/' . $path,
                    'updated_by_user_id' => $userId,
                ]
            );
        }

        unset($validated['app_logo']);

        foreach ($validated as $key => $value) {
            Setting::updateOrCreate(
                ['setting_key' => $key],
                [
                    'setting_value' => $value !== null ? (string) $value : null,
                    'updated_by_user_id' => $userId,
                ]
            );
        }

        return response()->json([
            'success' => true,
            'message' => 'Settings berhasil diperbarui.'
        ], 200);
    }

    /**
     * Get public settings (size descriptions).
     */
    public function getPublicSettings(Request $request): JsonResponse
    {
        $keys = [
            'item_desc_kecil',
            'item_desc_sedang',
            'item_desc_besar',
            'item_desc_sangat_besar',
            'app_name',
            'app_logo',
            'depot_address',
            'depot_phone',
            'item_categories',
            'pickup_time_slots',
        ];

        $settings = Setting::whereIn('setting_key', $keys)
            ->pluck('setting_value', 'setting_key')
            ->toArray();

        return response()->json([
            'success' => true,
            'data' => [
                'item_desc_kecil' => $settings['item_desc_kecil'] ?? 'Buku, mainan anak, pakaian satuan',
                'item_desc_sedang' => $settings['item_desc_sedang'] ?? 'Paperbag baju besar, tas ransel, rice cooker',
                'item_desc_besar' => $settings['item_desc_besar'] ?? '1 Kardus pakaian/buku/mainan, kipas berdiri',
                'item_desc_sangat_besar' => $settings['item_desc_sangat_besar'] ?? 'Meja belajar, kursi, lemari kecil, kasur lipat',
                'app_name' => $settings['app_name'] ?? 'Donasi Barang',
                'app_logo' => $settings['app_logo'] ?? '',
                'depot_address' => $settings['depot_address'] ?? 'Donasi Barang Center, Jl. Raya Pemuda No. 102, Jakarta Timur',
                'depot_phone' => $settings['depot_phone'] ?? '0812-3456-7890',
                'item_categories' => $settings['item_categories'] ?? 'pakaian, elektronik, furnitur, buku, peralatan_rt, lainnya',
                'pickup_time_slots' => $settings['pickup_time_slots'] ?? '[{"code":"pagi","label":"Pagi","time":"08:00 - 12:00"},{"code":"siang","label":"Siang","time":"12:00 - 15:00"},{"code":"sore","label":"Sore","time":"15:00 - 17:00"}]',
            ]
        ], 200);
    }
}
