<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DonationPhoto extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'uploaded_at' => 'datetime',
    ];

    /**
     * Get the donation request that owns this photo.
     */
    public function request(): BelongsTo
    {
        return $this->belongsTo(DonationRequest::class, 'donation_request_id');
    }
}
