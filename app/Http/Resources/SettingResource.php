<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SettingResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     */
    public function toArray(Request $request): array
    {
        // Expects $this->resource to be a Collection or array of key-value settings
        $settings = $this->resource;

        return [
            'depot_latitude' => isset($settings['depot_latitude']) ? (float) $settings['depot_latitude'] : null,
            'depot_longitude' => isset($settings['depot_longitude']) ? (float) $settings['depot_longitude'] : null,
            'depot_address' => $settings['depot_address'] ?? null,
            'depot_phone' => $settings['depot_phone'] ?? '0812-3456-7890',
            'openwa_base_url' => $settings['openwa_base_url'] ?? null,
            'item_point_kecil' => isset($settings['item_point_kecil']) ? (int) $settings['item_point_kecil'] : 1,
            'item_point_sedang' => isset($settings['item_point_sedang']) ? (int) $settings['item_point_sedang'] : 3,
            'item_point_besar' => isset($settings['item_point_besar']) ? (int) $settings['item_point_besar'] : 6,
            'item_point_sangat_besar' => isset($settings['item_point_sangat_besar']) ? (int) $settings['item_point_sangat_besar'] : 10,
            'item_desc_kecil' => $settings['item_desc_kecil'] ?? null,
            'item_desc_sedang' => $settings['item_desc_sedang'] ?? null,
            'item_desc_besar' => $settings['item_desc_besar'] ?? null,
            'item_desc_sangat_besar' => $settings['item_desc_sangat_besar'] ?? null,
            'app_name' => $settings['app_name'] ?? 'Donasi Barang',
            'app_logo' => $settings['app_logo'] ?? null,
            'item_categories' => $settings['item_categories'] ?? 'pakaian, elektronik, furnitur, buku, peralatan_rt, lainnya',
            'pickup_time_slots' => $settings['pickup_time_slots'] ?? '[{"code":"pagi","label":"Pagi","time":"08:00 - 12:00"},{"code":"siang","label":"Siang","time":"12:00 - 15:00"},{"code":"sore","label":"Sore","time":"15:00 - 17:00"}]',
        ];
    }
}
