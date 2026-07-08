<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PickupRoute extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'route_date' => 'date',
        'depot_latitude' => 'float',
        'depot_longitude' => 'float',
        'total_stops' => 'integer',
        'total_capacity_points' => 'integer',
        'used_capacity_points' => 'integer',
    ];

    /**
     * Boot the model.
     */
    protected static function boot()
    {
        parent::boot();
        
        static::creating(function ($model) {
            if (empty($model->route_code)) {
                $dateStr = now()->format('Ymd');
                $prefix = "RTE-{$dateStr}-";
                
                $lastRoute = static::whereDate('created_at', now()->toDateString())
                    ->orderBy('id', 'desc')
                    ->first();
                
                $seq = 1;
                if ($lastRoute && preg_match('/-(\d{2})$/', $lastRoute->route_code, $matches)) {
                    $seq = ((int) $matches[1]) + 1;
                }
                
                $model->route_code = $prefix . str_pad($seq, 2, '0', STR_PAD_LEFT);
            }
        });
    }

    /**
     * Get the stops associated with this route.
     */
    public function stops(): HasMany
    {
        return $this->hasMany(PickupRouteStop::class, 'pickup_route_id')->orderBy('stop_order', 'asc');
    }

    /**
     * Get the vehicle assigned to this route.
     */
    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class, 'vehicle_id');
    }

    /**
     * Get the driver assigned to this route.
     */
    public function driver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'driver_user_id');
    }

    /**
     * Get the user who created this route.
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by_user_id');
    }
}
