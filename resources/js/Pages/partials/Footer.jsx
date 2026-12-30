import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Sparkles, ShieldCheck, Truck, Headphones, Lock } from 'lucide-react';
import { TbBrandFacebook } from 'react-icons/tb';
import { LiaYoutube } from 'react-icons/lia';
import { FaInstagram } from 'react-icons/fa';
import { FiTwitter } from 'react-icons/fi';
import ApplicationLogo from '@/Components/ApplicationLogo';

function Footer() {
    const { props } = usePage();
    const siteName = props?.branding?.site_name || props?.branding?.app_name || 'Limousine';

    return (
        <footer className="bg-slate-100 dark:bg-[#070a10] border-t border-slate-200 dark:border-slate-800/80 pt-16 pb-12 text-slate-600 dark:text-slate-400 text-xs transition-colors">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-200 dark:border-slate-800/80">
                    {/* Col 1: Brand Info */}
                    <div className="sm:col-span-2 space-y-4">
                        <Link href="/" className="flex shrink-0 items-center" aria-label="Home">
                            <ApplicationLogo />
                        </Link>
                        <p className="text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm text-xs">
                            Redefining modern e-commerce with precision electronics, luxury wearables, and future-ready techwear. Handcrafted for tomorrow's innovators.
                        </p>
                        <div className="flex items-center gap-3 pt-2">
                            {[
                                { Icon: FiTwitter, href: 'https://twitter.com', label: 'Twitter' },
                                { Icon: TbBrandFacebook, href: 'https://facebook.com', label: 'Facebook' },
                                { Icon: FaInstagram, href: 'https://instagram.com', label: 'Instagram' },
                                { Icon: LiaYoutube, href: 'https://youtube.com', label: 'YouTube' },
                            ].map(({ Icon, href, label }, i) => (
                                <a
                                    key={i}
                                    href={href}
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label={label}
                                    className="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700 transition shadow-sm"
                                >
                                    <Icon className="w-4 h-4" />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Col 2: Shop Links */}
                    <div className="space-y-3">
                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">Shop Collections</h4>
                        <ul className="space-y-2">
                            <li>
                                <Link href="/shopall" className="hover:text-indigo-600 dark:hover:text-white transition">
                                    All Products
                                </Link>
                            </li>
                            <li>
                                <Link href="/shopall?sort=new" className="hover:text-indigo-600 dark:hover:text-white transition">
                                    New Arrivals
                                </Link>
                            </li>
                            <li>
                                <Link href="/shopall?sort=popular" className="hover:text-indigo-600 dark:hover:text-white transition">
                                    Best Sellers
                                </Link>
                            </li>
                            <li>
                                <Link href="/shopall?sale=1" className="hover:text-indigo-600 dark:hover:text-white transition text-pink-600 dark:text-pink-400 font-semibold">
                                    Flash Sale & Deals
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Col 3: Customer Support */}
                    <div className="space-y-3">
                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">Customer Support</h4>
                        <ul className="space-y-2">
                            <li>
                                <Link href="/dashboard/orders" className="hover:text-indigo-600 dark:hover:text-white transition">
                                    Order Tracking
                                </Link>
                            </li>
                            <li>
                                <Link href="/dashboard/addresses" className="hover:text-indigo-600 dark:hover:text-white transition">
                                    Shipping Addresses
                                </Link>
                            </li>
                            <li>
                                <Link href="/dashboard/wishlist" className="hover:text-indigo-600 dark:hover:text-white transition">
                                    Saved Wishlist
                                </Link>
                            </li>
                            <li>
                                <Link href="/dashboard" className="hover:text-indigo-600 dark:hover:text-white transition">
                                    Customer Dashboard
                                </Link>
                            </li>
                            <li>
                                <Link href="/contact" className="hover:text-indigo-600 dark:hover:text-white transition">
                                    Contact Support
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Col 4: Company & Legal */}
                    <div className="space-y-3">
                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">Company & Legal</h4>
                        <ul className="space-y-2">
                            <li>
                                <Link href="/about" className="hover:text-indigo-600 dark:hover:text-white transition">
                                    About Us
                                </Link>
                            </li>
                            <li>
                                <Link href="/privacy" className="hover:text-indigo-600 dark:hover:text-white transition">
                                    Privacy Policy
                                </Link>
                            </li>
                            <li>
                                <Link href="/terms" className="hover:text-indigo-600 dark:hover:text-white transition">
                                    Terms of Service
                                </Link>
                            </li>
                            <li className="flex items-center gap-1.5 pt-1 text-slate-500 dark:text-slate-400">
                                <Lock className="w-3.5 h-3.5 text-emerald-500" />
                                <span>Stripe Encrypted Checkout</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 text-[11px]">
                    <p>© {new Date().getFullYear()} {siteName}. All rights reserved.</p>
                    <div className="flex items-center gap-6">
                        <span className="flex items-center gap-1">
                            <Lock className="w-3 h-3 text-emerald-500" />
                            <span>SSL Secure Verified</span>
                        </span>
                        <span>Stripe Payment Protected</span>
                    </div>
                </div>
            </div>
        </footer>
    );
}

export default React.memo(Footer);
