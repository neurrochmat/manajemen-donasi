<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DonationItemResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'item_name' => $this->item_name,
            'item_category' => $this->item_category,
            'quantity' => $this->quantity,
            'size_category' => $this->size_category,
            'capacity_points' => $this->capacity_points,
            'description' => $this->description,
        ];
    }
}
