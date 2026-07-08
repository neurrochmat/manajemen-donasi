<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\PublicDonationController;
use App\Http\Controllers\Api\V1\SettingController;
use App\Http\Controllers\Api\V1\AdminDonationController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Public routes
    Route::post('/public/donations', [PublicDonationController::class, 'submit']);

    // Auth routes
    Route::post('/auth/login', [AuthController::class, 'login']);

    Route::middleware(['auth:sanctum', 'active_user'])->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);

        // Admin routes
        Route::middleware('can:admin-only')->group(function () {
            // Settings
            Route::get('/admin/settings', [SettingController::class, 'get']);
            Route::patch('/admin/settings', [SettingController::class, 'update']);

            // Donation requests management
            Route::get('/admin/donation-requests', [AdminDonationController::class, 'index']);
            Route::get('/admin/donation-requests/{id}', [AdminDonationController::class, 'show']);
            Route::post('/admin/donation-requests/{id}/verify', [AdminDonationController::class, 'verify']);
            Route::patch('/admin/donation-requests/{id}/status', [AdminDonationController::class, 'updateStatus']);
        });
    });
});
