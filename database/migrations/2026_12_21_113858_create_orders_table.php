<?php

use App\Enums\OrderStatus;
use App\Enums\PaymentOption;
use App\Enums\PaymentStatus;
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
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->string('order_number')->unique();

            // Nullable so guest checkout is possible and user deletion
            // does not erase historical orders.
            $table->foreignId('user_id')->nullable()
                ->constrained()->nullOnDelete();

            $table->string('customer_name');
            $table->string('customer_email')->nullable();
            $table->string('customer_phone', 20);

            // Address snapshots: later edits to an address book entry
            // must not change an already placed order.
            $table->string('shipping_recipient_name')->nullable();
            $table->string('shipping_address_line');
            $table->string('shipping_address_line_2')->nullable();
            $table->string('shipping_city');
            $table->string('shipping_state_province')->nullable();
            $table->string('shipping_zip_code', 20)->nullable();
            $table->char('shipping_country_code', 2)->default('BD');
            $table->string('shipping_phone', 20);

            $table->boolean('billing_same_as_shipping')->default(true);
            $table->string('billing_recipient_name')->nullable();
            $table->string('billing_address_line')->nullable();
            $table->string('billing_address_line_2')->nullable();
            $table->string('billing_city')->nullable();
            $table->string('billing_state_province')->nullable();
            $table->string('billing_zip_code', 20)->nullable();
            $table->char('billing_country_code', 2)->nullable();
            $table->string('billing_phone', 20)->nullable();

            $table->foreignId('shipping_rate_id')->nullable()
                ->constrained('shipping_rates')->nullOnDelete();

            // Keep the selected shipping label even if the rate is changed.
            $table->string('shipping_method', 100)->nullable();
            $table->string('courier', 100)->nullable();
            $table->string('tracking_number')->nullable();

            $table->char('currency', 3)->default(config('shop.currency', 'USD'));
            $table->boolean('prices_include_tax')->default(false);
            $table->string('coupon_code', 50)->nullable();

            // total = subtotal - discount + tax + shipping (prices exclude tax)
            $table->decimal('subtotal_amount', 12, 2)->default(0);
            $table->decimal('discount_amount', 12, 2)->default(0);
            $table->decimal('tax_amount', 12, 2)->default(0);
            $table->decimal('shipping_amount', 12, 2)->default(0);
            $table->decimal('total_amount', 12, 2)->default(0);

            // Payment details live in the transactions table;
            // payment_status is only the summary.
            $table->string('payment_method', 50)->default(PaymentOption::COD->value);
            $table->string('payment_status', 50)->default(PaymentStatus::PENDING->value);
            $table->string('status', 50)->default(OrderStatus::PENDING->value);

            $table->text('customer_note')->nullable();
            $table->text('admin_note')->nullable();

            $table->timestamp('paid_at')->nullable();
            $table->timestamp('shipped_at')->nullable();
            $table->timestamp('delivered_at')->nullable();
            $table->timestamp('cancelled_at')->nullable();

            $table->timestamps();

            $table->index(['user_id', 'status']);
            $table->index(['payment_status', 'created_at']);
            $table->index(['status', 'created_at']);
            $table->index('customer_phone');
            $table->index('customer_email');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
