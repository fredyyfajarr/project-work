export const PAPER_SIZES = {
    A4: { code: 'A4', label: 'A4 (Standar Resmi)', widthMm: 210, heightMm: 297, cssSize: 'A4' },
    F4: { code: 'F4', label: 'F4 / Folio (Indonesia)', widthMm: 215, heightMm: 330, cssSize: '215mm 330mm' },
    Legal: { code: 'Legal', label: 'Legal (US Panjang)', widthMm: 216, heightMm: 356, cssSize: 'legal' },
    Letter: { code: 'Letter', label: 'Letter / Kuarto', widthMm: 216, heightMm: 279, cssSize: 'letter' },
    A5: { code: 'A5', label: 'A5 (Setengah A4)', widthMm: 148, heightMm: 210, cssSize: 'A5' },
};

export const PAPER_SIZE_OPTIONS = Object.values(PAPER_SIZES);

export function getPaperMeta(sizeCode = 'A4', orientasi = 'portrait') {
    const base = PAPER_SIZES[sizeCode] || PAPER_SIZES.A4;
    const isLandscape = String(orientasi).toLowerCase() === 'landscape';
    const w = isLandscape ? base.heightMm : base.widthMm;
    const h = isLandscape ? base.widthMm : base.heightMm;

    return {
        ...base,
        orientasi: isLandscape ? 'landscape' : 'portrait',
        orientasiLabel: isLandscape ? 'Landscape (Mendatar)' : 'Portrait (Tegak)',
        displayWidthMm: w,
        displayHeightMm: h,
        aspectRatio: `${w} / ${h}`,
        previewMaxWidthPx: Math.round(w * 3.78),
        dimensionLabel: `${w} × ${h} mm`,
        pageCssRule: `@page { size: ${base.cssSize} ${isLandscape ? 'landscape' : 'portrait'}; margin: 12mm; }`,
    };
}

export function printWithPaperSize(sizeCode = 'A4', orientasi = 'portrait') {
    if (typeof document === 'undefined') return;
    const meta = getPaperMeta(sizeCode, orientasi);
    const id = 'dynamic-paper-print-style';
    let styleEl = document.getElementById(id);
    if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = id;
        document.head.appendChild(styleEl);
    }
    styleEl.textContent = `
        ${meta.pageCssRule}
        @media print {
            body * { visibility: hidden; }
            #print-area, #print-area * { visibility: visible; }
            #print-area {
                position: absolute;
                left: 0;
                top: 0;
                width: 100%;
                max-width: none !important;
                margin: 0 !important;
                box-shadow: none !important;
                border: none !important;
            }
        }
    `;
    window.print();
}

export function formatRupiah(value) {
    const num = Number(value || 0);
    if (Number.isNaN(num)) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(num);
}
