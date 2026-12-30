<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Transaction;
use Barryvdh\DomPDF\Facade\Pdf;
use Barryvdh\DomPDF\PDF as DomPdfInstance;

class InvoiceService
{
    public function generateForOrder(Order $order): DomPdfInstance
    {
        $order->loadMissing([
            'orderItems.product',
            'orderItems.variant',
        ]);

        $transaction = Transaction::where('order_id', $order->id)
            ->latest()
            ->first();

        return Pdf::loadView('invoices.order', [
            'order' => $order,
            'transaction' => $transaction,
        ])->setPaper('a4', 'portrait');
    }

    public function filename(Order $order): string
    {
        return "Invoice-{$order->order_number}.pdf";
    }
}
