<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateSettingsRequest;
use App\Http\Resources\SettingResource;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    /**
     * Get system settings.
     */
    public function get(Request $request): JsonResponse
    {
        $settings = Setting::all()->pluck('setting_value', 'setting_key')->toArray();

        return response()->json([
            'success' => true,
            'message' => 'Settings sistem.',
            'data' => new SettingResource($settings),
        ], 200);
    }

    /**
     * Update system settings.
     */
    public function update(UpdateSettingsRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $userId = $request->user()->id;

        foreach ($validated as $key => $value) {
            Setting::updateOrCreate(
                ['setting_key' => $key],
                [
                    'setting_value' => $value !== null ? (string) $value : null,
                    'updated_by_user_id' => $userId,
                ]
            );
        }

        return response()->json([
            'success' => true,
            'message' => 'Settings berhasil diperbarui.'
        ], 200);
    }
}
