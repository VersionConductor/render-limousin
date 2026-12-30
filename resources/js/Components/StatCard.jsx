function StatCard({ label, value, color = 'text-slate-900 dark:text-white', icon: Icon, accent }) {
    return (
        <div className={`relative bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800/80 shadow-sm rounded-2xl p-5 backdrop-blur-xl overflow-hidden transition-colors`}>
            <div className={`absolute top-0 right-0 w-24 h-24 rounded-full opacity-10 -mr-8 -mt-8 ${accent ?? 'bg-indigo-500'}`} />
            <div className="flex items-start justify-between">
                <div className="space-y-1">
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{label}</p>
                    <p className={`text-2xl font-black ${color}`}>{value}</p>
                </div>
                {Icon && (
                    <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-[#1A2548] border border-slate-200 dark:border-[#2A3766]">
                        <Icon className={`w-4 h-4 ${color}`} />
                    </div>
                )}
            </div>
        </div>
    );
}

export default StatCard;