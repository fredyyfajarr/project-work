import { useEffect, useMemo, useRef, useState } from 'react';
import EmptyState from './EmptyState';

// Helper to extract all readable string/number values from an object for search
function extractSearchableText(obj, depth = 0) {
    if (obj == null || depth > 3) return '';
    if (typeof obj === 'string' || typeof obj === 'number') return String(obj);
    if (Array.isArray(obj)) return obj.map((item) => extractSearchableText(item, depth + 1)).join(' ');
    if (typeof obj === 'object') {
        return Object.values(obj)
            .map((val) => extractSearchableText(val, depth + 1))
            .join(' ');
    }
    return '';
}

function isColumnSortable(col) {
    if (col?.sortable === false) return false;
    if (col?.sortable === true) return true;
    const lbl = String(col?.label || '').trim().toLowerCase();
    if (!lbl || lbl === 'action' || /\baksi\b/.test(lbl)) return false;
    return Boolean(col?.sortValue || col?.sortKey || col?.key || col?.render);
}

function getNestedValue(obj, path) {
    if (!obj || !path) return undefined;
    if (!path.includes('.')) return obj?.[path];
    return path.split('.').reduce((acc, part) => acc?.[part], obj);
}

function extractReactText(node) {
    if (node == null || typeof node === 'boolean') return '';
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map(extractReactText).join(' ').trim();
    if (node && typeof node === 'object' && node.props) {
        if (node.props.status !== undefined && node.props.children === undefined) {
            return String(node.props.status);
        }
        return extractReactText(node.props.children);
    }
    return '';
}

function getColumnSortValue(col, row) {
    if (typeof col?.sortValue === 'function') {
        return col.sortValue(row);
    }
    const lookupKey = col?.sortKey || col?.key;
    if (lookupKey) {
        const direct = getNestedValue(row, lookupKey);
        if (direct !== undefined) return direct;
    }
    if (typeof col?.render === 'function') {
        return extractReactText(col.render(row));
    }
    return '';
}

function isEmptySortValue(val) {
    if (val === null || val === undefined) return true;
    const str = String(val).trim();
    return str === '' || str === '-' || str === '—';
}

function compareSortValues(a, b, direction) {
    const aEmpty = isEmptySortValue(a);
    const bEmpty = isEmptySortValue(b);
    if (aEmpty && bEmpty) return 0;
    if (aEmpty) return 1;
    if (bEmpty) return -1;

    const dir = direction === 'desc' ? -1 : 1;

    const aNum = typeof a === 'number' ? a : (/^-?\d+(\.\d+)?$/.test(String(a).trim()) ? Number(a) : NaN);
    const bNum = typeof b === 'number' ? b : (/^-?\d+(\.\d+)?$/.test(String(b).trim()) ? Number(b) : NaN);
    if (Number.isFinite(aNum) && Number.isFinite(bNum)) {
        return dir * (aNum - bNum);
    }

    return dir * String(a).trim().localeCompare(String(b).trim(), 'id', {
        numeric: true,
        sensitivity: 'base',
    });
}

export default function DataTable({
    columns = [],
    data = [],
    searchable = true,
    paginate = true,
    perPage = 10,
    placeholder = 'Cari data...',
    searchPlaceholder,
    searchValue,
    onSearch,
    emptyTitle = 'Belum ada data',
    emptyDescription = 'Data tidak ditemukan atau belum tersedia.',
    pagination = null,
}) {
    const rows = Array.isArray(data) ? data : [];
    const [q, setQ] = useState(searchValue ?? '');
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(perPage);
    const [sortConfig, setSortConfig] = useState({ keyIndex: null, direction: null });
    const debounceTimerRef = useRef(null);

    const actualPlaceholder = searchPlaceholder || placeholder;
    const columnsSignature = columns.map((c) => `${c.key || ''}:${c.label || ''}`).join('|');

    // Reset sorting if table column layout changes (e.g., switching report category)
    useEffect(() => {
        setSortConfig({ keyIndex: null, direction: null });
    }, [columnsSignature]);

    // Sync state with incoming searchValue if controlled
    useEffect(() => {
        if (searchValue !== undefined && searchValue !== q) {
            setQ(searchValue);
        }
    }, [searchValue]);

    // Reset page to 1 when incoming data changes (e.g. filtered by search)
    useEffect(() => {
        setPage(1);
    }, [data]);

    // Handle debounced search for server-side search callback
    const handleSearchChange = (val) => {
        setQ(val);
        setPage(1);

        if (typeof onSearch === 'function') {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }
            debounceTimerRef.current = setTimeout(() => {
                onSearch(val);
            }, 350);
        }
    };

    const handleClearSearch = () => {
        setQ('');
        setPage(1);
        if (typeof onSearch === 'function') {
            if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
            onSearch('');
        }
    };

    const handleToggleSort = (colIndex) => {
        setPage(1);
        setSortConfig((prev) => {
            if (prev.keyIndex !== colIndex) {
                return { keyIndex: colIndex, direction: 'asc' };
            }
            if (prev.direction === 'asc') {
                return { keyIndex: colIndex, direction: 'desc' };
            }
            return { keyIndex: null, direction: null };
        });
    };

    useEffect(() => {
        return () => {
            if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
        };
    }, []);

    // In-memory filtered rows if onSearch is not provided
    const filtered = useMemo(() => {
        if (typeof onSearch === 'function' || !q.trim()) return rows;
        const needle = q.toLowerCase().trim();

        return rows.filter((r) => {
            // 1. Try explicit column keys first
            const hasExplicitMatch = columns.some((c) => {
                const key = c.searchKey || c.key;
                if (!key) return false;
                const val = key.includes('.')
                    ? key.split('.').reduce((acc, part) => acc?.[part], r)
                    : r?.[key];
                return String(val ?? '').toLowerCase().includes(needle);
            });
            if (hasExplicitMatch) return true;

            // 2. Fallback to deep text matching of the entire row
            const rowText = extractSearchableText(r).toLowerCase();
            return rowText.includes(needle);
        });
    }, [rows, q, columns, onSearch]);

    // Sort filtered rows (ascending / descending)
    const sorted = useMemo(() => {
        const { keyIndex, direction } = sortConfig;
        if (keyIndex === null || !direction) return filtered;
        const activeCol = columns[keyIndex];
        if (!activeCol || !isColumnSortable(activeCol)) return filtered;

        return [...filtered].sort((a, b) => {
            const valA = getColumnSortValue(activeCol, a);
            const valB = getColumnSortValue(activeCol, b);
            return compareSortValues(valA, valB, direction);
        });
    }, [filtered, sortConfig, columns]);

    const isServerPaginated = pagination && Array.isArray(pagination.links);
    const totalRows = sorted.length;
    const effectivePerPage = Math.max(1, Number(pageSize) || 10);
    const totalPages = Math.max(1, Math.ceil(totalRows / effectivePerPage));
    const cur = Math.min(page, totalPages);

    const slice = !isServerPaginated && paginate
        ? sorted.slice((cur - 1) * effectivePerPage, cur * effectivePerPage)
        : sorted;

    const from = totalRows === 0 ? 0 : (cur - 1) * effectivePerPage + 1;
    const to = Math.min(cur * effectivePerPage, totalRows);

    return (
        <div>
            {searchable && (
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="relative flex-1 min-w-[200px]">
                        <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={q}
                            onChange={(e) => handleSearchChange(e.target.value)}
                            placeholder={actualPlaceholder}
                            className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-9 text-sm outline-none transition focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/15"
                        />
                        {q && (
                            <button
                                type="button"
                                onClick={handleClearSearch}
                                title="Hapus pencarian"
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                            >
                                <i className="bi bi-x-circle-fill text-sm" />
                            </button>
                        )}
                    </div>
                    {!isServerPaginated && paginate && totalRows > 10 && (
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                            <span>Tampilkan</span>
                            <select
                                value={pageSize}
                                onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
                                aria-label="Jumlah data per halaman"
                                className="rounded-lg border border-slate-300 px-2 py-1 text-xs focus:border-[#1976d2] focus:ring-2 focus:ring-[#1976d2]/25"
                            >
                                <option value={10}>10</option>
                                <option value={25}>25</option>
                                <option value={50}>50</option>
                            </select>
                            <span>data</span>
                        </div>
                    )}
                </div>
            )}
            <div className="overflow-x-auto rounded-2xl border border-slate-100">
                <table className="w-full min-w-[640px] align-middle text-sm">
                    <thead>
                        <tr className="bg-slate-50 text-left text-slate-500">
                            {columns.map((c, colIndex) => {
                                const canSort = isColumnSortable(c);
                                const isSorted = sortConfig.keyIndex === colIndex;
                                const dir = isSorted ? sortConfig.direction : null;
                                const alignClass = c.className?.includes('text-center')
                                    ? 'justify-center'
                                    : (c.className?.includes('text-right') ? 'justify-end' : 'justify-start');

                                return (
                                    <th
                                        key={c.key || c.label || colIndex}
                                        aria-sort={isSorted ? (dir === 'asc' ? 'ascending' : 'descending') : 'none'}
                                        className={`px-4 py-3 font-semibold ${c.className || ''}`}
                                    >
                                        {canSort ? (
                                            <button
                                                type="button"
                                                onClick={() => handleToggleSort(colIndex)}
                                                title={
                                                    dir === 'asc'
                                                        ? `Diurutkan Ascending (${c.label}), klik untuk Descending`
                                                        : dir === 'desc'
                                                            ? `Diurutkan Descending (${c.label}), klik untuk reset`
                                                            : `Urutkan ${c.label} (Ascending / Descending)`
                                                }
                                                className={`group/th inline-flex w-full items-center gap-1.5 font-semibold transition cursor-pointer select-none ${alignClass} ${
                                                    isSorted ? 'text-[#2563eb]' : 'hover:text-slate-800'
                                                }`}
                                            >
                                                <span>{c.label}</span>
                                                <span className="inline-flex items-center shrink-0">
                                                    {dir === 'asc' ? (
                                                        <i className="bi bi-sort-up text-xs text-[#2563eb]" />
                                                    ) : dir === 'desc' ? (
                                                        <i className="bi bi-sort-down text-xs text-[#2563eb]" />
                                                    ) : (
                                                        <i className="bi bi-arrow-down-up text-[11px] text-slate-300 group-hover/th:text-slate-500 transition" />
                                                    )}
                                                </span>
                                            </button>
                                        ) : (
                                            c.label
                                        )}
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody>
                        {slice.map((row, i) => (
                            <tr key={row.id || row.idMahasiswa || row.idUser || row.idCms || row.idLuaran || row.idAkademik || row.idBeasiswa || i} className="border-t border-slate-100 hover:bg-blue-50/40">
                                {columns.map((c, colIndex) => (
                                    <td key={c.key || c.label || colIndex} className={`px-4 py-3 ${c.className || ''}`}>
                                        {c.render ? c.render(row) : (row?.[c.key] ?? '-')}
                                    </td>
                                ))}
                            </tr>
                        ))}
                        {slice.length === 0 && (
                            <tr><td colSpan={columns.length} className="px-4 py-6"><EmptyState title={emptyTitle} message={emptyDescription} /></td></tr>
                        )}
                    </tbody>
                </table>
            </div>
            {!isServerPaginated && paginate && totalRows > 0 && (
                <div className="mt-4 flex flex-col items-center justify-between gap-3 text-sm sm:flex-row">
                    <div className="text-xs text-slate-500">
                        Menampilkan <span className="font-semibold text-slate-700">{from}</span> - <span className="font-semibold text-slate-700">{to}</span> dari <span className="font-semibold text-slate-700">{totalRows}</span> data
                    </div>
                    {totalPages > 1 && (
                        <div className="flex flex-wrap items-center justify-center gap-1">
                            <button
                                type="button"
                                disabled={cur <= 1}
                                onClick={() => setPage(cur - 1)}
                                className="rounded-xl border border-slate-200 bg-white px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                            >
                                ‹ Prev
                            </button>
                            <span className="px-2 text-xs font-semibold text-slate-700 sm:hidden">
                                {cur} / {totalPages}
                            </span>
                            <div className="hidden sm:flex items-center gap-1">
                                {Array.from({ length: totalPages }).slice(0, 7).map((_, i) => (
                                    <button
                                        key={i}
                                        type="button"
                                        onClick={() => setPage(i + 1)}
                                        className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                                            cur === i + 1
                                                ? 'border-[#2563eb] bg-[#2563eb] text-white shadow-sm'
                                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-[#2563eb]'
                                        }`}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                            </div>
                            <button
                                type="button"
                                disabled={cur >= totalPages}
                                onClick={() => setPage(cur + 1)}
                                className="rounded-xl border border-slate-200 bg-white px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                            >
                                Next ›
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
