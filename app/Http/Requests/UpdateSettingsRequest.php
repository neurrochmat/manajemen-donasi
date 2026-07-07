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
            'depot_latitude' => 'nullable|numeric|between:-90,90',
            'depot_longitude' => 'nullable|numeric|between:-180,180',
            'depot_address' => 'nullable|string|max:500',
            'openwa_base_url' => 'nullable|url|max:255',
            'openwa_api_key' => 'nullable|string|max:255',
            'item_point_kecil' => 'nullable|integer|min:1',
            'item_point_sedang' => 'nullable|integer|min:1',
            'item_point_besar' => 'nullable|integer|min:1',
            'item_point_sangat_besar' => 'nullable|integer|min:1',
        ];
    }
}
