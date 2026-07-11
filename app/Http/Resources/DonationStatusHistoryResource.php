<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DonationStatusHistoryResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'donation_request_id' => $this->donation_request_id,
            'from_status' => $this->from_status,
            'to_status' => $this->to_status,
            'notes' => $this->notes,
            'changed_by_user_id' => $this->changed_by_user_id,
            'changed_by_user_name' => $this->user ? $this->user->name : 'Sistem',
            'changed_by_user_role' => $this->user ? $this->user->role : 'sistem',
            'created_at' => $this->created_at ? $this->created_at->toISOString() : null,
        ];
    }
}
