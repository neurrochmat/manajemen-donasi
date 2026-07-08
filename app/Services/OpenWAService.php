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
        $url = "{$this->baseUrl}/api/v1/send-message";

        $response = Http::withHeaders([
            'Authorization' => "Bearer {$this->apiKey}",
            'Accept' => 'application/json',
            'Content-Type' => 'application/json',
        ])
        ->timeout(10)
        ->post($url, [
            'phone' => $phone,
            'message' => $message,
        ]);

        return [
            'status_code' => $response->status(),
            'body' => $response->json() ?? $response->body(),
            'successful' => $response->successful(),
        ];
    }
}
