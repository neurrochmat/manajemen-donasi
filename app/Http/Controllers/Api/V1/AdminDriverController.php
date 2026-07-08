<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreDriverRequest;
use App\Http\Requests\UpdateDriverActiveRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;

class AdminDriverController extends Controller
{
    /**
     * Display a listing of drivers.
     */
    public function index(): JsonResponse
    {
        $drivers = User::where('role', 'driver')
            ->orderBy('id', 'asc')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'List driver.',
            'data' => $drivers
        ], 200);
    }

    /**
     * Store a newly created driver.
     */
    public function store(StoreDriverRequest $request): JsonResponse
    {
        $driver = User::create([
            'name' => $request->input('name'),
            'email' => $request->input('email'),
            'phone' => $request->input('phone'),
            'password' => Hash::make($request->input('password')),
            'role' => 'driver',
            'is_active' => true,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Akun driver berhasil dibuat.',
            'data' => $driver
        ], 201);
    }

    /**
     * Update the driver active status.
     */
    public function updateActive(UpdateDriverActiveRequest $request, $id): JsonResponse
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'User tidak ditemukan.'
            ], 404);
        }

        // Only allow toggling is_active for users with driver role
        if ($user->role !== 'driver') {
            return response()->json([
                'success' => false,
                'message' => 'User bukan merupakan driver.',
                'errors' => [
                    'role' => ['Hanya akun dengan role driver yang dapat diubah statusnya di halaman ini.']
                ]
            ], 422);
        }

        $user->is_active = $request->input('is_active');
        $user->save();

        return response()->json([
            'success' => true,
            'message' => 'Status keaktifan driver berhasil diperbarui.',
            'data' => $user
        ], 200);
    }
}
