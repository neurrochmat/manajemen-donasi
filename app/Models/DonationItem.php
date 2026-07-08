<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DonationItem extends Model
{
    protected $guarded = ['id'];

    /**
     * Get the donation request that owns this item.
     */
    public function request(): BelongsTo
    {
        return $this->belongsTo(DonationRequest::class, 'donation_request_id');
    }
}
