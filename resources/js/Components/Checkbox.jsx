export default function Checkbox({ className = '', ...props }) {
    return (
        <input
            {...props}
            type="checkbox"
            className={
                'rounded border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131B35] text-indigo-600 shadow-sm focus:ring-indigo-500 ' +
                className
            }
        />
    );
}
