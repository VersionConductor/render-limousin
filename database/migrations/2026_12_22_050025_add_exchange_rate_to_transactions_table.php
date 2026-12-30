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
        Schema::table('transactions', function (Blueprint $table) {
            if (! Schema::hasColumn('transactions', 'exchange_rate')) {
                $table->decimal('exchange_rate', 14, 6)->default(1.000000)->after('currency');
            }

            if (! Schema::hasColumn('transactions', 'base_amount')) {
                $table->decimal('base_amount', 12, 2)->nullable()->after('amount');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            $table->dropColumn(['exchange_rate', 'base_amount']);
        });
    }
};
