<?php

use App\Enums\TransactionStatus;
use App\Enums\TransactionType;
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
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();

            $table->foreignId('order_id')
                ->constrained('orders')->restrictOnDelete();
            $table->foreignId('user_id')->nullable()
                ->constrained('users')->nullOnDelete();

            // Identifiers
            $table->string('trx_id')->unique();                         // merchant reference (PAY-XXXX)
            $table->string('gateway_transaction_id')->nullable()->index(); // gateway system id
            $table->string('gateway_trx_id')->nullable();               // wallet TrxID (bKash/Nagad)

            // Payment details
            $table->string('payment_method', 50);                       // bkash, nagad, rocket, cod
            $table->string('type', 20)->default(TransactionType::PAYIN->value);               // payin, payout, refund
            $table->char('currency', 3)->default(config('shop.currency', 'USD'));

            // Amounts (must match the order's currency)
            $table->decimal('amount', 12, 2);
            $table->decimal('paid_amount', 12, 2)->nullable();
            $table->decimal('fee', 12, 2)->default(0);
            $table->decimal('net_amount', 12, 2)->nullable();

            // Status & audit
            $table->string('status', 30)->default(TransactionStatus::PENDING->value)->index();  // pending, completed, failed, cancelled
            $table->json('gateway_response')->nullable();               // never store API keys here
            $table->timestamp('paid_at')->nullable();

            $table->timestamps();

            // The same wallet TrxID cannot pay for two orders.
            $table->unique(['payment_method', 'gateway_trx_id']);
            $table->index(['order_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('transactions');
    }
};
