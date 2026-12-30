<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\{DB, Schema};

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('countries', function (Blueprint $t) {
            $t->id();
            $t->char('code', 2)->unique();
            $t->string('name');
            $t->char('currency_code', 3);
            $t->decimal('exchange_rate', 18, 6)->default(1);
            $t->json('payment_methods');
            $t->boolean('is_active')->default(true);
            $t->timestamps();
        });
        Schema::create('payment_methods', function (Blueprint $t) {
            $t->id();
            $t->string('code', 30)->unique();
            $t->string('name');
            $t->boolean('is_enabled')->default(true);
            $t->timestamps();
        });
        foreach (['cod' => 'Cash on delivery', 'stripe' => 'Stripe', 'sslcommerz' => 'SSLCommerz', 'bkash' => 'bKash', 'nagad' => 'Nagad'] as $code => $name) {
            DB::table('payment_methods')->insert(compact('code', 'name'));
        }
        DB::table('countries')->insert([
            ['code' => 'BD', 'name' => 'Bangladesh', 'currency_code' => 'BDT', 'exchange_rate' => (float) config('payment.usd_bdt_rate') ?: 125, 'payment_methods' => json_encode(['cod', 'stripe', 'sslcommerz', 'bkash', 'nagad'])],
            ['code' => 'US', 'name' => 'United States', 'currency_code' => 'USD', 'exchange_rate' => 1, 'payment_methods' => json_encode(['cod', 'stripe'])],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('countries');
        Schema::dropIfExists('payment_methods');
    }
};
