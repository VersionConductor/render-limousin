<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private array $columns = [
        'orders' => ['exchange_rate' => [18, 6, 1], 'base_total' => [12, 2, 0]],
        'transactions' => ['exchange_rate' => [18, 6, 1], 'base_amount' => [12, 2, 0]],
    ];

    public function up(): void
    {
        foreach ($this->columns as $name => $columns) {
            foreach ($columns as $column => [$total, $places, $default]) {
                if (! Schema::hasColumn($name, $column)) {
                    Schema::table($name, function (Blueprint $table) use ($column, $total, $places, $default) {
                        $table->decimal($column, $total, $places)->default($default);
                    });
                }
            }
        }
    }

    public function down(): void
    {
        // Left in place: the columns may have existed before this migration.
    }
};
