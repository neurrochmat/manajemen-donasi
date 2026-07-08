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
        Schema::create('donation_requests', function (Blueprint $table) {
            $table->id();
            $table->string('request_code', 30)->unique();
            $table->string('donor_name', 150)->index();
            $table->string('donor_phone', 20)->index();
            $table->string('donor_email', 150)->nullable();
            $table->text('address_text');
            $table->decimal('latitude', 10, 7)->nullable()->index();
            $table->decimal('longitude', 10, 7)->nullable()->index();
            $table->string('source_information', 30)->index();
            $table->string('donation_method', 20)->index();
            $table->string('status', 30)->default('menunggu_verifikasi')->index();
            $table->text('notes')->nullable();
            
            // Pickup specific
            $table->date('pickup_date_preferred')->nullable()->index();
            $table->date('pickup_backup_date')->nullable();
            $table->string('time_window', 20)->nullable();
            $table->string('floor_position', 100)->nullable();

            // Expedition specific
            $table->string('expedition_name', 100)->nullable();
            $table->string('tracking_number', 100)->nullable()->index();

            // Online Taxi (ojol) specific
            $table->string('delivery_sender_name', 150)->nullable();
            $table->timestamp('delivery_eta')->nullable();

            // Dropoff specific
            $table->date('dropoff_date')->nullable();
            $table->timestamp('dropoff_eta')->nullable();

            // Verification info
            $table->foreignId('verified_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable();

            // Cancellation/Failure logs
            $table->text('cancelled_reason')->nullable();
            $table->text('failed_reason')->nullable();

            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('donation_requests');
    }
};
