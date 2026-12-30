<x-mail::message>
# Thank you for your payment, {{ $order->customer_name }}!

We have received your payment for **Order #{{ $order->order_number }}**. Your order is now being processed.

<x-mail::table>
| Item | Qty | Price |
| :--- | :---: | ---: |
@foreach ($order->orderItems as $item)
| {{ $item->product_name ?? $item->name ?? 'Item' }} | {{ $item->quantity }} | {{ $order->currency }} {{ number_format($item->total_price ?? ($item->unit_price * $item->quantity), 2) }} |
@endforeach
</x-mail::table>

**Subtotal:** {{ $order->currency }} {{ number_format($order->subtotal_amount, 2) }}  
@if($order->discount_amount > 0)
**Discount:** -{{ $order->currency }} {{ number_format($order->discount_amount, 2) }}  
@endif
**Shipping:** {{ $order->currency }} {{ number_format($order->shipping_amount, 2) }}  
@if($order->tax_amount > 0)
**Tax:** {{ $order->currency }} {{ number_format($order->tax_amount, 2) }}  
@endif
**Total Paid:** **{{ $order->currency }} {{ number_format($order->total_amount, 2) }}**

<x-mail::button :url="url('/orders/' . $order->uuid)">
View Order Status
</x-mail::button>

Thanks,<br>
{{ app(\App\Services\LogoService::class)->getSiteName() }}
</x-mail::message>
