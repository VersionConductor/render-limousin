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
        Schema::create('product_details', function (Blueprint $table) {
            $table->id();

            $table->foreignId('product_id')
                ->constrained('products')->cascadeOnDelete();

            $table->foreignId('size_id')->nullable()
                ->constrained('options')->restrictOnDelete();

            $table->foreignId('color_id')->nullable()
                ->constrained('options')->restrictOnDelete();

            // SKU, price and stock belong to the purchasable variant.
            $table->string('sku')->unique();
            $table->string('name')->nullable();
            $table->decimal('price', 12, 2);
            $table->decimal('regular_price', 12, 2)->nullable();
            $table->unsignedInteger('stock_quantity')->default(0);
            $table->boolean('manage_stock')->default(true);
            $table->boolean('is_active')->default(true);

            $table->timestamps();
            $table->softDeletes();

            // Note: NULLs count as different in MySQL unique indexes, so also
            // check "only one default variant" in your code.
            $table->unique(['product_id', 'size_id', 'color_id']);
            $table->index(['product_id', 'is_active']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('product_details');
    }
};
