<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateSettingsRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request (only admin).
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
        return [
            'depot_latitude' => 'sometimes|nullable|numeric|between:-90,90',
            'depot_longitude' => 'sometimes|nullable|numeric|between:-180,180',
            'depot_address' => 'sometimes|nullable|string|max:500',
            'depot_phone' => 'sometimes|required|string|max:50',
            'openwa_base_url' => 'sometimes|nullable|string|max:255',
            'openwa_api_key' => 'sometimes|nullable|string|max:255',
            'item_point_kecil' => 'sometimes|required|integer|min:1',
            'item_point_sedang' => 'sometimes|required|integer|min:1',
            'item_point_besar' => 'sometimes|required|integer|min:1',
            'item_point_sangat_besar' => 'sometimes|required|integer|min:1',
            'item_desc_kecil' => 'sometimes|required|string|max:500',
            'item_desc_sedang' => 'sometimes|required|string|max:500',
            'item_desc_besar' => 'sometimes|required|string|max:500',
            'item_desc_sangat_besar' => 'sometimes|required|string|max:500',
            'app_name' => 'sometimes|required|string|max:100',
            'app_logo' => 'sometimes|nullable|image|mimes:jpeg,png,jpg,gif,svg|max:2048',
            'item_categories' => 'sometimes|required|string|max:1000',
            'pickup_time_slots' => 'sometimes|required|string|max:2000',
        ];
    }
}
