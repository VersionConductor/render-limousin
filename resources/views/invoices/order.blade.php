<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Invoice #{{ $order->order_number }}</title>
    <style>
        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 12px;
            color: #1f2937;
            margin: 0;
            padding: 24px;
        }
        .header-table, .meta-table, .items-table, .totals-table {
            width: 100%;
            border-collapse: collapse;
        }
        .header-table td {
            vertical-align: top;
        }
        .brand {
            font-size: 20px;
            font-weight: bold;
            color: #111827;
        }
        .invoice-title {
            font-size: 22px;
            font-weight: bold;
            text-align: right;
            color: #111827;
        }
        .badge-paid {
            display: inline-block;
            padding: 3px 8px;
            background-color: #dcfce7;
            color: #166534;
            font-weight: bold;
            font-size: 10px;
            border-radius: 4px;
            text-transform: uppercase;
        }
        .badge-pending {
            display: inline-block;
            padding: 3px 8px;
            background-color: #fef3c7;
            color: #92400e;
            font-weight: bold;
            font-size: 10px;
            border-radius: 4px;
            text-transform: uppercase;
        }
        .section {
            margin-top: 24px;
        }
        .items-table th {
            background-color: #f3f4f6;
            color: #374151;
            text-align: left;
            padding: 8px;
            border-bottom: 1px solid #d1d5db;
            font-size: 11px;
        }
        .items-table td {
            padding: 8px;
            border-bottom: 1px solid #e5e7eb;
        }
        .text-right {
            text-align: right;
        }
        .text-center {
            text-align: center;
        }
        .totals-table {
            width: 45%;
            margin-left: auto;
            margin-top: 16px;
        }
        .totals-table td {
            padding: 5px 8px;
        }
        .totals-table .grand-total td {
            border-top: 2px solid #111827;
            font-weight: bold;
            font-size: 14px;
            padding-top: 8px;
        }
        .footer {
            margin-top: 40px;
            text-align: center;
            font-size: 10px;
            color: #6b7280;
            border-top: 1px solid #e5e7eb;
            padding-top: 12px;
        }
    </style>
</head>
<body>
    @php
        $logoService = app(\App\Services\LogoService::class);
        $siteName = $logoService->getSiteName();
        $logoPath = $logoService->getPath(\App\Services\LogoService::LOGO_KEY);
        $logoFile = $logoPath && \Illuminate\Support\Facades\Storage::disk(\App\Services\LogoService::DISK)->exists($logoPath)
            ? \Illuminate\Support\Facades\Storage::disk(\App\Services\LogoService::DISK)->path($logoPath)
            : null;
        $paymentStatus = $order->payment_status instanceof \BackedEnum
            ? $order->payment_status->value
            : (string) $order->payment_status;
    @endphp

    <table class="header-table">
        <tr>
            <td>
                @if($logoFile)
                    <img src="{{ $logoFile }}" alt="{{ $siteName }}" style="max-height: 44px; max-width: 180px; margin-bottom: 6px;">
                @endif
                <div class="brand">{{ $siteName }}</div>
                <div>{{ config('mail.from.address') }}</div>
            </td>
            <td class="text-right">
                <div class="invoice-title">INVOICE</div>
                <div><strong>#{{ $order->order_number }}</strong></div>
                <div>Date: {{ $order->created_at->format('M d, Y') }}</div>
                <div style="margin-top: 6px;">
                    <span class="{{ $paymentStatus === 'paid' ? 'badge-paid' : 'badge-pending' }}">
                        {{ strtoupper($paymentStatus) }}
                    </span>
                </div>
            </td>
        </tr>
    </table>

    <table class="meta-table section">
        <tr>
            <td style="width: 50%; vertical-align: top;">
                <strong>Billed & Shipped To:</strong><br>
                {{ $order->shipping_recipient_name ?? $order->customer_name }}<br>
                {{ $order->shipping_address_line }}<br>
                @if($order->shipping_address_line_2)
                    {{ $order->shipping_address_line_2 }}<br>
                @endif
                {{ $order->shipping_city }}@if($order->shipping_state_province), {{ $order->shipping_state_province }}@endif {{ $order->shipping_zip_code }}<br>
                {{ $order->shipping_country_code }}<br>
                Phone: {{ $order->shipping_phone ?? $order->customer_phone }}
                @if($order->customer_email)
                    <br>Email: {{ $order->customer_email }}
                @endif
            </td>
            <td style="width: 50%; vertical-align: top;" class="text-right">
                <strong>Payment Details:</strong><br>
                Method: {{ strtoupper($order->payment_method instanceof \BackedEnum ? $order->payment_method->value : $order->payment_method) }}<br>
                @if($order->paid_at)
                    Paid At: {{ $order->paid_at->format('M d, Y h:i A') }}<br>
                @endif
                @if($transaction?->trx_id)
                    Reference: {{ $transaction->trx_id }}<br>
                @endif
                @if($order->shipping_method)
                    Shipping: {{ $order->shipping_method }}
                @endif
            </td>
        </tr>
    </table>

    <table class="items-table section">
        <thead>
            <tr>
                <th>Item</th>
                <th class="text-center">Qty</th>
                <th class="text-right">Unit Price</th>
                <th class="text-right">Total</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($order->orderItems as $item)
                @php
                    $unitPrice = (float) ($item->unit_price ?? $item->price ?? 0);
                    $lineTotal = (float) ($item->total_price ?? ($unitPrice * $item->quantity));
                @endphp
                <tr>
                    <td>
                        <strong>{{ $item->product_name ?? $item->product?->name ?? 'Product' }}</strong>
                        @if($item->variant?->name)
                            <br><span style="color: #6b7280; font-size: 10px;">Variant: {{ $item->variant->name }}</span>
                        @endif
                    </td>
                    <td class="text-center">{{ $item->quantity }}</td>
                    <td class="text-right">{{ $order->currency }} {{ number_format($unitPrice, 2) }}</td>
                    <td class="text-right">{{ $order->currency }} {{ number_format($lineTotal, 2) }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <table class="totals-table">
        <tr>
            <td>Subtotal:</td>
            <td class="text-right">{{ $order->currency }} {{ number_format((float) $order->subtotal_amount, 2) }}</td>
        </tr>
        @if((float) $order->discount_amount > 0)
            <tr>
                <td>Discount @if($order->coupon_code)({{ $order->coupon_code }})@endif:</td>
                <td class="text-right">-{{ $order->currency }} {{ number_format((float) $order->discount_amount, 2) }}</td>
            </tr>
        @endif
        <tr>
            <td>Shipping:</td>
            <td class="text-right">{{ $order->currency }} {{ number_format((float) $order->shipping_amount, 2) }}</td>
        </tr>
        @if((float) $order->tax_amount > 0)
            <tr>
                <td>Tax:</td>
                <td class="text-right">{{ $order->currency }} {{ number_format((float) $order->tax_amount, 2) }}</td>
            </tr>
        @endif
        <tr class="grand-total">
            <td>Total:</td>
            <td class="text-right">{{ $order->currency }} {{ number_format((float) $order->total_amount, 2) }}</td>
        </tr>
    </table>

    <div class="footer">
        Thank you for shopping with {{ $siteName }}. This is a computer-generated invoice.
    </div>
</body>
</html>
