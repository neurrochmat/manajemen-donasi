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
        Schema::create('notification_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('donation_request_id')->nullable()->constrained('donation_requests')->nullOnDelete();
            $table->foreignId('pickup_route_id')->nullable()->constrained('pickup_routes')->nullOnDelete();
            $table->string('recipient_phone', 20)->index();
            $table->string('notification_type', 50)->index();
            $table->string('message_template', 100)->nullable();
            $table->json('payload_json')->nullable();
            $table->json('response_json')->nullable();
            $table->string('status', 20)->default('pending')->index(); // pending, sent, failed, skipped
            $table->text('failed_reason')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->foreignId('sent_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notification_logs');
    }
};
