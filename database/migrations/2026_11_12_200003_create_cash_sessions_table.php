<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cash_sessions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->restrictOnDelete();
            $table->string('status', 16)->default('abierta');
            $table->timestamp('opened_at');
            $table->timestamp('closed_at')->nullable();
            $table->decimal('opening_amount', 12, 2);
            $table->decimal('cash_payments_total', 12, 2)->default(0);
            $table->decimal('expected_cash', 12, 2)->default(0);
            $table->decimal('counted_cash', 12, 2)->nullable();
            $table->decimal('difference', 12, 2)->nullable();
            $table->text('justification')->nullable();
            $table->timestamps();
            $table->index(['user_id', 'opened_at']);
        });
        DB::statement("CREATE UNIQUE INDEX cash_sessions_one_open_per_user_unique ON cash_sessions (user_id) WHERE status = 'abierta'");
    }

    public function down(): void
    {
        Schema::dropIfExists('cash_sessions');
    }
};
