export default function DocumentUploader({
    label,
    name,
    accept = '.pdf,.jpg,.jpeg,.png',
    existingFileUrl = null,
    isDeleting = false,
    onDeleteToggle = null,
    disabled = false,
    disabledNote = null,
    requiredBadge = null,
    onChange,
    inputClassName = '',
    error = null,
}) {
    const hasExisting = Boolean(existingFileUrl);

    return (
        <div className={`rounded-2xl transition p-3.5 border ${
            disabled
                ? 'bg-slate-50/80 border-slate-200/80 opacity-60 dark:bg-slate-800/40 dark:border-white/5'
                : 'bg-white border-slate-200/90 shadow-2xs dark:bg-slate-900/60 dark:border-white/10'
        }`}>
            <div className="flex items-center justify-between gap-2 mb-1.5">
                <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {label} {requiredBadge && <span className="ml-1 text-[11px] font-bold text-amber-600 dark:text-amber-400">{requiredBadge}</span>}
                </label>
            </div>

            {hasExisting && !isDeleting && (
                <div className="flex items-center justify-between gap-2 mb-2 px-2.5 py-1.5 rounded-xl bg-blue-50/80 border border-blue-100 dark:bg-sky-950/40 dark:border-sky-800/40 text-xs">
                    <a
                        href={existingFileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#1976d2] dark:text-sky-400 hover:underline flex items-center gap-1.5 font-medium truncate"
                    >
                        <i className="bi bi-file-earmark-check-fill text-sm" />
                        <span>Lihat Berkas Terunggah</span>
                    </a>
                    {onDeleteToggle && (
                        <button
                            type="button"
                            onClick={() => onDeleteToggle(true)}
                            className="text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:text-rose-700 hover:underline flex items-center gap-1 cursor-pointer shrink-0"
                            title="Hapus berkas ini"
                        >
                            <i className="bi bi-trash" />
                            <span>Hapus Berkas</span>
                        </button>
                    )}
                </div>
            )}

            {isDeleting && (
                <div className="flex items-center justify-between gap-2 mb-2 px-2.5 py-1.5 rounded-xl bg-rose-50 border border-rose-200 dark:bg-rose-950/40 dark:border-rose-800/50 text-xs text-rose-600 dark:text-rose-300">
                    <span className="flex items-center gap-1.5 font-medium text-[11px]">
                        <i className="bi bi-exclamation-triangle-fill" />
                        Berkas akan dihapus permanen saat disimpan
                    </span>
                    {onDeleteToggle && (
                        <button
                            type="button"
                            onClick={() => onDeleteToggle(false)}
                            className="text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:underline cursor-pointer shrink-0"
                        >
                            Batal
                        </button>
                    )}
                </div>
            )}

            <input
                type="file"
                name={name}
                accept={accept}
                disabled={disabled}
                onChange={onChange}
                className={`w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none transition file:mr-3 file:rounded-lg file:border-0 file:bg-[#2196f3] file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white hover:file:bg-[#1976d2] dark:border-white/10 dark:bg-slate-900/40 dark:text-slate-200 ${
                    disabled
                        ? 'cursor-not-allowed bg-slate-100 text-slate-400 dark:bg-slate-800/60'
                        : 'focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15'
                } ${inputClassName}`}
            />

            {disabled && disabledNote && (
                <p className="mt-1.5 text-[11px] leading-tight text-slate-400 dark:text-slate-500 italic">
                    {disabledNote}
                </p>
            )}

            {error && <div className="mt-1 text-xs font-medium text-rose-500">{error}</div>}
        </div>
    );
}
