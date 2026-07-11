<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DonationRequestResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'request_code' => $this->request_code,
            'donor_name' => $this->donor_name,
            'donor_phone' => $this->donor_phone,
            'donor_email' => $this->donor_email,
            'address_text' => $this->address_text,
            'latitude' => $this->latitude !== null ? (float) $this->latitude : null,
            'longitude' => $this->longitude !== null ? (float) $this->longitude : null,
            'source_information' => $this->source_information,
            'donation_method' => $this->donation_method,
            'status' => $this->status,
            'notes' => $this->notes,
            
            // Pickup details
            'pickup_date_preferred' => $this->pickup_date_preferred ? $this->pickup_date_preferred->format('Y-m-d') : null,
            'pickup_backup_date' => $this->pickup_backup_date ? $this->pickup_backup_date->format('Y-m-d') : null,
            'time_window' => $this->time_window,
            'floor_position' => $this->floor_position,

            // Expedition details
            'expedition_name' => $this->expedition_name,
            'tracking_number' => $this->tracking_number,

            // Ojol details
            'delivery_sender_name' => $this->delivery_sender_name,
            'delivery_eta' => $this->delivery_eta ? $this->delivery_eta->toISOString() : null,

            // Dropoff details
            'dropoff_date' => $this->dropoff_date ? $this->dropoff_date->format('Y-m-d') : null,
            'dropoff_eta' => $this->dropoff_eta ? $this->dropoff_eta->toISOString() : null,

            // Verification info
            'verified_at' => $this->verified_at ? $this->verified_at->toISOString() : null,

            // Nested relationships
            'items' => DonationItemResource::collection($this->whenLoaded('items')),
            'photos' => $this->whenLoaded('photos', function() {
                return $this->photos->map(fn($photo) => [
                    'id' => $photo->id,
                    'file_path' => $photo->file_path,
                    'file_name' => $photo->file_name,
                    'file_type' => $photo->file_type,
                    'photo_category' => $photo->photo_category,
                    'uploaded_at' => $photo->uploaded_at ? $photo->uploaded_at->toISOString() : null,
                ]);
            }),
            'status_histories' => DonationStatusHistoryResource::collection($this->whenLoaded('histories')),

            'created_at' => $this->created_at ? $this->created_at->toISOString() : null,
        ];
    }
}
