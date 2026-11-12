<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('treatments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('consultation_id')->constrained()->cascadeOnDelete();
            $table->foreignId('medication_id')->nullable()->constrained()->nullOnDelete();
            $table->string('medication_name');
            $table->string('active_ingredient')->nullable();
            $table->decimal('dose_mg', 10, 2);
            $table->decimal('dose_volume', 10, 2)->nullable();
            $table->string('volume_unit', 16)->nullable();
            $table->string('route', 24);
            $table->string('frequency');
            $table->unsignedSmallInteger('duration_days');
            $table->text('instructions')->nullable();
            $table->boolean('is_manual')->default(false);
            $table->boolean('allergy_confirmed')->default(false);
            $table->foreignId('vet_id')->constrained('users')->restrictOnDelete();
            $table->timestamps();
            $table->index(['consultation_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('treatments');
    }
};
