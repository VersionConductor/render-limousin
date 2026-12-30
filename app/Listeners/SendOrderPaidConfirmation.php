<?php

namespace App\Listeners;

use App\Events\OrderPaid;
use App\Mail\OrderPaidMail;
use Illuminate\Contracts\Events\ShouldHandleEventsAfterCommit;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Support\Facades\Mail;

class SendOrderPaidConfirmation implements ShouldQueue, ShouldHandleEventsAfterCommit
{

    use InteractsWithQueue;


    public int $tries = 3;

    public int $backoff = 30;
    /**
     * Create the event listener.
     */
    public function __construct()
    {
        //
    }

    /**
     * Handle the event.
     */
    public function handle(OrderPaid $event): void
    {
        $order = $event->order;


        // Skip if guest checkout had no email address
        if (blank($order->customer_email)) {
            return;
        }

        Mail::to($order->customer_email)->send(new OrderPaidMail($order));
    }
}
