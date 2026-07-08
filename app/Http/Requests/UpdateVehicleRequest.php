<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateVehicleRequest extends FormRequest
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
        $vehicleId = $this->route('vehicle');

        return [
            'plate_number' => 'required|string|max:20|unique:vehicles,plate_number,' . $vehicleId . ',id,deleted_at,NULL',
            'vehicle_name' => 'required|string|max:100',
            'vehicle_type' => 'required|string|max:50',
            'capacity_points' => 'required|integer|min:1',
            'status' => 'required|string|in:aktif,nonaktif',
            'notes' => 'nullable|string',
        ];
    }
}
