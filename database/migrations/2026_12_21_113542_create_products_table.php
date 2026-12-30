<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();

            $table->foreignId('category_id')
                ->constrained('categories')->restrictOnDelete();

            $table->foreignId('tax_rate_id')->nullable()
                ->constrained('tax_rates')->nullOnDelete();

            $table->string('name');
            $table->string('slug')->unique();
            $table->string('brand')->nullable();
            $table->string('image')->nullable();             // the single product image
            $table->longText('description')->nullable();

            $table->boolean('is_active')->default(true);
            $table->boolean('is_trending')->default(false);

            $table->string('meta_title')->nullable();
            $table->string('meta_description', 320)->nullable();
            $table->unsignedInteger('sort_order')->default(0);

            $table->timestamps();
            $table->softDeletes();

            $table->index(['category_id', 'is_active', 'sort_order']);
            $table->index(['is_active', 'is_trending']);
            if (DB::getDriverName() !== 'sqlite') {
                $table->fullText(['name', 'brand']);
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
