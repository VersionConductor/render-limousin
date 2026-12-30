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
        Schema::create('inventory_movements', function (Blueprint $table) {
            $table->id();

            $table->foreignId('product_variant_id')
                ->constrained('product_details')->restrictOnDelete();

            $table->foreignId('user_id')->nullable()
                ->constrained('users')->nullOnDelete();

            $table->string('type', 30);   // purchase, sale, adjustment, return, cancellation
            $table->integer('quantity_change');
            $table->unsignedInteger('quantity_after');

            $table->nullableMorphs('reference');   // e.g. the Order that caused it
            $table->text('note')->nullable();

            // Ledger rows never change, so there is no updated_at.
            // In the model: const UPDATED_AT = null;
            $table->timestamp('created_at')->useCurrent();

            $table->index(['product_variant_id', 'created_at']);
            $table->index('type');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('inventory_movements');
    }
};
