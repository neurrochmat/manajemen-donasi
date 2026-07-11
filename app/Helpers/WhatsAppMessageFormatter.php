<?php

namespace App\Helpers;

class WhatsAppMessageFormatter
{
    /**
     * Normalize phone number to international format (628...)
     */
    public static function normalizePhone(string $phone): string
    {
        // Strip non-numeric characters
        $clean = preg_replace('/[^0-9]/', '', $phone);

        // Convert local prefix 0 to 62
        if (str_starts_with($clean, '0')) {
            $clean = '62' . substr($clean, 1);
        }

        return $clean;
    }

    /**
     * Format submission received message
     */
    public static function formReceived(string $name, string $code): string
    {
        return "Halo {$name}, donasi barang Anda dengan kode {$code} telah kami terima. Tim kami akan memverifikasi permohonan Anda. Terima kasih!";
    }

    /**
     * Format pickup scheduled message
     */
    public static function pickupScheduled(string $name, string $code, string $date, string $vehicle, string $driver): string
    {
        return "Halo {$name}, penjemputan donasi {$code} Anda telah dijadwalkan pada tanggal {$date} menggunakan kendaraan {$vehicle} dengan Driver {$driver}. Mohon mempersiapkan barang donasi Anda. Terima kasih!";
    }

    /**
     * Format pickup failed message (for admin)
     */
    public static function pickupFailed(string $code, string $name, string $driver, string $reason): string
    {
        return "Halo Admin, penjemputan donasi {$code} dari donatur {$name} gagal diselesaikan oleh Driver {$driver}. Alasan: {$reason}";
    }

    /**
     * Format pickup in transit message (for donor)
     */
    public static function pickupInTransit(string $name, string $code, string $driver, string $vehicle, string $plateNumber): string
    {
        return "Halo {$name}, driver kami ({$driver}) sedang dalam perjalanan menuju lokasi Anda menggunakan kendaraan {$vehicle} ({$plateNumber}). Mohon bersiap-siap. Jika ada yang ditanyakan silakan tanyakan ke nomor ini, nanti admin kami yang akan membalasnya. Terima kasih!";
    }

    /**
     * Format pickup completed message (for donor)
     */
    public static function pickupCompleted(string $name, string $code): string
    {
        return "Halo {$name}, penjemputan donasi {$code} Anda telah selesai dilakukan oleh driver kami. Terima kasih banyak atas kedermawanan Anda mendonasikan barang tersebut!";
    }
}
