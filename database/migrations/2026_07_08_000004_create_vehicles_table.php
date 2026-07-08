<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('vehicles', function (Blueprint $table) {
            $table->id();
            $table->string('plate_number', 20);
            $table->string('vehicle_name', 100);
            $table->string('vehicle_type', 50);
            $table->integer('capacity_points');
            $table->string('status', 20)->default('aktif')->index();
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        // Add partial unique index on active vehicles only (PostgreSQL & SQLite compatible)
        DB::statement('CREATE UNIQUE INDEX vehicles_plate_number_unique ON vehicles (plate_number) WHERE deleted_at IS NULL');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('vehicles');
    }
};
