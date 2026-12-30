import { useSidebar } from '@/hooks/SidebarContext';
import { Link } from '@inertiajs/react';
import { LogOut, ShoppingBag, User, LayoutDashboard, Package, MapPin, Heart, X } from 'lucide-react';
import React from 'react'

function Sidebar({
    mobile = false,
    user,
    orders,
}) {
    const NAV_ITEMS = [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard, href: `${route('dashboard.index')}` },
        { id: 'orders', label: 'My Orders', icon: Package, href: `${route('dashboard.orders')}` },
        { id: 'addresses', label: 'Addresses', icon: MapPin, href: `${route('dashboard.address')}` },
        { id: 'wishlist', label: 'Wishlist', icon: Heart, href: `${route('dashboard.wishlist')}` },
        { id: 'profile', label: 'Profile', icon: User, href: `${route('dashboard.profile.edit')}` },
    ];

    const { activeSection, setActiveSection, sidebarOpen, setSidebarOpen } = useSidebar();

    return (
        <>
            <div className={`flex flex-col h-full ${mobile ? '' : ''}`}>
                {/* User Profile Header */}
                <div className="p-5 border-b border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-indigo-600/10 dark:bg-indigo-600/20 border border-indigo-500/20 dark:border-indigo-500/30 flex items-center justify-center shrink-0">
                            <User className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                {user?.first_name ? `${user.first_name} ${user.last_name ?? ''}`.trim() : user?.name ?? 'User'}
                            </p>
                            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-3 space-y-1">
                    {NAV_ITEMS.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeSection === item.id;

                        if (item.href) {
                            return (
                                <Link
                                    key={item.id}
                                    href={item.href}
                                    onClick={() => { setActiveSection(item.id); setSidebarOpen(false); }}
                                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${isActive
                                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                                            : 'text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                                        }`}
                                >
                                    <Icon className="w-4 h-4" />
                                    <span>{item.label}</span>
                                </Link>
                            );
                        }

                        return (
                            <button
                                key={item.id}
                                onClick={() => { setActiveSection(item.id); setSidebarOpen(false); }}
                                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${isActive
                                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                                    : 'text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                                    }`}
                            >
                                <Icon className="w-4 h-4" />
                                <span>{item.label}</span>
                                {item.id === 'orders' && orders.length > 0 && (
                                    <span className={`ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-md ${isActive ? 'bg-indigo-500/40 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}>
                                        {orders.length}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </nav>

                {/* Bottom Links */}
                <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-1">
                    <Link
                        href={typeof route === 'function' ? route('lument.shop') : '/shopall'}
                        className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 transition"
                    >
                        <ShoppingBag className="w-4 h-4" />
                        <span>Shop Catalog</span>
                    </Link>
                    <Link
                        href={typeof route === 'function' ? route('logout') : '/logout'}
                        method="post"
                        as="button"
                        className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-500 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-300 hover:bg-rose-500/10 transition"
                    >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                    </Link>
                </div>
            </div>
            {/* Mobile Sidebar Drawer */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-50 lg:hidden flex">
                    <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={() => setSidebarOpen(false)} />
                    <div className="relative w-72 bg-white dark:bg-[#131B35] border-r border-slate-200 dark:border-slate-800 h-full flex flex-col shadow-2xl">
                        <div className="flex justify-end p-3 border-b border-slate-200 dark:border-slate-800">
                            <button onClick={() => setSidebarOpen(false)} className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto">
                            <Sidebar mobile />
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

export default Sidebar