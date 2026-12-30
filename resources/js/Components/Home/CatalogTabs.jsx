import React from 'react';

export default function CatalogTabs({ tabs, activeTab, counts, onChange }) {
    return (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar min-w-0 max-w-full bg-white dark:bg-[#151d38] border border-slate-200 dark:border-white/10 p-1.5 rounded-2xl shadow-sm">
            {tabs.map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => onChange(tab.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                        activeTab === tab.id
                            ? 'bg-indigo-600 text-white shadow-md'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                >
                    {tab.label}
                    <span
                        className={`ml-1.5 text-[10px] font-semibold ${
                            activeTab === tab.id ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'
                        }`}
                    >
                        {counts[tab.id]}
                    </span>
                </button>
            ))}
        </div>
    );
}
