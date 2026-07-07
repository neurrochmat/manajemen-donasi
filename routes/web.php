<?php

use Illuminate\Support\Facades\Route;

// Fallback route that serves our React SPA view
Route::get('{any}', function () {
    return view('app');
})->where('any', '.*');
