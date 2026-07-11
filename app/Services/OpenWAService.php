<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

class OpenWAService
{
    protected string $baseUrl;
    protected string $apiKey;

    public function __construct(string $baseUrl, string $apiKey)
    {
        $this->baseUrl = rtrim($baseUrl, '/');
        $this->apiKey = $apiKey;
    }

    /**
     * Send HTTP POST request to OpenWA WhatsApp gateway.
     */
    public function sendMessage(string $phone, string $message): array
    {
        // 1. Get active session ID dynamically
        $sessionResponse = Http::withHeaders([
            'X-API-Key' => $this->apiKey,
            'Accept' => 'application/json',
        ])
        ->timeout(5)
        ->get("{$this->baseUrl}/api/sessions");

        if (!$sessionResponse->successful()) {
            return [
                'status_code' => $sessionResponse->status(),
                'body' => $sessionResponse->json() ?? $sessionResponse->body(),
                'successful' => false,
            ];
        }

        $sessions = $sessionResponse->json();
        $activeSession = null;

        // Find the first session that has status 'ready'
        foreach ($sessions as $session) {
            if (isset($session['status']) && $session['status'] === 'ready') {
                $activeSession = $session;
                break;
            }
        }

        if (!$activeSession) {
            return [
                'status_code' => 400,
                'body' => ['message' => 'No active/ready WhatsApp sessions found.'],
                'successful' => false,
            ];
        }

        $sessionId = $activeSession['id'];

        // 2. Format Phone/Chat ID
        $chatId = str_ends_with($phone, '@c.us') ? $phone : "{$phone}@c.us";

        // 3. Send Text Message
        $url = "{$this->baseUrl}/api/sessions/{$sessionId}/messages/send-text";

        $response = Http::withHeaders([
            'X-API-Key' => $this->apiKey,
            'Accept' => 'application/json',
            'Content-Type' => 'application/json',
        ])
        ->timeout(10)
        ->post($url, [
            'chatId' => $chatId,
            'text' => $message,
        ]);

        return [
            'status_code' => $response->status(),
            'body' => $response->json() ?? $response->body(),
            'successful' => $response->successful(),
        ];
    }
}

