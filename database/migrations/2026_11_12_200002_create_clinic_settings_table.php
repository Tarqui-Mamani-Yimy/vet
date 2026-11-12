<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('clinic_settings', function (Blueprint $table): void {
            $table->unsignedTinyInteger('id')->primary();
            $table->string('name');
            $table->string('nit');
            $table->string('address');
            $table->string('phone');
            $table->string('logo_path')->nullable();
            $table->timestamps();
        });
        DB::statement('ALTER TABLE clinic_settings ADD CONSTRAINT clinic_settings_single_row_check CHECK (id = 1)');
    }

    public function down(): void
    {
        Schema::dropIfExists('clinic_settings');
    }
};
