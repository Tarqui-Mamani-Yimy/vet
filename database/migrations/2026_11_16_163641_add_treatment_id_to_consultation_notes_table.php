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
        Schema::table('consultation_notes', function (Blueprint $table): void {
            $table->foreignId('treatment_id')->nullable()->constrained('treatments')->nullOnDelete();
            $table->index('treatment_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('consultation_notes', function (Blueprint $table): void {
            $table->dropForeign(['treatment_id']);
            $table->dropIndex(['treatment_id']);
            $table->dropColumn('treatment_id');
        });
    }
};
