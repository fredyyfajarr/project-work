export default function StatCard({ icon = 'bi-people-fill', label = '-', value = 0, color = 'bg-[#2563eb]' }) {
    return (
        <div className="flex items-center gap-3.5 sm:gap-[18px] rounded-2xl sm:rounded-3xl bg-white p-4 sm:p-6 shadow-[0_4px_14px_rgba(0,0,0,0.05)] transition hover:-translate-y-1">
            <div className={`flex h-12 w-12 sm:h-[62px] sm:w-[62px] shrink-0 items-center justify-center rounded-2xl sm:rounded-[18px] text-xl sm:text-2xl text-white ${color}`}>
                <i className={`bi ${icon}`} />
            </div>
            <div className="min-w-0">
                <small className="text-slate-500 text-xs sm:text-sm block truncate">{label}</small>
                <h3 className="mb-0 text-xl sm:text-2xl font-bold text-slate-800 truncate">{value}</h3>
            </div>
        </div>
    );
}
