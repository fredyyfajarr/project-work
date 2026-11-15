import { useEffect, useRef, useState } from 'react';

/**
 * Reusable DatePicker with format DD/MM/YYYY (d:m:Y)
 * @param {string} value - Date string in YYYY-MM-DD format
 * @param {function} onChange - Callback receiving YYYY-MM-DD format
 * @param {string} className - Additional CSS classes
 * @param {string} placeholder - Placeholder text
 */
export default function DatePicker({
    value = '',
    onChange,
    className = '',
    placeholder = 'HH/BB/TTTT (Contoh: 28/02/2005)',
    disabled = false,
    id,
    name,
}) {
    const hiddenDateRef = useRef(null);

    // Convert YYYY-MM-DD to DD/MM/YYYY
    const toDisplay = (val) => {
        if (!val) return '';
        const clean = String(val).split('T')[0].split(' ')[0];
        const parts = clean.split('-');
        if (parts.length === 3 && parts[0].length === 4) {
            return `${parts[2]}/${parts[1]}/${parts[0]}`;
        }
        return val;
    };

    // Convert DD/MM/YYYY to YYYY-MM-DD
    const toIso = (str) => {
        if (!str) return '';
        const clean = str.replace(/[^\d]/g, '');
        if (clean.length === 8) {
            const d = clean.slice(0, 2);
            const m = clean.slice(2, 4);
            const y = clean.slice(4, 8);
            return `${y}-${m}-${d}`;
        }
        return '';
    };

    const [displayText, setDisplayText] = useState(toDisplay(value));

    useEffect(() => {
        setDisplayText(toDisplay(value));
    }, [value]);

    // Handle manual typing with auto-slash
    const handleTextChange = (e) => {
        const raw = e.target.value;
        const nums = raw.replace(/[^\d]/g, '').slice(0, 8);
        let formatted = '';
        if (nums.length <= 2) {
            formatted = nums;
        } else if (nums.length <= 4) {
            formatted = `${nums.slice(0, 2)}/${nums.slice(2)}`;
        } else {
            formatted = `${nums.slice(0, 2)}/${nums.slice(2, 4)}/${nums.slice(4)}`;
        }
        setDisplayText(formatted);

        if (nums.length === 8) {
            const iso = toIso(formatted);
            if (iso && onChange) {
                onChange(iso);
            }
        } else if (nums.length === 0 && onChange) {
            onChange('');
        }
    };

    // Handle selection from native browser calendar popup
    const handleNativeChange = (e) => {
        const iso = e.target.value; // YYYY-MM-DD
        if (onChange) {
            onChange(iso);
        }
        setDisplayText(toDisplay(iso));
    };

    const openCalendar = () => {
        if (disabled) return;
        try {
            if (hiddenDateRef.current) {
                if (typeof hiddenDateRef.current.showPicker === 'function') {
                    hiddenDateRef.current.showPicker();
                } else {
                    hiddenDateRef.current.focus();
                }
            }
        } catch {
            hiddenDateRef.current?.focus();
        }
    };

    const isoValue = value ? String(value).split('T')[0].split(' ')[0] : '';

    return (
        <div className="relative flex items-center">
            {/* Display formatted input DD/MM/YYYY */}
            <input
                type="text"
                id={id}
                name={name}
                value={displayText}
                onChange={handleTextChange}
                placeholder={placeholder}
                disabled={disabled}
                className={`${className} pr-10`}
            />

            {/* Calendar Icon Button */}
            <button
                type="button"
                onClick={openCalendar}
                disabled={disabled}
                title="Buka kalender pemilih tanggal"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#2196f3] transition cursor-pointer dark:text-slate-400 dark:hover:text-sky-400"
            >
                <i className="bi bi-calendar3 text-sm" />
            </button>

            {/* Hidden native input for calendar pop-up */}
            <input
                ref={hiddenDateRef}
                type="date"
                tabIndex={-1}
                value={isoValue}
                onChange={handleNativeChange}
                disabled={disabled}
                aria-hidden="true"
                className="absolute right-0 top-0 h-0 w-0 opacity-0 pointer-events-none"
            />
        </div>
    );
}
