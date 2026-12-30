import React from 'react';

export default function TrustFeature({ icon: Icon, title, desc }) {
    return (
        <div className="bg-slate-50 dark:bg-[#151d38] border border-slate-200 dark:border-white/10 p-6 rounded-3xl hover:border-indigo-500/30 transition group shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Icon className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-slate-900 dark:text-white text-base mb-1">{title}</h4>
            <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">{desc}</p>
        </div>
    );
}
