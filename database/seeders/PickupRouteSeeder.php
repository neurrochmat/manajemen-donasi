<?php

namespace Database\Seeders;

use App\Models\PickupRoute;
use App\Models\PickupRouteStop;
use App\Models\DonationRequest;
use App\Models\Vehicle;
use App\Models\User;
use App\Models\NotificationLog;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class PickupRouteSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $admin = User::where('role', 'admin')->first();
        $driver = User::where('role', 'driver')->first();

        $adminId = $admin ? $admin->id : null;
        $driverId = $driver ? $driver->id : null;

        $today = Carbon::parse('2026-07-08');
        $yesterday = $today->copy()->subDay();

        // Get vehicles
        $granMax = Vehicle::where('plate_number', 'H 5678 CD')->first();
        $avanza = Vehicle::where('plate_number', 'H 1234 AB')->first();

        // Get requests
        $req3 = DonationRequest::where('request_code', 'DRN-20260708-0003')->first();
        $req4 = DonationRequest::where('request_code', 'DRN-20260708-0004')->first();
        $req5 = DonationRequest::where('request_code', 'DRN-20260708-0005')->first();

        // Depot coordinates from settings (default Semarang)
        $depotLat = -6.9900000;
        $depotLon = 110.4200000;

        // 1. Seed Route 1 (Active Route - Today)
        if ($granMax && $req3 && $req4) {
            $route1 = PickupRoute::updateOrCreate(
                ['route_code' => 'RTE-20260708-01'],
                [
                    'route_date' => $today,
                    'vehicle_id' => $granMax->id,
                    'driver_user_id' => $driverId,
                    'depot_latitude' => $depotLat,
                    'depot_longitude' => $depotLon,
                    'total_stops' => 2,
                    'total_capacity_points' => $granMax->capacity_points, // 80
                    'used_capacity_points' => 22, // 12 + 10
                    'status' => 'dalam_perjalanan',
                    'optimization_notes' => 'Rute dioptimalkan menggunakan algoritma terpendek Semarang Timur-Tengah.',
                    'created_by_user_id' => $adminId,
                    'approved_by_user_id' => $adminId,
                ]
            );

            // Stop 1
            PickupRouteStop::updateOrCreate(
                [
                    'pickup_route_id' => $route1->id,
                    'donation_request_id' => $req3->id,
                ],
                [
                    'stop_order' => 1,
                    'planned_arrival_time' => $today->copy()->setHour(9)->setMinute(0),
                    'stop_status' => 'menunggu',
                    'contact_visible_to_driver' => true,
                    'contact_revealed_at' => $today->copy()->setHour(8)->setMinute(0),
                ]
            );

            // Stop 2
            PickupRouteStop::updateOrCreate(
                [
                    'pickup_route_id' => $route1->id,
                    'donation_request_id' => $req4->id,
                ],
                [
                    'stop_order' => 2,
                    'planned_arrival_time' => $today->copy()->setHour(10)->setMinute(30),
                    'stop_status' => 'dalam_perjalanan',
                    'contact_visible_to_driver' => true,
                    'contact_revealed_at' => $today->copy()->setHour(8)->setMinute(5),
                ]
            );

            // Seed Route 1 Notifications
            NotificationLog::create([
                'pickup_route_id' => $route1->id,
                'recipient_phone' => $driver->phone ?? '081234567891',
                'notification_type' => 'whatsapp',
                'message_template' => 'driver_route_assigned',
                'payload_json' => ['driver_name' => $driver->name ?? 'Driver', 'route_code' => 'RTE-20260708-01'],
                'status' => 'sent',
                'sent_at' => $today->copy()->setHour(8)->setMinute(0),
                'sent_by_user_id' => $adminId,
            ]);

            NotificationLog::create([
                'donation_request_id' => $req3->id,
                'pickup_route_id' => $route1->id,
                'recipient_phone' => $req3->donor_phone,
                'notification_type' => 'whatsapp',
                'message_template' => 'pickup_scheduled',
                'payload_json' => ['donor_name' => $req3->donor_name, 'date' => $today->toDateString(), 'time_window' => 'pagi'],
                'status' => 'sent',
                'sent_at' => $today->copy()->setHour(8)->setMinute(10),
                'sent_by_user_id' => $adminId,
            ]);

            NotificationLog::create([
                'donation_request_id' => $req4->id,
                'pickup_route_id' => $route1->id,
                'recipient_phone' => $req4->donor_phone,
                'notification_type' => 'whatsapp',
                'message_template' => 'pickup_scheduled',
                'payload_json' => ['donor_name' => $req4->donor_name, 'date' => $today->toDateString(), 'time_window' => 'siang'],
                'status' => 'sent',
                'sent_at' => $today->copy()->setHour(8)->setMinute(12),
                'sent_by_user_id' => $adminId,
            ]);
        }

        // 2. Seed Route 2 (Completed Route - Yesterday)
        if ($avanza && $req5) {
            $route2 = PickupRoute::updateOrCreate(
                ['route_code' => 'RTE-20260707-01'],
                [
                    'route_date' => $yesterday,
                    'vehicle_id' => $avanza->id,
                    'driver_user_id' => $driverId,
                    'depot_latitude' => $depotLat,
                    'depot_longitude' => $depotLon,
                    'total_stops' => 1,
                    'total_capacity_points' => $avanza->capacity_points, // 50
                    'used_capacity_points' => 15,
                    'status' => 'selesai',
                    'optimization_notes' => 'Rute kemarin selesai semua tanpa hambatan.',
                    'created_by_user_id' => $adminId,
                    'approved_by_user_id' => $adminId,
                ]
            );

            // Stop 1
            PickupRouteStop::updateOrCreate(
                [
                    'pickup_route_id' => $route2->id,
                    'donation_request_id' => $req5->id,
                ],
                [
                    'stop_order' => 1,
                    'planned_arrival_time' => $yesterday->copy()->setHour(14)->setMinute(0),
                    'actual_arrival_time' => $yesterday->copy()->setHour(13)->setMinute(55),
                    'actual_completed_time' => $yesterday->copy()->setHour(14)->setMinute(15),
                    'stop_status' => 'selesai',
                    'contact_visible_to_driver' => true,
                    'contact_revealed_at' => $yesterday->copy()->setHour(13)->setMinute(0),
                ]
            );

            // Seed Route 2 Notifications
            NotificationLog::create([
                'donation_request_id' => $req5->id,
                'pickup_route_id' => $route2->id,
                'recipient_phone' => $req5->donor_phone,
                'notification_type' => 'whatsapp',
                'message_template' => 'donation_completed_receipt',
                'payload_json' => ['donor_name' => $req5->donor_name],
                'status' => 'sent',
                'sent_at' => $yesterday->copy()->setHour(14)->setMinute(20),
                'sent_by_user_id' => $adminId,
            ]);
        }

        // 3. Seed some loose Notification Logs for requests not in routes
        $req1 = DonationRequest::where('request_code', 'DRN-20260708-0001')->first();
        if ($req1) {
            NotificationLog::create([
                'donation_request_id' => $req1->id,
                'recipient_phone' => $req1->donor_phone,
                'notification_type' => 'whatsapp',
                'message_template' => 'pickup_verification_pending',
                'payload_json' => ['donor_name' => $req1->donor_name, 'request_code' => $req1->request_code],
                'status' => 'sent',
                'sent_at' => $today->copy()->setHour(8)->setMinute(15),
            ]);
        }
    }
}
