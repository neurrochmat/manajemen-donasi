<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('pickup_route_stops', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pickup_route_id')->constrained('pickup_routes')->cascadeOnDelete();
            $table->foreignId('donation_request_id')->constrained('donation_requests');
            $table->integer('stop_order');
            $table->timestamp('planned_arrival_time')->nullable();
            $table->timestamp('actual_arrival_time')->nullable();
            $table->timestamp('actual_completed_time')->nullable();
            $table->string('stop_status', 30)->default('menunggu')->index();
            $table->text('failure_reason')->nullable();
            $table->boolean('contact_visible_to_driver')->default(false);
            $table->timestamp('contact_revealed_at')->nullable();
            $table->timestamps();

            // Compound unique index for stops order within the route
            $table->unique(['pickup_route_id', 'stop_order'], 'pickup_route_stops_order_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pickup_route_stops');
    }
};
