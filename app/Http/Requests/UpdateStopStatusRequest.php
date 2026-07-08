<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateStopStatusRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        // Ownership check is handled in Controller, but user must be authenticated.
        return $this->user() && $this->user()->role === 'driver';
    }

    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        return [
            'stop_status' => 'required|string|in:dalam_perjalanan,selesai,gagal',
            'failure_reason' => [
                $this->input('stop_status') === 'gagal' ? 'required' : 'nullable',
                'string',
                'max:1000'
            ]
        ];
    }
}
