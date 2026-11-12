<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('consultations', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('pet_id')->constrained()->restrictOnDelete();
            $table->foreignId('appointment_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('vet_id')->constrained('users')->restrictOnDelete();
            $table->string('status', 16)->default('abierta');
            $table->text('reason');
            $table->text('anamnesis');
            $table->decimal('weight', 5, 2);
            $table->decimal('temperature', 4, 1);
            $table->unsignedSmallInteger('heart_rate')->nullable();
            $table->unsignedSmallInteger('respiratory_rate')->nullable();
            $table->text('physical_exam');
            $table->text('diagnosis')->nullable();
            $table->string('diagnosis_type', 16)->nullable();
            $table->timestamp('closed_at')->nullable();
            $table->timestamps();
            $table->index(['pet_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('consultations');
    }
};
