import { useEffect, useMemo, useRef, useState } from 'react';

/**
 * Live-search combobox dropdown untuk memilih mahasiswa berdasarkan Nama atau NIM.
 */
export default function MahasiswaSelect({
    options = [],
    value = '',
    onChange,
    placeholder = 'Ketik nama atau NIM mahasiswa...',
    required = false,
    disabled = false,
    showExtra = false,
    className = '',
}) {
    const list = Array.isArray(options) ? options : [];
    const containerRef = useRef(null);
    const inputRef = useRef(null);

    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [highlightIndex, setHighlightIndex] = useState(0);

    const selectedItem = useMemo(
        () => list.find((m) => String(m.idMahasiswa) === String(value)) || null,
        [list, value]
    );

    const filteredOptions = useMemo(() => {
        const needle = query.trim().toLowerCase();
        if (!needle) return list.slice(0, 80);
        const tokens = needle.split(/\s+/).filter(Boolean);
        return list.filter((m) => {
            const haystack = `${m.nim || ''} ${m.nama || ''} ${m.jurusan || ''} ${m.jalurMasuk || ''}`.toLowerCase();
            return tokens.every((t) => haystack.includes(t));
        }).slice(0, 80);
    }, [list, query]);

    useEffect(() => {
        setHighlightIndex(0);
    }, [query, isOpen]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setIsOpen(false);
                setQuery('');
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const openDropdown = () => {
        if (disabled) return;
        setIsOpen(true);
        setQuery('');
        setTimeout(() => inputRef.current?.focus(), 0);
    };

    const handleSelect = (item) => {
        setIsOpen(false);
        setQuery('');
        onChange?.(String(item.idMahasiswa), item);
    };

    const handleClear = (e) => {
        e.stopPropagation();
        setQuery('');
        onChange?.('', null);
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 0);
        }
    };

    const handleKeyDown = (e) => {
        if (!isOpen) {
            if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openDropdown();
            }
            return;
        }

        if (e.key === 'Escape') {
            e.preventDefault();
            setIsOpen(false);
            setQuery('');
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            setHighlightIndex((prev) => Math.min(prev + 1, Math.max(0, filteredOptions.length - 1)));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setHighlightIndex((prev) => Math.max(prev - 1, 0));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            const picked = filteredOptions[highlightIndex];
            if (picked) {
                handleSelect(picked);
            }
        }
    };

    const displayLabel = selectedItem
        ? `${selectedItem.nim || '-'} - ${selectedItem.nama || '-'}${showExtra && selectedItem.jurusan ? ` (${selectedItem.jurusan})` : ''}`
        : '';

    return (
        <div ref={containerRef} className={`relative ${className}`}>
            {/* Anchor validasi form HTML5 saat required */}
            {required && (
                <input
                    type="text"
                    required
                    tabIndex={-1}
                    value={value || ''}
                    onChange={() => {}}
                    onFocus={openDropdown}
                    aria-hidden="true"
                    className="absolute inset-0 opacity-0 pointer-events-none -z-10"
                />
            )}

            {isOpen ? (
                <div className="relative flex items-center">
                    <i className="bi bi-search absolute left-3 text-slate-400 text-xs pointer-events-none" />
                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={selectedItem ? displayLabel : placeholder}
                        disabled={disabled}
                        className="w-full rounded-xl border border-[#1976d2] ring-2 ring-[#1976d2]/20 focus:border-[#1565c0] focus:ring-2 focus:ring-[#1976d2]/35 bg-white pl-8 pr-8 py-2 text-xs text-slate-800 dark:bg-slate-950 dark:text-white"
                    />
                    {(query || selectedItem) && (
                        <button
                            type="button"
                            onClick={query ? () => setQuery('') : handleClear}
                            title={query ? 'Bersihkan pencarian' : 'Hapus pilihan'}
                            className="absolute right-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                            <i className="bi bi-x-circle-fill text-xs" />
                        </button>
                    )}
                </div>
            ) : (
                <div
                    role="combobox"
                    aria-expanded={isOpen}
                    tabIndex={disabled ? -1 : 0}
                    onClick={openDropdown}
                    onKeyDown={handleKeyDown}
                    className={`flex items-center justify-between gap-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs transition dark:border-white/10 dark:bg-slate-950 ${
                        disabled ? 'opacity-60 cursor-not-allowed bg-slate-50' : 'cursor-pointer hover:border-slate-300 focus:border-[#1976d2] focus:ring-2 focus:ring-[#1976d2]/25'
                    }`}
                >
                    <span className={`truncate ${selectedItem ? 'text-slate-800 font-medium dark:text-white' : 'text-slate-400'}`}>
                        {selectedItem ? displayLabel : `-- ${placeholder} --`}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                        {selectedItem && !disabled && (
                            <button
                                type="button"
                                onClick={handleClear}
                                title="Hapus pilihan"
                                className="text-slate-400 hover:text-rose-500 transition cursor-pointer"
                            >
                                <i className="bi bi-x-circle-fill text-xs" />
                            </button>
                        )}
                        <i className="bi bi-chevron-down text-[11px] text-slate-400" />
                    </div>
                </div>
            )}

            {isOpen && (
                <div className="absolute left-0 right-0 z-50 mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-xl dark:border-white/10 dark:bg-slate-900">
                    <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-white/10 flex items-center justify-between">
                        <span>
                            {filteredOptions.length === 0
                                ? 'Mahasiswa tidak ditemukan'
                                : `Menampilkan ${filteredOptions.length}${list.length > 80 && !query.trim() ? ` dari ${list.length}` : ''} mahasiswa`}
                        </span>
                        <span className="text-[10px] font-normal normal-case">Ketik NIM / Nama</span>
                    </div>

                    {filteredOptions.length === 0 ? (
                        <div className="px-3 py-4 text-center text-xs text-slate-400">
                            Tidak ada mahasiswa cocok dengan "{query}".
                        </div>
                    ) : (
                        filteredOptions.map((m, idx) => {
                            const isSelected = String(m.idMahasiswa) === String(value);
                            const isHighlighted = idx === highlightIndex;
                            return (
                                <button
                                    key={m.idMahasiswa}
                                    type="button"
                                    onMouseEnter={() => setHighlightIndex(idx)}
                                    onClick={() => handleSelect(m)}
                                    className={`w-full text-left px-3 py-2 text-xs transition flex items-center justify-between gap-2 cursor-pointer ${
                                        isSelected
                                            ? 'bg-blue-50 text-[#1976d2] font-bold dark:bg-sky-500/20 dark:text-sky-300'
                                            : isHighlighted
                                                ? 'bg-slate-100 text-slate-900 dark:bg-white/10 dark:text-white'
                                                : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-white/5'
                                    }`}
                                >
                                    <div className="min-w-0">
                                        <div className="truncate font-semibold">{m.nama || '-'}</div>
                                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                            NIM: <span className="font-mono">{m.nim || '-'}</span>
                                            {showExtra && m.jurusan ? ` • ${m.jurusan}` : ''}
                                            {showExtra && m.jalurMasuk ? ` [${m.jalurMasuk}]` : ''}
                                        </div>
                                    </div>
                                    {isSelected && <i className="bi bi-check-lg text-sm text-[#2563eb] shrink-0" />}
                                </button>
                            );
                        })
                    )}
                </div>
            )}
        </div>
    );
}
