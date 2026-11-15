import { useEffect, useState } from 'react';

let toastEmitter = null;
const consumedTokenSet = new Set();

// Baca token yang telah dikonsumsi dari sessionStorage agar tahan terhadap re-mount dan page cache
if (typeof window !== 'undefined') {
    try {
        const stored = sessionStorage.getItem('__lld_consumed_toasts');
        if (stored) {
            JSON.parse(stored).forEach((t) => consumedTokenSet.add(t));
        }
    } catch {
        // Silently ignore
    }
}

function markTokenConsumed(token) {
    if (!token) return;
    consumedTokenSet.add(token);
    if (typeof window !== 'undefined') {
        try {
            const arr = Array.from(consumedTokenSet).slice(-100);
            sessionStorage.setItem('__lld_consumed_toasts', JSON.stringify(arr));
        } catch {
            // Silently ignore
        }
    }
}

// Deteksi navigasi maju/mundur browser (History Popstate / Traversal)
let isHistoryTraversal = false;
if (typeof window !== 'undefined') {
    window.addEventListener('popstate', () => {
        isHistoryTraversal = true;
        setTimeout(() => {
            isHistoryTraversal = false;
        }, 600);
    });
}

export function showToast(toast) {
    if (toastEmitter) {
        toastEmitter(toast);
    }
}

export default function Flash({ flash = {}, success, error, errors }) {
    const [toasts, setToasts] = useState([]);

    const flashSuccess = success || flash?.success;
    const flashError = error || flash?.error;
    const flashToken = flash?.token;

    const addToast = (toast) => {
        const id = Date.now() + Math.random();
        const newToast = { id, ...toast };
        setToasts((prev) => [...prev, newToast]);

        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 4500);
    };

    const clearHistoryFlashState = () => {
        try {
            if (typeof window !== 'undefined' && window.history?.state) {
                const state = window.history.state;
                if (state?.page?.props?.flash) {
                    state.page.props.flash = { success: null, error: null, token: null };
                    window.history.replaceState(state, '');
                } else if (state?.props?.flash) {
                    state.props.flash = { success: null, error: null, token: null };
                    window.history.replaceState(state, '');
                }
            }
        } catch {
            // Silently ignore
        }
    };

    useEffect(() => {
        toastEmitter = addToast;
        return () => {
            toastEmitter = null;
        };
    }, []);

    // Tangani flash success
    useEffect(() => {
        if (!flashSuccess) return;

        const token = flashToken || `success:${flashSuccess}`;

        // Jika navigasi back/forward browser atau token sudah pernah ditampilkan, JANGAN tampilkan lagi
        if (isHistoryTraversal || consumedTokenSet.has(token)) {
            clearHistoryFlashState();
            return;
        }

        markTokenConsumed(token);
        addToast({
            type: 'success',
            title: 'Berhasil',
            message: flashSuccess,
        });
        clearHistoryFlashState();
    }, [flashSuccess, flashToken]);

    // Tangani flash error
    useEffect(() => {
        if (!flashError) return;

        const token = flashToken || `error:${flashError}`;

        if (isHistoryTraversal || consumedTokenSet.has(token)) {
            clearHistoryFlashState();
            return;
        }

        markTokenConsumed(token);
        addToast({
            type: 'error',
            title: 'Terjadi Kesalahan',
            message: flashError,
        });
        clearHistoryFlashState();
    }, [flashError, flashToken]);

    // Tangani errors validasi
    useEffect(() => {
        const list = errors && typeof errors === 'object' ? Object.values(errors) : [];
        if (list.length === 0) return;

        const token = `val:${list.join('|')}`;
        if (isHistoryTraversal || consumedTokenSet.has(token)) {
            return;
        }

        markTokenConsumed(token);
        addToast({
            type: 'error',
            title: 'Validasi Belum Lengkap',
            message: list.join(', '),
        });
    }, [errors]);

    const removeToast = (id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };

    if (toasts.length === 0) return null;

    return (
        <div className="fixed top-5 right-5 z-[99999] flex flex-col gap-3 max-w-sm w-[90vw] sm:w-[380px] pointer-events-none">
            {toasts.map((t) => {
                const isSuccess = t.type === 'success';
                return (
                    <div
                        key={t.id}
                        className="pointer-events-auto relative overflow-hidden rounded-2xl bg-white p-4 shadow-2xl border border-slate-100 flex items-start gap-3.5 transition-all duration-200 animate-in slide-in-from-top-4 fade-in"
                    >
                        <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg border shadow-xs ${
                                isSuccess
                                    ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                    : 'bg-rose-50 text-rose-600 border-rose-100'
                            }`}
                        >
                            <i className={`bi ${isSuccess ? 'bi-check-circle-fill' : 'bi-x-circle-fill'}`} />
                        </div>

                        <div className="flex-1 pr-3">
                            <h5 className="text-sm font-bold text-slate-900 leading-tight">{t.title}</h5>
                            <p className="mt-1 text-xs text-slate-600 leading-relaxed">{t.message}</p>
                        </div>

                        <button
                            type="button"
                            onClick={() => removeToast(t.id)}
                            className="text-slate-400 hover:text-slate-600 transition p-1 cursor-pointer"
                            aria-label="Tutup notifikasi"
                        >
                            <i className="bi bi-x-lg text-xs" />
                        </button>
                    </div>
                );
            })}
        </div>
    );
}
