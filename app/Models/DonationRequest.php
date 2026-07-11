<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class DonationRequest extends Model
{
    use SoftDeletes;

    protected $guarded = ['id'];

    protected $casts = [
        'latitude' => 'float',
        'longitude' => 'float',
        'delivery_eta' => 'datetime',
        'dropoff_eta' => 'datetime',
        'verified_at' => 'datetime',
        'pickup_date_preferred' => 'date',
        'pickup_backup_date' => 'date',
        'dropoff_date' => 'date',
    ];

    public ?string $statusChangeNote = null;

    /**
     * Boot the model.
     */
    protected static function boot()
    {
        parent::boot();
        
        static::creating(function ($model) {
            if (empty($model->request_code)) {
                $dateStr = now()->format('Ymd');
                $prefix = "DRN-{$dateStr}-";
                
                // Get the count of requests created today to generate sequential ID
                $lastRequest = static::whereDate('created_at', now()->toDateString())
                    ->orderBy('id', 'desc')
                    ->first();
                
                $seq = 1;
                if ($lastRequest && preg_match('/-(\d{4})$/', $lastRequest->request_code, $matches)) {
                    $seq = ((int) $matches[1]) + 1;
                }
                
                $model->request_code = $prefix . str_pad($seq, 4, '0', STR_PAD_LEFT);
            }
        });

        static::created(function ($model) {
            $model->histories()->create([
                'from_status' => null,
                'to_status' => $model->status,
                'changed_by_user_id' => auth()->id(),
                'notes' => $model->statusChangeNote ?? 'Permintaan donasi dibuat.',
            ]);
        });

        static::updating(function ($model) {
            if ($model->isDirty('status')) {
                $from = $model->getOriginal('status');
                $to = $model->status;
                
                $notes = $model->statusChangeNote;
                if (empty($notes)) {
                    if ($to === 'dibatalkan') {
                        $notes = $model->cancelled_reason ?? 'Dibatalkan.';
                    } elseif ($to === 'gagal') {
                        $notes = $model->failed_reason ?? 'Gagal.';
                    } elseif ($to === 'terverifikasi') {
                        $notes = 'Diverifikasi oleh admin.';
                    } elseif ($to === 'selesai') {
                        $notes = 'Selesai.';
                    } else {
                        $notes = "Status berubah ke '{$to}'.";
                    }
                }
                
                $model->histories()->create([
                    'from_status' => $from,
                    'to_status' => $to,
                    'changed_by_user_id' => auth()->id(),
                    'notes' => $notes,
                ]);
            }
        });
    }

    /**
     * Get the items for the donation request.
     */
    public function items(): HasMany
    {
        return $this->hasMany(DonationItem::class);
    }

    /**
     * Get the photos for the donation request.
     */
    public function photos(): HasMany
    {
        return $this->hasMany(DonationPhoto::class);
    }

    /**
     * Get the user who verified this request.
     */
    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by_user_id');
    }

    /**
     * Get the status histories for the donation request.
     */
    public function histories(): HasMany
    {
        return $this->hasMany(DonationStatusHistory::class);
    }
}
