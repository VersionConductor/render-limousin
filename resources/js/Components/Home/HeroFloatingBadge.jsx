import React from 'react';

export default function HeroFloatingBadge({ icon: Icon, label, value, className = '', iconClassName = '' }) {
    return (
        <div
            className={`absolute z-20 bg-white/90 dark:bg-[#0E1427]/90 backdrop-blur-md border border-slate-200 dark:border-white/10 p-2.5 sm:p-3 rounded-2xl shadow-xl flex items-center gap-2.5 ${className}`}
        >
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${iconClassName}`}>
                <Icon className="w-4 h-4" />
            </div>
            <div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">{label}</p>
                <p className="text-xs font-bold text-slate-900 dark:text-slate-200">{value}</p>
            </div>
        </div>
    );
}
