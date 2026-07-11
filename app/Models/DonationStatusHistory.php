<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DonationStatusHistory extends Model
{
    protected $fillable = [
        'donation_request_id',
        'from_status',
        'to_status',
        'changed_by_user_id',
        'notes',
    ];

    /**
     * Get the donation request associated with this history log.
     */
    public function donationRequest(): BelongsTo
    {
        return $this->belongsTo(DonationRequest::class);
    }

    /**
     * Get the user who made the status change.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by_user_id');
    }
}
