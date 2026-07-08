<?php

namespace Database\Seeders;

use App\Models\DonationRequest;
use App\Models\DonationItem;
use App\Models\DonationPhoto;
use App\Models\User;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class DonationRequestSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $admin = User::where('role', 'admin')->first();
        $adminId = $admin ? $admin->id : null;

        $today = Carbon::parse('2026-07-08');
        $tomorrow = $today->copy()->addDay();
        $yesterday = $today->copy()->subDay();

        $requests = [
            // 1. Pickup: Waiting Verification
            [
                'request_code' => 'DRN-20260708-0001',
                'donor_name' => 'Budi Santoso',
                'donor_phone' => '081299990001',
                'donor_email' => 'budi.santoso@email.com',
                'address_text' => 'Jl. Tentara Pelajar No. 45, Semarang Selatan, Semarang',
                'latitude' => -6.998342,
                'longitude' => 110.425892,
                'source_information' => 'instagram',
                'donation_method' => 'pickup',
                'status' => 'menunggu_verifikasi',
                'notes' => 'Barang ditaruh di teras depan. Tolong hubungi sebelum jalan.',
                'pickup_date_preferred' => $tomorrow,
                'pickup_backup_date' => $tomorrow->copy()->addDay(),
                'time_window' => 'pagi',
                'floor_position' => 'Lantai 1',
                'items' => [
                    [
                        'item_name' => 'Pakaian Bekas Layak Pakai',
                        'item_category' => 'pakaian',
                        'quantity' => 3,
                        'size_category' => 'sedang',
                        'capacity_points' => 9, // 3 * 3
                        'description' => 'Baju kaos dan celana panjang dewasa',
                    ],
                    [
                        'item_name' => 'Buku Cerita Anak',
                        'item_category' => 'buku',
                        'quantity' => 10,
                        'size_category' => 'kecil',
                        'capacity_points' => 10, // 10 * 1
                        'description' => 'Buku dongeng dan ensiklopedia anak bergambar',
                    ]
                ],
                'photos' => [
                    ['file_path' => 'donations/images/pakaian_budi.jpg', 'file_name' => 'pakaian_budi.jpg', 'file_type' => 'image/jpeg', 'photo_category' => 'barang'],
                    ['file_path' => 'donations/images/buku_budi.jpg', 'file_name' => 'buku_budi.jpg', 'file_type' => 'image/jpeg', 'photo_category' => 'barang'],
                ]
            ],
            // 2. Pickup: Verified (Ready for routing)
            [
                'request_code' => 'DRN-20260708-0002',
                'donor_name' => 'Siti Aminah',
                'donor_phone' => '081299990002',
                'donor_email' => 'siti.aminah@email.com',
                'address_text' => 'Perumahan Graha Padma Blok A5 No. 12, Semarang Barat, Semarang',
                'latitude' => -6.985431,
                'longitude' => 110.384321,
                'source_information' => 'google_website',
                'donation_method' => 'pickup',
                'status' => 'terverifikasi',
                'notes' => 'Ada barang elektronik lama. Kondisi masih menyala.',
                'pickup_date_preferred' => $tomorrow,
                'pickup_backup_date' => null,
                'time_window' => 'siang',
                'floor_position' => 'Lantai 1',
                'verified_by_user_id' => $adminId,
                'verified_at' => $today->copy()->subHours(4),
                'items' => [
                    [
                        'item_name' => 'TV Tabung 21 Inch',
                        'item_category' => 'elektronik',
                        'quantity' => 1,
                        'size_category' => 'besar',
                        'capacity_points' => 6,
                        'description' => 'Merek Polytron, masih berfungsi dengan baik',
                    ],
                    [
                        'item_name' => 'Kulkas 1 Pintu',
                        'item_category' => 'elektronik',
                        'quantity' => 1,
                        'size_category' => 'sangat_besar',
                        'capacity_points' => 10,
                        'description' => 'Merek Sharp, dingin normal',
                    ]
                ],
                'photos' => [
                    ['file_path' => 'donations/images/tv_siti.jpg', 'file_name' => 'tv_siti.jpg', 'file_type' => 'image/jpeg', 'photo_category' => 'barang'],
                ]
            ],
            // 3. Pickup: Scheduled (In Route 1 Stop 1)
            [
                'request_code' => 'DRN-20260708-0003',
                'donor_name' => 'Agus Pratama',
                'donor_phone' => '081299990003',
                'donor_email' => null,
                'address_text' => 'Jl. Majapahit No. 102, Semarang Timur, Semarang',
                'latitude' => -6.982124,
                'longitude' => 110.449124,
                'source_information' => 'facebook',
                'donation_method' => 'pickup',
                'status' => 'terjadwal',
                'notes' => 'Furnitur kayu, agak berat butuh 2 orang untuk angkat.',
                'pickup_date_preferred' => $today,
                'pickup_backup_date' => null,
                'time_window' => 'pagi',
                'floor_position' => 'Lantai 1',
                'verified_by_user_id' => $adminId,
                'verified_at' => $yesterday->copy()->subHours(2),
                'items' => [
                    [
                        'item_name' => 'Meja Belajar Kayu',
                        'item_category' => 'furnitur',
                        'quantity' => 1,
                        'size_category' => 'besar',
                        'capacity_points' => 6,
                        'description' => 'Kondisi 80%, ada lecet sedikit di laci',
                    ],
                    [
                        'item_name' => 'Kursi Kayu',
                        'item_category' => 'furnitur',
                        'quantity' => 2,
                        'size_category' => 'sedang',
                        'capacity_points' => 6, // 2 * 3
                        'description' => 'Pasangan meja belajar',
                    ]
                ],
                'photos' => [
                    ['file_path' => 'donations/images/meja_agus.jpg', 'file_name' => 'meja_agus.jpg', 'file_type' => 'image/jpeg', 'photo_category' => 'barang'],
                ]
            ],
            // 4. Pickup: In Delivery/Pickup (In Route 1 Stop 2)
            [
                'request_code' => 'DRN-20260708-0004',
                'donor_name' => 'Dewi Lestari',
                'donor_phone' => '081299990004',
                'donor_email' => 'dewi.lestari@email.com',
                'address_text' => 'Apartemen Sentraland Lantai 10 Unit 1012, Semarang Tengah, Semarang',
                'latitude' => -6.979876,
                'longitude' => 110.418765,
                'source_information' => 'tiktok',
                'donation_method' => 'pickup',
                'status' => 'dalam_penjemputan',
                'notes' => 'Harus lapor sekuriti di lobby terlebih dahulu.',
                'pickup_date_preferred' => $today,
                'pickup_backup_date' => null,
                'time_window' => 'siang',
                'floor_position' => 'Lantai 10 Unit 1012',
                'verified_by_user_id' => $adminId,
                'verified_at' => $yesterday->copy()->subHours(1),
                'items' => [
                    [
                        'item_name' => 'Lemari Pakaian 2 Pintu',
                        'item_category' => 'furnitur',
                        'quantity' => 1,
                        'size_category' => 'sangat_besar',
                        'capacity_points' => 10,
                        'description' => 'Bahan partikel board, kondisi utuh',
                    ]
                ],
                'photos' => [
                    ['file_path' => 'donations/images/lemari_dewi.jpg', 'file_name' => 'lemari_dewi.jpg', 'file_type' => 'image/jpeg', 'photo_category' => 'barang'],
                ]
            ],
            // 5. Pickup: Selesai (Completed yesterday on Route 2)
            [
                'request_code' => 'DRN-20260708-0005',
                'donor_name' => 'Eko Wahyudi',
                'donor_phone' => '081299990005',
                'donor_email' => 'eko.wahyudi@email.com',
                'address_text' => 'Jl. Tembalang Baru No. 17, Tembalang, Semarang',
                'latitude' => -7.045876,
                'longitude' => 110.438765,
                'source_information' => 'rekomendasi',
                'donation_method' => 'pickup',
                'status' => 'selesai',
                'notes' => 'Donasi pakaian dari keluarga besar.',
                'pickup_date_preferred' => $yesterday,
                'pickup_backup_date' => null,
                'time_window' => 'siang',
                'floor_position' => 'Lantai 1',
                'verified_by_user_id' => $adminId,
                'verified_at' => $yesterday->copy()->subDays(2),
                'items' => [
                    [
                        'item_name' => 'Dus Besar Pakaian Campuran',
                        'item_category' => 'pakaian',
                        'quantity' => 5,
                        'size_category' => 'sedang',
                        'capacity_points' => 15, // 5 * 3
                        'description' => 'Pakaian bayi dan anak-anak, kondisi bersih',
                    ]
                ],
                'photos' => [
                    ['file_path' => 'donations/images/pakaian_eko.jpg', 'file_name' => 'pakaian_eko.jpg', 'file_type' => 'image/jpeg', 'photo_category' => 'barang'],
                ]
            ],
            // 6. Pickup: Gagal (Attempted yesterday, failed)
            [
                'request_code' => 'DRN-20260708-0006',
                'donor_name' => 'Farhan',
                'donor_phone' => '081299990006',
                'donor_email' => 'farhan@email.com',
                'address_text' => 'Jl. Durian Raya No. 8, Banyumanik, Semarang',
                'latitude' => -7.059876,
                'longitude' => 110.412345,
                'source_information' => 'spanduk',
                'donation_method' => 'pickup',
                'status' => 'gagal',
                'notes' => 'Sofa ruang tamu',
                'pickup_date_preferred' => $yesterday,
                'pickup_backup_date' => null,
                'time_window' => 'pagi',
                'floor_position' => 'Lantai 1',
                'verified_by_user_id' => $adminId,
                'verified_at' => $yesterday->copy()->subDays(2),
                'failed_reason' => 'Donatur tidak berada di rumah saat dihubungi dan rumah digembok.',
                'items' => [
                    [
                        'item_name' => 'Sofa Single Seat',
                        'item_category' => 'furnitur',
                        'quantity' => 1,
                        'size_category' => 'sangat_besar',
                        'capacity_points' => 10,
                        'description' => 'Warna coklat, busa masih empuk',
                    ]
                ]
            ],
            // 7. Pickup: Cancelled
            [
                'request_code' => 'DRN-20260708-0007',
                'donor_name' => 'Giska',
                'donor_phone' => '081299990007',
                'donor_email' => null,
                'address_text' => 'Jl. Fatmawati No. 88, Pedurungan, Semarang',
                'latitude' => -6.998765,
                'longitude' => 110.478765,
                'source_information' => 'lainnya',
                'donation_method' => 'pickup',
                'status' => 'dibatalkan',
                'cancelled_reason' => 'Barang sudah diberikan kepada saudara terdekat.',
                'items' => [
                    [
                        'item_name' => 'Dispenser Air',
                        'item_category' => 'elektronik',
                        'quantity' => 1,
                        'size_category' => 'sedang',
                        'capacity_points' => 3,
                        'description' => 'Dispenser galon bawah',
                    ]
                ]
            ],
            // 8. Drop Off: Selesai (Completed yesterday)
            [
                'request_code' => 'DRN-20260708-0008',
                'donor_name' => 'Haryono',
                'donor_phone' => '081299990008',
                'donor_email' => 'haryono@email.com',
                'address_text' => 'Mengirim langsung ke depot',
                'source_information' => 'google_website',
                'donation_method' => 'drop_off',
                'status' => 'selesai',
                'dropoff_date' => $yesterday,
                'dropoff_eta' => $yesterday->copy()->setHour(14)->setMinute(0),
                'verified_by_user_id' => $adminId,
                'verified_at' => $yesterday->copy()->setHour(14)->setMinute(15),
                'items' => [
                    [
                        'item_name' => 'Sepatu Kets Anak',
                        'item_category' => 'pakaian',
                        'quantity' => 2,
                        'size_category' => 'kecil',
                        'capacity_points' => 2,
                        'description' => 'Ukuran 32 dan 34, layak pakai',
                    ]
                ]
            ],
            // 9. Ojek Online: Dalam Pengiriman (ETA today)
            [
                'request_code' => 'DRN-20260708-0009',
                'donor_name' => 'Indah',
                'donor_phone' => '081299990009',
                'donor_email' => null,
                'address_text' => 'Kirim via GrabExpress dari Jl. Gajahmada',
                'source_information' => 'instagram',
                'donation_method' => 'ojek_online',
                'status' => 'dalam_pengiriman',
                'delivery_sender_name' => 'Ojol Grab (Budi Driver)',
                'delivery_eta' => $today->copy()->addHours(2),
                'verified_by_user_id' => $adminId,
                'verified_at' => $today->copy()->subHour(),
                'items' => [
                    [
                        'item_name' => 'Blender dan Juicer',
                        'item_category' => 'peralatan_rt',
                        'quantity' => 1,
                        'size_category' => 'sedang',
                        'capacity_points' => 3,
                        'description' => 'Merek Philips, kondisi lengkap wadah kaca',
                    ]
                ]
            ],
            // 10. Ekspedisi: Terverifikasi (Resi JNE)
            [
                'request_code' => 'DRN-20260708-0010',
                'donor_name' => 'Joko',
                'donor_phone' => '081299990010',
                'donor_email' => 'joko.pranoto@email.com',
                'address_text' => 'Kirim dari Jakarta Barat via JNE',
                'source_information' => 'google_website',
                'donation_method' => 'ekspedisi',
                'status' => 'terverifikasi',
                'expedition_name' => 'JNE',
                'tracking_number' => 'JNE123456789',
                'verified_by_user_id' => $adminId,
                'verified_at' => $today->copy()->subHours(5),
                'items' => [
                    [
                        'item_name' => 'Paket Buku Pelajaran SMA',
                        'item_category' => 'buku',
                        'quantity' => 20,
                        'size_category' => 'kecil',
                        'capacity_points' => 20,
                        'description' => 'Buku Matematika, Fisika, Kimia kurikulum merdeka',
                    ]
                ]
            ],
            // 11. Drop Off: Waiting Verification
            [
                'request_code' => 'DRN-20260708-0011',
                'donor_name' => 'Kartika',
                'donor_phone' => '081299990011',
                'donor_email' => 'kartika@email.com',
                'address_text' => 'Rencana antar langsung ke kantor Semarang',
                'source_information' => 'rekomendasi',
                'donation_method' => 'drop_off',
                'status' => 'menunggu_verifikasi',
                'dropoff_date' => $tomorrow,
                'dropoff_eta' => $tomorrow->copy()->setHour(10)->setMinute(0),
                'items' => [
                    [
                        'item_name' => 'Kipas Angin Stand Fan',
                        'item_category' => 'peralatan_rt',
                        'quantity' => 1,
                        'size_category' => 'sedang',
                        'capacity_points' => 3,
                        'description' => 'Merek Miyako, baling-baling lengkap',
                    ]
                ]
            ]
        ];

        foreach ($requests as $reqData) {
            $items = $reqData['items'] ?? [];
            $photos = $reqData['photos'] ?? [];
            unset($reqData['items'], $reqData['photos']);

            $request = DonationRequest::updateOrCreate(
                ['request_code' => $reqData['request_code']],
                $reqData
            );

            // Seed items
            foreach ($items as $itemData) {
                $request->items()->create($itemData);
            }

            // Seed photos
            foreach ($photos as $photoData) {
                $request->photos()->create($photoData);
            }
        }
    }
}
