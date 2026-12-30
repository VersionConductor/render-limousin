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
        Schema::table('orders', function (Blueprint $table) {
            if (! Schema::hasColumn('orders', 'currency')) {
                $table->string('currency', 3)->default('USD')->after('status');
            }

            if (! Schema::hasColumn('orders', 'exchange_rate')) {
                $table->decimal('exchange_rate', 14, 6)->default(1.000000)->after('currency');
            }

            if (! Schema::hasColumn('orders', 'base_total')) {
                $table->decimal('base_total', 12, 2)->nullable()->after('total_amount');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn(['currency', 'exchange_rate', 'base_total']);
        });
    }
};
