<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\PublicDonationController;
use App\Http\Controllers\Api\V1\SettingController;
use App\Http\Controllers\Api\V1\AdminDonationController;
use App\Http\Controllers\Api\V1\VehicleController;
use App\Http\Controllers\Api\V1\AdminDriverController;
use App\Http\Controllers\Api\V1\AdminRouteController;
use App\Http\Controllers\Api\V1\DriverTaskController;
use App\Http\Controllers\Api\V1\AdminReportController;
use App\Http\Controllers\Api\V1\AdminDashboardController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Public routes
    Route::post('/public/donations', [PublicDonationController::class, 'submit']);
    Route::get('/public/settings', [SettingController::class, 'getPublicSettings']);

    // Auth routes
    Route::post('/auth/login', [AuthController::class, 'login']);

    Route::middleware(['auth:sanctum', 'active_user'])->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);

        // Driver routes
        Route::get('/driver/pickup-routes/active', [DriverTaskController::class, 'index']);
        Route::get('/driver/pickup-routes/{id}', [DriverTaskController::class, 'show']);
        Route::post('/driver/pickup-route-stops/{id}/reveal-contact', [DriverTaskController::class, 'revealContact']);
        Route::patch('/driver/pickup-route-stops/{id}/status', [DriverTaskController::class, 'updateStopStatus']);

        // Admin routes
        Route::middleware('can:admin-only')->group(function () {
            // Dashboard Summary
            Route::get('/admin/dashboard/summary', [AdminDashboardController::class, 'summary']);

            // Settings
            Route::get('/admin/settings', [SettingController::class, 'get']);
            Route::match(['post', 'patch'], '/admin/settings', [SettingController::class, 'update']);

            // Donation requests management
            Route::get('/admin/donation-requests', [AdminDonationController::class, 'index']);
            Route::post('/admin/donation-requests', [AdminDonationController::class, 'store']);
            Route::get('/admin/donation-requests/{id}', [AdminDonationController::class, 'show']);
            Route::post('/admin/donation-requests/{id}', [AdminDonationController::class, 'update']);
            Route::post('/admin/donation-requests/{id}/verify', [AdminDonationController::class, 'verify']);
            Route::patch('/admin/donation-requests/{id}/status', [AdminDonationController::class, 'updateStatus']);

            // Vehicles CRUD
            Route::apiResource('/admin/vehicles', VehicleController::class);

            // Drivers Management
            Route::get('/admin/drivers', [AdminDriverController::class, 'index']);
            Route::post('/admin/drivers', [AdminDriverController::class, 'store']);
            Route::patch('/admin/drivers/{id}/active', [AdminDriverController::class, 'updateActive']);

            // Pickup Routing Management
            Route::get('/admin/pickup-routes', [AdminRouteController::class, 'index']);
            Route::get('/admin/pickup-routes/{id}', [AdminRouteController::class, 'show']);
            Route::post('/admin/pickup-routes/generate', [AdminRouteController::class, 'generate']);
            Route::patch('/admin/pickup-routes/{id}/assign', [AdminRouteController::class, 'assign']);

            // Reports Management
            Route::get('/admin/reports/summary', [AdminReportController::class, 'summary']);
            Route::get('/admin/reports/export/excel', [AdminReportController::class, 'exportExcel']);
            Route::get('/admin/reports/export/pdf', [AdminReportController::class, 'exportPdf']);
        });
    });
});
