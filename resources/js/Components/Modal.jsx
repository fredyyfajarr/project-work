import { useEffect } from 'react';

export default function Modal({ open, show, onClose, title, children, maxWidth = 'max-w-lg' }) {
    const isOpen = open ?? show ?? false;

    // Menangani baik format '3xl' maupun 'max-w-3xl'
    const widthClass = maxWidth ? (maxWidth.startsWith('max-w-') ? maxWidth : `max-w-${maxWidth}`) : 'max-w-lg';

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && isOpen) {
                onClose?.();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
            onClick={onClose}
            role="presentation"
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title || 'Dialog'}
                className={`relative w-full ${widthClass} max-h-[90dvh] flex flex-col bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden`}
                onClick={(e) => e.stopPropagation()}
            >
                {title && (
                    <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 border-b border-slate-100 bg-slate-50/70 shrink-0">
                        <h3 className="text-sm font-bold text-slate-800">{title}</h3>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Tutup dialog"
                            className="inline-flex h-11 w-11 items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 rounded-xl transition-colors cursor-pointer"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                )}
                <div className="p-5 sm:p-6 overflow-y-auto">
                    {children}
                </div>
            </div>
        </div>
    );
}
