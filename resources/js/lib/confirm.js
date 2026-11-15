/**
 * Custom Confirmation & Alert Dialog Service
 * Menjamin 100% TIDAK PERNAH menggunakan alert/confirm bawaan browser (window.alert / window.confirm).
 */

let confirmHandler = null;

export function registerConfirmHandler(handler) {
    confirmHandler = handler;
}

/**
 * Fallback DOM modal render jika handler React belum ter-mount.
 * Menciptakan modal dialog custom langsung di DOM dengan styling Tailwind LLD UNPAM.
 */
function createFallbackModal(options = {}) {
    return new Promise((resolve) => {
        if (typeof document === 'undefined') {
            resolve(false);
            return;
        }

        const {
            title = 'Konfirmasi Tindakan',
            message = 'Apakah Anda yakin ingin melanjutkan tindakan ini?',
            confirmText = 'Ya, Lanjutkan',
            cancelText = 'Batal',
            type = 'danger', // 'danger' | 'warning' | 'info' | 'success'
            isAlertOnly = false,
        } = options;

        const colorMap = {
            danger: {
                icon: 'bi-exclamation-triangle-fill',
                bg: 'bg-rose-50',
                border: 'border-rose-100',
                text: 'text-rose-600',
                btn: 'bg-rose-600 hover:bg-rose-700 shadow-rose-500/25',
            },
            warning: {
                icon: 'bi-exclamation-circle-fill',
                bg: 'bg-amber-50',
                border: 'border-amber-100',
                text: 'text-amber-600',
                btn: 'bg-amber-600 hover:bg-amber-700 shadow-amber-500/25',
            },
            info: {
                icon: 'bi-info-circle-fill',
                bg: 'bg-blue-50',
                border: 'border-blue-100',
                text: 'text-[#2196f3]',
                btn: 'bg-[#2196f3] hover:bg-[#1976d2] shadow-blue-500/25',
            },
            success: {
                icon: 'bi-check-circle-fill',
                bg: 'bg-emerald-50',
                border: 'border-emerald-100',
                text: 'text-emerald-600',
                btn: 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/25',
            },
        };

        const theme = colorMap[type] || colorMap.danger;

        const overlay = document.createElement('div');
        overlay.className = 'fixed inset-0 z-[99999] flex items-center justify-center p-4 transition-all duration-200';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');

        overlay.innerHTML = `
            <div class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in"></div>
            <div class="relative z-10 w-full max-w-[420px] rounded-3xl bg-white p-6 sm:p-7 shadow-2xl border border-slate-100 text-center animate-in zoom-in-95 duration-150">
                <div class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border ${theme.border} ${theme.bg} ${theme.text} text-2xl shadow-sm">
                    <i class="bi ${theme.icon}"></i>
                </div>
                <h3 class="text-lg font-bold text-slate-900 mb-2">${title}</h3>
                <p class="text-sm text-slate-500 leading-relaxed mb-6">${message}</p>
                <div class="flex items-center justify-center gap-3">
                    ${!isAlertOnly ? `
                    <button type="button" id="custom-modal-cancel" class="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 active:scale-[0.99] transition cursor-pointer">
                        ${cancelText}
                    </button>
                    ` : ''}
                    <button type="button" id="custom-modal-confirm" class="flex-1 rounded-xl ${theme.btn} py-2.5 px-4 text-sm font-semibold text-white shadow-md active:scale-[0.99] transition cursor-pointer">
                        ${confirmText}
                    </button>
                </div>
            </div>
        `;

        const cleanup = (result) => {
            document.removeEventListener('keydown', handleKey);
            if (overlay.parentNode) {
                overlay.parentNode.removeChild(overlay);
            }
            if (result && options.onConfirm) options.onConfirm();
            if (!result && options.onCancel) options.onCancel();
            resolve(result);
        };

        const handleKey = (e) => {
            if (e.key === 'Escape') cleanup(false);
            if (e.key === 'Enter') cleanup(true);
        };

        document.addEventListener('keydown', handleKey);
        document.body.appendChild(overlay);

        const cancelBtn = overlay.querySelector('#custom-modal-cancel');
        const confirmBtn = overlay.querySelector('#custom-modal-confirm');

        if (cancelBtn) cancelBtn.addEventListener('click', () => cleanup(false));
        if (confirmBtn) {
            confirmBtn.addEventListener('click', () => cleanup(true));
            confirmBtn.focus();
        }
    });
}

export function confirmAction(options = {}) {
    if (confirmHandler) {
        return confirmHandler(options);
    }
    // Fallback DOM modal (TIDAK PERNAH window.confirm)
    return createFallbackModal(options);
}

export function showAlert(options = {}) {
    const opts = typeof options === 'string'
        ? { message: options, title: 'Pemberitahuan', type: 'info', confirmText: 'Mengerti', isAlertOnly: true }
        : { title: 'Pemberitahuan', confirmText: 'Mengerti', isAlertOnly: true, ...options };

    return createFallbackModal(opts);
}
