<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateAdminDonationRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() && $this->user()->isAdmin();
    }

    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        $rules = [
            'donor_name' => 'required|string|max:150',
            'donor_phone' => 'required|string|max:20',
            'donor_email' => 'nullable|email|max:150',
            'address_text' => 'required|string',
            'source_information' => 'required|string|in:instagram,google_website,facebook,tiktok,spanduk,rekomendasi,lainnya',
            'donation_method' => 'required|string|in:pickup,drop_off,ojek_online,ekspedisi',
            'notes' => 'nullable|string',
            
            // Validate items array
            'items' => 'required|array|min:1',
            'items.*.item_name' => 'required|string|max:150',
            'items.*.item_category' => 'required|string|max:50',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.size_category' => 'required|string|in:kecil,sedang,besar,sangat_besar',
            'items.*.description' => 'nullable|string',

            // Validate photos
            'photos' => 'nullable|array',
            'photos.*' => 'required|image|mimes:jpeg,png,jpg|max:5120',

            // Photo deletion
            'delete_photo_ids' => 'nullable|array',
            'delete_photo_ids.*' => 'integer|exists:donation_photos,id',
        ];

        $method = $this->input('donation_method');

        if ($method === 'pickup') {
            $rules['latitude'] = 'required|numeric|between:-90,90';
            $rules['longitude'] = 'required|numeric|between:-180,180';
            $rules['pickup_date_preferred'] = 'required|date';
            
            $slotsJson = \App\Models\Setting::getValue('pickup_time_slots');
            $allowedCodes = ['pagi', 'siang', 'sore'];
            if ($slotsJson) {
                $slots = json_decode($slotsJson, true);
                if (is_array($slots)) {
                    $allowedCodes = array_column($slots, 'code');
                }
            }
            $rules['time_window'] = 'required|string|in:' . implode(',', $allowedCodes);
            
            $rules['pickup_backup_date'] = 'nullable|date';
            $rules['floor_position'] = 'nullable|string|max:100';
        } elseif ($method === 'ekspedisi') {
            $rules['expedition_name'] = 'nullable|string|max:100';
            $rules['tracking_number'] = 'nullable|string|max:100';
        } elseif ($method === 'ojek_online') {
            $rules['delivery_sender_name'] = 'nullable|string|max:150';
            $rules['delivery_eta'] = 'nullable|date';
        } elseif ($method === 'drop_off') {
            $rules['dropoff_date'] = 'nullable|date';
            $rules['dropoff_eta'] = 'nullable|date';
        }

        return $rules;
    }
}
