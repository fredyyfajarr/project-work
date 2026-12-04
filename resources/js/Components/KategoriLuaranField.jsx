import { useEffect, useState } from 'react';
import VoiceInputButton, { appendSpeechText } from './VoiceInputButton';

const CUSTOM_SUGGESTIONS = [
    'Sertifikasi Kompetensi',
    'Pertukaran Pelajar Inklusif',
    'Magang / Praktik Kerja Industri',
    'Organisasi & Kepemimpinan',
];

export default function KategoriLuaranField({
    options = [],
    value = '',
    onChange,
    label = 'Kategori Luaran *',
    className = '',
    withVoice = true,
    required = true,
}) {
    const presetList = options.filter((o) => o && o !== 'Lainnya');
    const isCustomValue = Boolean(value) && !presetList.includes(value);
    const [manualOther, setManualOther] = useState(value === 'Lainnya' || isCustomValue);

    useEffect(() => {
        if (value === 'Lainnya') {
            setManualOther(true);
        } else if (value && !presetList.includes(value)) {
            setManualOther(true);
        } else if (value && presetList.includes(value)) {
            setManualOther(false);
        }
    }, [value]);

    const selectValue = manualOther ? 'Lainnya' : (presetList.includes(value) ? value : 'Lainnya');

    const handleSelectChange = (next) => {
        if (next === 'Lainnya') {
            setManualOther(true);
            if (presetList.includes(value) || value === 'Lainnya') {
                onChange('');
            }
        } else {
            setManualOther(false);
            onChange(next);
        }
    };

    const baseInput = className || 'w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#2196f3]';

    return (
        <div className="space-y-2">
            <div>
                <label className="text-xs font-semibold text-slate-700 mb-1 block">{label}</label>
                <select
                    value={selectValue}
                    onChange={(e) => handleSelectChange(e.target.value)}
                    required={required}
                    className={baseInput}
                >
                    {presetList.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                    ))}
                    <option value="Lainnya">Lainnya (Ketik Kategori Sendiri)</option>
                </select>
            </div>

            {manualOther && (
                <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                        <label className="text-[11px] font-bold text-blue-900">
                            Tulis Kategori Luaran Mandiri <span className="text-rose-500">*</span>
                        </label>
                        {withVoice && (
                            <VoiceInputButton
                                onTranscript={(text) => onChange(appendSpeechText(value === 'Lainnya' ? '' : value, text))}
                                title="Bicara untuk menuliskan kategori"
                            />
                        )}
                    </div>
                    <input
                        type="text"
                        value={value === 'Lainnya' ? '' : (value || '')}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder="Ketik kategori Anda, misal: Sertifikasi Kompetensi / Pelatihan..."
                        maxLength={100}
                        required={required}
                        className="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15"
                    />
                    <div className="flex flex-wrap gap-1">
                        {CUSTOM_SUGGESTIONS.map((s) => (
                            <button
                                key={s}
                                type="button"
                                onClick={() => onChange(s)}
                                className="rounded-lg bg-white border border-blue-200/80 px-2 py-0.5 text-[10px] font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer"
                            >
                                + {s}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
