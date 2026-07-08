<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NotificationLog extends Model
{
    protected $table = 'notification_logs';

    protected $guarded = ['id'];

    protected $casts = [
        'payload_json' => 'array',
        'response_json' => 'array',
        'sent_at' => 'datetime',
    ];

    /**
     * Get the donation request associated with this log.
     */
    public function donationRequest(): BelongsTo
    {
        return $this->belongsTo(DonationRequest::class, 'donation_request_id');
    }

    /**
     * Get the pickup route associated with this log.
     */
    public function pickupRoute(): BelongsTo
    {
        return $this->belongsTo(PickupRoute::class, 'pickup_route_id');
    }

    /**
     * Get the user who sent/triggered this notification.
     */
    public function sender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sent_by_user_id');
    }
}
