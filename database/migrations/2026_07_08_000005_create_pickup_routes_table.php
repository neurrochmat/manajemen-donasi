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
        Schema::create('pickup_routes', function (Blueprint $table) {
            $table->id();
            $table->string('route_code', 30)->unique();
            $table->date('route_date')->index();
            $table->foreignId('vehicle_id')->constrained('vehicles');
            $table->foreignId('driver_user_id')->nullable()->constrained('users');
            $table->decimal('depot_latitude', 10, 7);
            $table->decimal('depot_longitude', 10, 7);
            $table->integer('total_stops')->default(0);
            $table->integer('total_capacity_points')->default(0);
            $table->integer('used_capacity_points')->default(0);
            $table->string('status', 30)->default('draft')->index();
            $table->text('optimization_notes')->nullable();
            $table->foreignId('created_by_user_id')->constrained('users');
            $table->foreignId('approved_by_user_id')->nullable()->constrained('users');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pickup_routes');
    }
};
