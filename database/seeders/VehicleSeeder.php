<?php

namespace Database\Seeders;

use App\Models\Vehicle;
use Illuminate\Database\Seeder;

class VehicleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $vehicles = [
            [
                'plate_number' => 'H 1234 AB',
                'vehicle_name' => 'Avanza Box',
                'vehicle_type' => 'Mobil Box',
                'capacity_points' => 50,
                'status' => 'aktif',
                'notes' => 'Kondisi prima, AC dingin',
            ],
            [
                'plate_number' => 'H 5678 CD',
                'vehicle_name' => 'Gran Max Pick Up',
                'vehicle_type' => 'Pick Up',
                'capacity_points' => 80,
                'status' => 'aktif',
                'notes' => 'Cocok untuk barang besar',
            ],
            [
                'plate_number' => 'H 9012 EF',
                'vehicle_name' => 'Truk Engkel',
                'vehicle_type' => 'Truk',
                'capacity_points' => 150,
                'status' => 'aktif',
                'notes' => 'Kapasitas maksimal',
            ],
            [
                'plate_number' => 'H 3456 GH',
                'vehicle_name' => 'Honda Supra',
                'vehicle_type' => 'Motor',
                'capacity_points' => 15,
                'status' => 'aktif',
                'notes' => 'Hanya untuk barang kecil/dokumen',
            ],
            [
                'plate_number' => 'H 7890 IJ',
                'vehicle_name' => 'Suzuki Carry',
                'vehicle_type' => 'Pick Up',
                'capacity_points' => 80,
                'status' => 'nonaktif',
                'notes' => 'Sedang dalam perbaikan mesin',
            ],
        ];

        foreach ($vehicles as $vehicle) {
            Vehicle::updateOrCreate(
                ['plate_number' => $vehicle['plate_number']],
                $vehicle
            );
        }
    }
}
