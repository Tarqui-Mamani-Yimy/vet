<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vaccine_applications', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('pet_id')->constrained()->restrictOnDelete();
            $table->foreignId('vaccine_id')->constrained()->restrictOnDelete();
            $table->foreignId('consultation_id')->nullable()->constrained()->nullOnDelete();
            $table->string('lot_number');
            $table->date('applied_at');
            $table->unsignedSmallInteger('dose_number');
            $table->date('next_dose_date')->nullable();
            $table->boolean('scheme_complete')->default(false);
            $table->foreignId('vet_id')->constrained('users')->restrictOnDelete();
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->index(['pet_id', 'vaccine_id', 'applied_at']);
            $table->index('next_dose_date');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vaccine_applications');
    }
};
