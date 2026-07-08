<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;

class GenerateRouteRequest extends FormRequest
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
        return [
            'route_date' => 'required|date',
            'vehicle_id' => 'required|exists:vehicles,id,deleted_at,NULL,status,aktif',
            'driver_user_id' => [
                'nullable',
                'integer',
                function ($attribute, $value, $fail) {
                    $user = User::find($value);
                    if (!$user) {
                        $fail('Driver yang dipilih tidak ditemukan.');
                        return;
                    }
                    if ($user->role !== 'driver') {
                        $fail('User yang dipilih bukan merupakan driver.');
                        return;
                    }
                    if (!$user->is_active) {
                        $fail('Driver yang dipilih sedang nonaktif.');
                    }
                }
            ],
            'request_ids' => 'nullable|array',
            'request_ids.*' => 'integer|exists:donation_requests,id,deleted_at,NULL',
            'use_backup_date' => 'nullable|boolean',
        ];
    }
}
