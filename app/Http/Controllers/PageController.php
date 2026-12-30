<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    public function show(string $slug): Response
    {
        $pages = [
            'about' => [
                'title' => 'About LUMEN',
                'eyebrow' => 'Our Story',
                'summary' => 'Precision electronics, luxury wearables, and future-ready accessories shipped worldwide.',
                'sections' => [
                    ['heading' => 'Crafted for Daily Performance', 'body' => 'Every product in our catalog is vetted for build quality, long-term reliability, and clean industrial design.'],
                    ['heading' => 'Global Delivery & Support', 'body' => 'We deliver domestically and internationally with transparent taxes, tracked shipping, and encrypted Stripe checkout.'],
                ],
            ],
            'contact' => [
                'title' => 'Contact Support',
                'eyebrow' => 'Help Center',
                'summary' => 'Questions about an order, shipping rate, or warranty claim? Our team is here to help.',
                'sections' => [
                    ['heading' => 'Email Support', 'body' => 'Reach us anytime at support@lumen.store and include your order UUID for faster assistance.'],
                    ['heading' => 'Order Tracking', 'body' => 'Signed-in customers can view live order progress, payment status, and shipping details directly inside their dashboard.'],
                ],
            ],
            'privacy' => [
                'title' => 'Privacy Policy',
                'eyebrow' => 'Legal',
                'summary' => 'How we collect, protect, and use your personal information when you shop with us.',
                'sections' => [
                    ['heading' => 'Payment Security', 'body' => 'Card details are processed directly by Stripe over TLS encryption. We never store raw card numbers on our servers.'],
                    ['heading' => 'Data Usage', 'body' => 'We only store account, shipping address, and order history records required to fulfill your orders and support requests.'],
                ],
            ],
            'terms' => [
                'title' => 'Terms of Service',
                'eyebrow' => 'Legal',
                'summary' => 'The conditions governing purchases, shipping, cancellations, and returns on LUMEN.',
                'sections' => [
                    ['heading' => 'Orders & Pricing', 'body' => 'All prices, applicable taxes, and shipping charges are calculated server-side and confirmed before payment capture.'],
                    ['heading' => 'Cancellations & Returns', 'body' => 'Orders in Placed, Confirmed, or Processing status may be cancelled with automatic inventory restoration.'],
                ],
            ],
        ];

        abort_unless(array_key_exists($slug, $pages), 404);

        return Inertia::render('InfoPage', [
            'page' => $pages[$slug],
        ]);
    }
}
