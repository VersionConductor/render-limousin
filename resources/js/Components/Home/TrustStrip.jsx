import React from 'react';
import { Headphones, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import TrustFeature from '@/Components/Home/TrustFeature';

const FEATURES = [
    {
        icon: Truck,
        title: 'Free Worldwide Shipping',
        desc: 'On all orders above $150 with live GPS tracking.',
    },
    {
        icon: ShieldCheck,
        title: '2-Year Hardware Shield',
        desc: 'Comprehensive coverage against internal manufacturing defects.',
    },
    {
        icon: RotateCcw,
        title: '30-Day Hassle Returns',
        desc: 'Instant return and replacement guarantees.',
    },
    {
        icon: Headphones,
        title: '24/7 Dedicated Concierge',
        desc: 'Direct live chat support with real technical specialists.',
    },
];

export default function TrustStrip() {
    return (
        <section className="py-16 bg-white dark:bg-[#0E1427] border-t border-slate-200 dark:border-white/10 transition-colors">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {FEATURES.map((feature) => (
                        <TrustFeature key={feature.title} {...feature} />
                    ))}
                </div>
            </div>
        </section>
    );
}
