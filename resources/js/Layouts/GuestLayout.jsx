import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';
import { useTheme } from '@/hooks/ThemeContext';
import { Sun, Moon, ArrowLeft } from 'lucide-react';

export default function GuestLayout({ children }) {
    const { isDark, toggleTheme } = useTheme();

    return (
        <div className="relative flex min-h-screen flex-col items-center justify-center p-4 sm:p-6 bg-[#FFFFFF] dark:bg-[#0E1427] text-slate-900 dark:text-slate-100 transition-colors duration-200">
            {/* Top Bar with Home Link & Theme Toggle */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between max-w-5xl mx-auto">
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white transition px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131B35] backdrop-blur-md shadow-sm"
                >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Store</span>
                </Link>

                <button
                    onClick={toggleTheme}
                    className="p-2 rounded-xl border border-slate-200 dark:border-[#232F55] bg-slate-100 dark:bg-[#131B35] text-indigo-600 dark:text-amber-400 hover:bg-slate-200 dark:hover:bg-[#182348] hover:text-indigo-700 dark:hover:text-amber-300 transition shadow-sm"
                    title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                    aria-label="Toggle Theme"
                >
                    {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
            </div>

            <div className="mb-4 mt-12 sm:mt-0">
                <Link href="/">
                    <ApplicationLogo />
                </Link>
            </div>

            <div className="w-full overflow-hidden bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800/80 px-6 py-6 sm:px-8 sm:py-8 shadow-2xl sm:max-w-md rounded-3xl transition-colors">
                {children}
            </div>
        </div>
    );
}
