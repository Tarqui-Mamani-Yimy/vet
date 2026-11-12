<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('medications', function (Blueprint $table): void {
            $table->id();
            $table->string('active_ingredient');
            $table->string('commercial_name')->nullable();
            $table->string('presentation');
            $table->decimal('concentration', 10, 2);
            $table->string('concentration_unit', 16);
            $table->decimal('dose_min_mg_kg', 8, 2);
            $table->decimal('dose_max_mg_kg', 8, 2);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->index(['is_active', 'active_ingredient']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('medications');
    }
};
