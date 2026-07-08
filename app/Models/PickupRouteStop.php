<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PickupRouteStop extends Model
{
    protected $table = 'pickup_route_stops';

    protected $guarded = ['id'];

    protected $casts = [
        'stop_order' => 'integer',
        'contact_visible_to_driver' => 'boolean',
        'planned_arrival_time' => 'datetime',
        'actual_arrival_time' => 'datetime',
        'actual_completed_time' => 'datetime',
        'contact_revealed_at' => 'datetime',
    ];

    /**
     * Get the route that this stop belongs to.
     */
    public function route(): BelongsTo
    {
        return $this->belongsTo(PickupRoute::class, 'pickup_route_id');
    }

    /**
     * Get the donation request associated with this stop.
     */
    public function request(): BelongsTo
    {
        return $this->belongsTo(DonationRequest::class, 'donation_request_id');
    }
}
