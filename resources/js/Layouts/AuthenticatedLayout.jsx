import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import { useSidebar } from '@/hooks/SidebarContext';
import { useTheme } from '@/hooks/ThemeContext';
import { toast } from '@/utils/sweetalert';
import { Link, router, usePage } from '@inertiajs/react';
import { User, Sun, Moon, AlertTriangle } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function AuthenticatedLayout({ header, children }) {
    const { auth, flash } = usePage().props;
    const user = auth?.user;
    const { isDark, toggleTheme } = useTheme();

    const [showingNavigationDropdown, setShowingNavigationDropdown] = useState(false);
    const [resendingEmail, setResendingEmail] = useState(false);
    const { setMobileOpen } = useSidebar();

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
        if (flash?.warning) toast.warning(flash.warning);
        if (flash?.info) toast.info(flash.info);
    }, [flash]);

    return (
        <div className="min-h-screen bg-[#FFFFFF] text-slate-900 dark:bg-[#0E1427] dark:text-slate-100 transition-colors duration-200">
            <nav className="border-b border-slate-200 dark:border-slate-800/80 bg-white/95 dark:bg-[#0E1427]/95 backdrop-blur-xl sticky top-0 z-40">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 justify-between">
                        <div className="flex">
                            <div className="flex shrink-0 items-center">
                                <Link href="/">
                                    <ApplicationLogo className="block h-9 w-auto fill-current text-slate-800 dark:text-white" />
                                </Link>
                            </div>
                        </div>

                        <div className="hidden sm:ms-6 sm:flex sm:items-center gap-3">
                            {/* Theme Toggle */}
                            <button
                                onClick={toggleTheme}
                                className="p-2 rounded-xl bg-slate-100 dark:bg-[#131B35] border border-slate-200 dark:border-[#232F55] text-indigo-600 dark:text-amber-400 hover:bg-slate-200 dark:hover:bg-[#182348] hover:text-indigo-700 dark:hover:text-amber-300 shadow-sm transition-all"
                                title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                                aria-label="Toggle theme"
                            >
                                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                            </button>

                            <div className="relative ms-3">
                                <Dropdown>
                                    <Dropdown.Trigger>
                                        <span className="inline-flex rounded-md">
                                            <button
                                                type="button"
                                                className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-[#131B35] backdrop-blur-xl px-3 py-2 text-sm font-medium leading-4 text-slate-700 dark:text-gray-200 transition duration-150 ease-in-out hover:text-indigo-600 dark:hover:text-white focus:outline-none shadow-sm"
                                            >
                                                <User className="h-4 w-4 mr-1.5 text-slate-500" />
                                                <span className='text-xs font-semibold'>{user?.first_name || user?.name}</span>
                                                <svg
                                                    className="-me-0.5 ms-2 h-4 w-4 text-slate-400"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    viewBox="0 0 20 20"
                                                    fill="currentColor"
                                                >
                                                    <path
                                                        fillRule="evenodd"
                                                        d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                                        clipRule="evenodd"
                                                    />
                                                </svg>
                                            </button>
                                        </span>
                                    </Dropdown.Trigger>

                                    <Dropdown.Content>
                                        <Dropdown.Link
                                            className='hover:bg-slate-100 dark:hover:bg-slate-800 focus:bg-slate-100 dark:focus:bg-slate-800 text-slate-800 dark:text-white font-medium'
                                            href={route('dashboard.index')}
                                        >
                                            Dashboard
                                        </Dropdown.Link>
                                        <Dropdown.Link
                                            className='hover:bg-slate-100 dark:hover:bg-slate-800 focus:bg-slate-100 dark:focus:bg-slate-800 text-slate-800 dark:text-white font-medium'
                                            href={route('dashboard.profile.edit')}
                                        >
                                            Profile
                                        </Dropdown.Link>
                                        <Dropdown.Link
                                            href={route('logout')}
                                            className="text-red-500 hover:text-red-600 font-medium"
                                            method="post"
                                            as="button"
                                        >
                                            Log Out
                                        </Dropdown.Link>
                                    </Dropdown.Content>
                                </Dropdown>
                            </div>

                             <button
                                onClick={() => setMobileOpen(true)}
                                aria-label="Open navigation"
                                className="lg:hidden p-2.5 rounded-xl bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white transition shadow-sm"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                            </button>
                        </div>


                            <div className="-me-2 flex gap-2 items-center sm:hidden">
                                <button
                                    onClick={toggleTheme}
                                    className="p-2 rounded-xl bg-slate-100 dark:bg-[#131B35] border border-slate-200 dark:border-[#232F55] text-indigo-600 dark:text-amber-400 hover:bg-slate-200 dark:hover:bg-[#182348] transition shadow-sm"
                                    aria-label="Toggle theme"
                                >
                                    {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                                </button>

                                <button
                                    onClick={() =>
                                        setShowingNavigationDropdown(
                                            (previousState) => !previousState,
                                        )
                                    }
                                    className="inline-flex items-center justify-center bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800 rounded-xl p-2 text-slate-600 dark:text-gray-300 transition shadow-sm"
                                >
                                    <User className={`inline-flex h-4 w-4`} />
                                </button>

                            <button
                                onClick={() => setMobileOpen(true)}
                                aria-label="Open navigation"
                                className="inline-flex p-2.5 rounded-xl bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white transition shadow-sm"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                            </button>
                            </div>

                    </div>
                </div>

                <div
                    className={`${(showingNavigationDropdown ? 'block' : 'hidden') + ' sm:hidden'} bg-white dark:bg-[#131B35] border-b border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white`}
                >
                    

                    <div className="border-t border-slate-200 dark:border-slate-800 pb-1 pt-4">
                        <div className="px-4">
                            <div className="text-base font-medium text-slate-900 dark:text-white">
                                {user?.name || `${user?.first_name ?? ''} ${user?.last_name ?? ''}`.trim()}
                            </div>
                            <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                {user?.email}
                            </div>
                        </div>

                        <div className="mt-3 space-y-1">
                            <div className="space-y-1 pb-3 pt-2">
                                <ResponsiveNavLink
                                    href={route('dashboard.index')}
                                    active={route().current('dashboard.index')}
                                >
                                    Dashboard
                                </ResponsiveNavLink>
                            </div>
                            <ResponsiveNavLink 
                                href={route('dashboard.profile.edit')}
                                active={route().current('dashboard.profile.edit')}
                            >
                                Profile
                            </ResponsiveNavLink>
                            <ResponsiveNavLink
                                method="post"
                                className="text-red-500 hover:text-red-600"
                                href={route('logout')}
                                as="button"
                            >
                                Log Out
                            </ResponsiveNavLink>
                        </div>
                    </div>
                </div>
            </nav>

            {header && (
                <header className="bg-white dark:bg-[#0E1427] border-b border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                        {header}
                    </div>
                </header>
            )}

            <div className="min-h-screen bg-[#FFFFFF] dark:bg-[#0E1427] text-slate-900 dark:text-slate-100 selection:bg-indigo-500 selection:text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    {user && !user.email_verified_at && (
                        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200 shadow-sm">
                            <div className="flex items-start sm:items-center gap-2.5">
                                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5 sm:mt-0" />
                                <span>
                                    Your email address (<strong className="font-semibold">{user.email}</strong>) is not verified. Verify it to unlock Dashboard, Orders, Wishlist, and Checkout.
                                </span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                <button
                                    type="button"
                                    disabled={resendingEmail}
                                    onClick={() =>
                                        router.post(
                                            route('verification.send'),
                                            {},
                                            {
                                                preserveScroll: true,
                                                onStart: () => setResendingEmail(true),
                                                onFinish: () => setResendingEmail(false),
                                            },
                                        )
                                    }
                                    className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold transition disabled:opacity-50"
                                >
                                    {resendingEmail ? 'Sending...' : 'Resend Link'}
                                </button>
                                <Link
                                    href={route('verification.notice')}
                                    className="px-3 py-1.5 rounded-xl border border-amber-300 dark:border-amber-500/40 font-semibold hover:bg-amber-100 dark:hover:bg-amber-500/20 transition"
                                >
                                    Verify Page
                                </Link>
                            </div>
                        </div>
                    )}
                    {children}
                </div>
            </div>

            
        </div>
    );
}
