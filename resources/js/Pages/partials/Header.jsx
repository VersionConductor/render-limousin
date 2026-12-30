import CurrencyDropdown from '@/Components/CurrencyDropdown';
/* global route */
import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import { useCart } from '@/hooks/CartContext';
import { useWishlist } from '@/hooks/WishlistContext';
import { useTheme } from '@/hooks/ThemeContext';
import { Link, router, usePage } from '@inertiajs/react';
import {
    Heart,
    Menu,
    Search,
    ShoppingBag,
    User,
    X,
    ChevronRight,
    Sun,
    Moon,
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo } from 'react';

// Resolve a Laravel (Ziggy) route name, but never crash the whole page if the name is missing.
const safeRoute = (name, params = {}, fallback = '/') => {
    try {
        if (typeof route === 'function') {
            const ziggy = route();
            if (ziggy && typeof ziggy.has === 'function' && !ziggy.has(name)) {
                if (import.meta.env.DEV) {
                    console.warn(`[Header] Missing Laravel route "${name}", using fallback "${fallback}"`);
                }
                return fallback;
            }
            return route(name, params, false); // `false` returns a clean relative path like "/shopall"
        }
    } catch (error) {
        if (import.meta.env.DEV) {
            console.warn(`[Header] Route error for "${name}":`, error);
        }
    }
    return fallback;
};

// Same look for every round icon button in the bar, in both themes.
const ICON_BUTTON =
    'relative inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-100 p-2.5 text-slate-600 transition hover:border-slate-300 hover:bg-slate-200/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-white/10 dark:bg-[#151d38] dark:text-slate-300 dark:hover:border-white/20 dark:hover:bg-[#1b2547]';

const BADGE_BASE =
    'absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white px-1 text-[10px] font-bold text-white shadow-lg dark:border-[#0E1427]';

function Header({
    setIsMobileMenuOpen,
    isMobileMenuOpen,
    setIsSearchOpen,
    setSelectedCategory,
    setIsCartOpen,
    setIsWishlistOpen,
    selectedCategory,
    wishlist: propWishlist,
    cart: propCart
}) {
    const { props, url: currentUrl } = usePage();
    const user = props.auth?.user;
    const { cart: contextCart, refreshCart, cartCount } = useCart();
    const { wishlist: contextWishlist } = useWishlist();
    const { toggleTheme, isDark } = useTheme();

    const routes = useMemo(
        () => ({
            shop: safeRoute('lument.shop', {}, '/shopall'),
            dashboard: safeRoute('dashboard.index', {}, '/dashboard'),
            profile: safeRoute('dashboard.profile.edit', {}, '/dashboard/profile'),
            orders: safeRoute('dashboard.orders', {}, '/dashboard/orders'),
            verify: safeRoute('verification.notice', {}, '/email/verify'),
            login: safeRoute('login', {}, '/login'),
            register: safeRoute('register', {}, '/register'),
            logout: safeRoute('logout', {}, '/logout'),
        }),
        [currentUrl]
    );

    const navLinks = useMemo(
        () => [
            { name: 'Shop All', href: routes.shop },
            { name: 'New Arrivals', href: `${routes.shop}?sort=new`, badge: 'New' },
            { name: 'Best Sellers', href: `${routes.shop}?sort=popular` },
            { name: 'Sale & Offers', href: `${routes.shop}?sale=1`, highlight: true },
        ],
        [routes.shop]
    );

    // A link is active when the path matches and its sort/sale filter matches the current page.
    const isLinkActive = useCallback(
        (href) => {
            try {
                const target = new URL(href, 'http://local');
                const current = new URL(currentUrl || '/', 'http://local');
                const clean = (p) => p.replace(/\/+$/, '') || '/';
                if (clean(target.pathname) !== clean(current.pathname)) return false;
                return ['sort', 'sale'].every(
                    (key) => target.searchParams.get(key) === current.searchParams.get(key)
                );
            } catch (error) {
                return false;
            }
        },
        [currentUrl]
    );

    const cart = propCart ?? contextCart;
    const wishlist = propWishlist ?? contextWishlist;
    const totalCartItems = contextCart?.cart_items_count ?? 0;
    // const totalCartItems = cart?.cart_items_count ?? cart?.items?.length ?? cartCount ?? 0;
    const wishlistCount = wishlist?.length ?? 0;

    const displayName = user
        ? user.name || `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email
        : '';

    const closeMenu = useCallback(() => setIsMobileMenuOpen?.(false), [setIsMobileMenuOpen]);
    const openSearch = () => setIsSearchOpen?.(true);

    const openCart = () => {
        if (setIsCartOpen) setIsCartOpen(true);
        else router.visit(routes.cart);
    };

    const openWishlist = () => {
        if (setIsWishlistOpen) setIsWishlistOpen(true);
        else if (setSelectedCategory) setSelectedCategory(selectedCategory === 'wishlist' ? 'all' : 'wishlist');
        else router.visit(routes.wishlist);
    };

    // Mobile drawer: lock page scroll, close on Escape, on desktop resize, and after any navigation.
    useEffect(() => {
        if (!isMobileMenuOpen) return undefined;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const onKeyDown = (event) => {
            if (event.key === 'Escape') closeMenu();
        };
        const onResize = () => {
            if (window.innerWidth >= 1024) closeMenu();
        };

        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('resize', onResize);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('resize', onResize);
        };
    }, [isMobileMenuOpen, closeMenu]);

    useEffect(() => router.on('navigate', closeMenu), [closeMenu]);

    return (
        <>
            <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl transition-colors duration-200 dark:border-white/10 dark:bg-[#0E1427]/95">
                <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 md:gap-4 lg:px-8">
                    {/* Mobile menu button + logo */}
                    <div className="flex shrink-0 items-center gap-1">
                        <button
                            type="button"
                            onClick={() => setIsMobileMenuOpen?.(true)}
                            className="rounded-xl p-2 text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-300 dark:hover:bg-white/5 lg:hidden"
                            aria-label="Open mobile menu"
                            aria-expanded={Boolean(isMobileMenuOpen)}
                        >
                            <Menu className="h-6 w-6" />
                        </button>

                        <Link href="/" className="flex shrink-0 items-center" aria-label="Home">
                            <ApplicationLogo />
                        </Link>
                    </div>

                    {/* Center navigation (desktop) */}
                    <nav className="hidden shrink-0 items-center gap-6 lg:flex xl:gap-8" aria-label="Main">
                        {navLinks.map((link) => {
                            const active = isLinkActive(link.href);
                            return (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    aria-current={active ? 'page' : undefined}
                                    className={`relative whitespace-nowrap text-sm font-semibold transition-colors after:absolute after:-bottom-2 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-current after:transition-opacity ${
                                        active ? 'after:opacity-100' : 'after:opacity-0 hover:after:opacity-40'
                                    } ${
                                        link.highlight
                                            ? 'font-bold text-pink-600 dark:text-pink-400'
                                            : active
                                            ? 'text-indigo-600 dark:text-white'
                                            : 'text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-white'
                                    }`}
                                >
                                    {link.name}
                                    {link.badge && (
                                        <span className="ml-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                                            {link.badge}
                                        </span>
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Search trigger */}
                    <div className="mx-2 hidden min-w-0 max-w-md flex-1 md:flex lg:mx-4">
                        <button
                            type="button"
                            onClick={openSearch}
                            className="group flex w-full min-w-0 items-center gap-3 rounded-2xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm text-slate-500 transition-all hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-white/10 dark:bg-[#151d38] dark:text-slate-400 dark:hover:border-white/20"
                            aria-label="Search products"
                        >
                            <Search className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-indigo-500" />
                            <span className="truncate">Search...</span>
                        </button>
                    </div>

                    {/* Right action icons */}
                    <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                        {/* Mobile search */}
                        <button
                            type="button"
                            onClick={openSearch}
                            className="rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-300 dark:hover:bg-white/5 md:hidden"
                            aria-label="Search"
                        >
                            <Search className="h-5 w-5" />
                        </button>

                        {/* Theme toggle (on phones it lives in the drawer) */}
                        <CurrencyDropdown />
                        <button
                            type="button"
                            onClick={toggleTheme}
                            className={`${ICON_BUTTON} hidden text-indigo-600 hover:text-indigo-700 dark:text-amber-400 dark:hover:text-amber-300 sm:inline-flex`}
                            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                        >
                            {isDark ? (
                                <Sun className="h-5 w-5 transition-transform duration-300 hover:rotate-45" />
                            ) : (
                                <Moon className="h-5 w-5 transition-transform duration-300 hover:-rotate-12" />
                            )}
                        </button>

                        {/* Wishlist */}
                        <button
                            type="button"
                            onClick={openWishlist}
                            className={`${ICON_BUTTON} group hover:text-pink-500`}
                            aria-label={`View wishlist (${wishlistCount} items)`}
                        >
                            <Heart
                                className={`h-5 w-5 transition-transform group-hover:scale-110 ${
                                    wishlistCount > 0 ? 'fill-pink-500 text-pink-500' : ''
                                }`}
                            />
                            {wishlistCount > 0 && (
                                <span className={`${BADGE_BASE} bg-gradient-to-r from-pink-500 to-rose-500`}>
                                    {wishlistCount}
                                </span>
                            )}
                        </button>

                        {/* Cart */}
                        <button
                            type="button"
                            onClick={openCart}
                            className={`${ICON_BUTTON} text-slate-700 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400`}
                            aria-label={`View shopping cart (${totalCartItems} items)`}
                        >
                            <ShoppingBag className="h-5 w-5" />
                            {totalCartItems > 0 && (
                                <span className={`${BADGE_BASE} bg-gradient-to-r from-indigo-500 to-purple-600`}>
                                    {totalCartItems}
                                </span>
                            )}
                            <span className="hidden pr-1 text-xs font-bold xl:inline">Cart</span>
                        </button>

                        {/* Account dropdown (desktop / tablet) */}
                        <div className="hidden items-center border-l border-slate-200 pl-2 dark:border-white/10 sm:flex">
                            <Dropdown>
                                <Dropdown.Trigger>
                                    <button
                                        type="button"
                                        className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 text-slate-700 transition hover:border-indigo-500 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-white/10 dark:bg-[#151d38] dark:text-slate-300 dark:hover:text-white"
                                        aria-label="Account menu"
                                    >
                                        <User className="h-4 w-4" />
                                    </button>
                                </Dropdown.Trigger>

                                <Dropdown.Content contentClasses="py-1 bg-white dark:bg-[#151d38]">
                                    {user ? (
                                        <>
                                            <div className="border-b border-slate-200 px-4 py-2 dark:border-white/10">
                                                <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                                                    {displayName}
                                                </p>
                                                <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                                                    {user.email}
                                                </p>
                                            </div>
                                            {!user.email_verified_at && (
                                                <Dropdown.Link
                                                    className="font-semibold !text-amber-600 dark:!text-amber-400"
                                                    href={routes.verify}
                                                >
                                                    Verify Email
                                                </Dropdown.Link>
                                            )}
                                            <Dropdown.Link href={routes.dashboard}>Dashboard</Dropdown.Link>
                                            <Dropdown.Link href={routes.profile}>Profile</Dropdown.Link>
                                            <Dropdown.Link href={routes.orders}>Orders</Dropdown.Link>
                                            <Dropdown.Link
                                                className="!text-red-600 hover:!text-red-700 dark:!text-red-400 dark:hover:!text-red-300"
                                                href={routes.logout}
                                                method="post"
                                                as="button"
                                            >
                                                Log Out
                                            </Dropdown.Link>
                                        </>
                                    ) : (
                                        <>
                                            <Dropdown.Link href={routes.login}>Log In</Dropdown.Link>
                                            <Dropdown.Link href={routes.register}>Register</Dropdown.Link>
                                        </>
                                    )}
                                </Dropdown.Content>
                            </Dropdown>
                        </div>
                    </div>
                </div>
            </header>

            {/* Mobile drawer */}
            {isMobileMenuOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
                    {/* Backdrop */}
                    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={closeMenu} aria-hidden="true" />

                    {/* Drawer panel */}
                    <div className="relative z-10 flex h-full w-full max-w-xs flex-1 flex-col justify-between overflow-y-auto border-r border-slate-200 bg-white p-6 shadow-2xl transition-colors dark:border-white/10 dark:bg-[#0E1427]">
                        <div>
                            {/* Drawer header */}
                            <div className="flex items-center justify-between border-b border-slate-200 pb-5 dark:border-white/10">
                                <Link href="/" onClick={closeMenu} className="flex items-center" aria-label="Home">
                                    <ApplicationLogo markClassName="h-9 w-9" />
                                </Link>
                                <button
                                    type="button"
                                    onClick={closeMenu}
                                    className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/5"
                                    aria-label="Close menu"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            {/* Quick actions */}
                            <div className="mt-4 grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        closeMenu();
                                        openSearch();
                                    }}
                                    className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 p-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
                                >
                                    <Search className="h-4 w-4 text-indigo-500" />
                                    <span>Search</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        closeMenu();
                                        openWishlist();
                                    }}
                                    className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 p-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
                                >
                                    <Heart
                                        className={`h-4 w-4 ${
                                            wishlistCount > 0 ? 'fill-pink-500 text-pink-500' : 'text-pink-400'
                                        }`}
                                    />
                                    <span>Wishlist ({wishlistCount})</span>
                                </button>
                            </div>

                            {/* Navigation links */}
                            <nav className="mt-6 space-y-1" aria-label="Mobile">
                                {navLinks.map((link) => {
                                    const active = isLinkActive(link.href);
                                    return (
                                        <Link
                                            key={link.name}
                                            href={link.href}
                                            onClick={closeMenu}
                                            aria-current={active ? 'page' : undefined}
                                            className={`group flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition ${
                                                active
                                                    ? 'bg-indigo-50 text-indigo-600 dark:bg-white/10 dark:text-white'
                                                    : link.highlight
                                                    ? 'text-pink-600 hover:bg-slate-100 dark:text-pink-400 dark:hover:bg-white/5'
                                                    : 'text-slate-700 hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white'
                                            }`}
                                        >
                                            <span className="flex items-center gap-2">
                                                {link.name}
                                                {link.badge && (
                                                    <span className="rounded-full border border-indigo-500/30 bg-indigo-500/15 px-1.5 py-0.5 text-[9px] font-bold text-indigo-600 dark:text-indigo-400">
                                                        {link.badge}
                                                    </span>
                                                )}
                                            </span>
                                            <ChevronRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5" />
                                        </Link>
                                    );
                                })}
                            </nav>
                        </div>

                        {/* Drawer footer: theme + account */}
                        <div className="mt-6 space-y-3 border-t border-slate-200 pt-5 dark:border-white/10">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Appearance</span>
                                <CurrencyDropdown />
                        <button
                                    type="button"
                                    onClick={toggleTheme}
                                    className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
                                >
                                    {isDark ? (
                                        <Sun className="h-3.5 w-3.5 text-amber-400" />
                                    ) : (
                                        <Moon className="h-3.5 w-3.5 text-indigo-500" />
                                    )}
                                    <span>{isDark ? 'Light mode' : 'Dark mode'}</span>
                                </button>
                            </div>

                            {user ? (
                                <div className="space-y-2">
                                    <Link
                                        href={routes.dashboard}
                                        onClick={closeMenu}
                                        className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-slate-100 dark:hover:bg-white/5"
                                    >
                                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
                                            <User className="h-4 w-4" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                                                {displayName}
                                            </p>
                                            <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                                Go to Dashboard &rarr;
                                            </p>
                                        </div>
                                    </Link>
                                    {!user.email_verified_at && (
                                        <Link
                                            href={routes.verify}
                                            onClick={closeMenu}
                                            className="block w-full rounded-xl border border-amber-300 bg-amber-50 py-2 text-center text-xs font-bold text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-300"
                                        >
                                            Verify Email Address
                                        </Link>
                                    )}
                                    <Link
                                        href={routes.logout}
                                        method="post"
                                        as="button"
                                        onClick={closeMenu}
                                        className="w-full py-2 text-center text-xs font-bold text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                                    >
                                        Log Out
                                    </Link>
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 gap-2">
                                    <Link
                                        href={routes.login}
                                        onClick={closeMenu}
                                        className="w-full rounded-xl border border-slate-300 py-2 text-center text-xs font-bold text-slate-800 transition hover:bg-slate-100 dark:border-white/15 dark:text-white dark:hover:bg-white/5"
                                    >
                                        Log In
                                    </Link>
                                    <Link
                                        href={routes.register}
                                        onClick={closeMenu}
                                        className="w-full rounded-xl bg-indigo-600 py-2 text-center text-xs font-bold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-500"
                                    >
                                        Register
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default React.memo(Header);
