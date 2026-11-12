<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('appointments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pet_id')->constrained()->restrictOnDelete();
            $table->foreignId('vet_id')->constrained('users')->restrictOnDelete();
            $table->date('scheduled_date');
            $table->time('scheduled_time');
            $table->text('reason');
            $table->string('status', 32)->default('programada');
            $table->timestamp('arrived_at')->nullable();
            $table->boolean('is_walk_in')->default(false);
            $table->text('cancellation_reason')->nullable();
            $table->timestamps();
        });

        DB::statement("CREATE UNIQUE INDEX appointments_vet_schedule_unique ON appointments (vet_id, scheduled_date, scheduled_time) WHERE status <> 'cancelada'");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement('DROP INDEX IF EXISTS appointments_vet_schedule_unique');
        Schema::dropIfExists('appointments');
    }
};
