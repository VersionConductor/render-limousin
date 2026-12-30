import { Link } from '@inertiajs/react';

export default function ResponsiveNavLink({
    active = false,
    className = '',
    children,
    ...props
}) {
    return (
        <Link
            {...props}
            className={`flex w-full items-start border-l-4 py-2 pe-4 ps-3 ${
                active
                    ? 'border-indigo-400 bg-indigo-800 text-gray-200 focus:border-indigo-800 focus:bg-indigo-700 focus:text-gray-200'
                    : 'border-transparent text-gray-200 hover:border-gray-300 hover:bg-slate-800/60 hover:text-gray-300 focus:border-gray-400 focus:bg-slate-700 focus:text-gray-300'
            } text-base font-medium transition duration-150 ease-in-out focus:outline-none ${className}`}
        >
            {children}
        </Link>
    );
}
