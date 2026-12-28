import { useState, useEffect, useRef } from 'react';

/**
 * Membersihkan potongan ucapan dari tanda titik/koma liar akibat jeda wicara (terbata-bata).
 * Sangat krusial untuk mahasiswa disabilitas dengan disartria, gagap, tremor vokal, atau jeda bicara lambat.
 */
export function sanitizeSpeechChunk(chunk, isFirstChunk = false) {
    if (!chunk) return '';

    // 1. Buang tanda baca titik, koma, titik dua di awal atau akhir potongan
    let cleaned = chunk
        .replace(/^[.,;:!?\s]+/, '')
        .replace(/[.,;:!?\s]+$/, '')
        .trim();

    // 2. Buang titik/koma liar yang terjepit di antara kata-kata dalam 1 potongan
    // Contoh: "saya . butuh" atau "saya. butuh" -> "saya butuh"
    cleaned = cleaned.replace(/(\w+)\s*[.,;:]+\s*(\w+)/g, '$1 $2');

    // 3. Normalisasi spasi ganda
    cleaned = cleaned.replace(/\s+/g, ' ');

    if (!cleaned) return '';

    // 4. Akronim umum yang harus tetap huruf kapital
    const ACRONYMS = ['LLD', 'UNPAM', 'BAAK', 'KTP', 'KK', 'KHS', 'KTM', 'UTS', 'UAS', 'PKL', 'JBI', 'S1', 'D3', 'D4', 'S2', 'IPK', 'IPS', 'NPCI'];
    const words = cleaned.split(' ');
    const normalizedWords = words.map((w, idx) => {
        if (!isFirstChunk && idx === 0) {
            if (!ACRONYMS.includes(w.toUpperCase())) {
                return w.charAt(0).toLowerCase() + w.slice(1);
            }
        }
        return w;
    });

    return normalizedWords.join(' ');
}

/**
 * Helper penggabung teks hasil dikte ke teks yang sudah ada sebelumnya.
 * Menghilangkan tanda titik liar akibat jeda bicara antar kata.
 */
export function appendSpeechText(prevText, newChunk) {
    if (!newChunk) return prevText || '';

    const isFirst = !prevText || !prevText.trim();
    const sanitized = sanitizeSpeechChunk(newChunk, isFirst);
    if (!sanitized) return prevText || '';

    if (isFirst) {
        return sanitized.charAt(0).toUpperCase() + sanitized.slice(1);
    }

    // Hilangkan titik/koma liar di ujung teks sebelumnya akibat jeda ucapan
    const trimmedPrev = prevText.trim().replace(/[.,;:\s]+$/, '');
    return `${trimmedPrev} ${sanitized}`;
}

/**
 * Komponen Input Suara (Voice-to-Text / Speech Recognition)
 * Dilengkapi Pembersih Jeda Wicara (Anti-Titik Otomatis) agar mahasiswa yang berbicara terbata-bata
 * tidak menghasilkan teks dengan tanda titik di setiap kata.
 */
export default function VoiceInputButton({ onTranscript, title = 'Dikte Suara', className = '' }) {
    const [isListening, setIsListening] = useState(false);
    const [isSupported, setIsSupported] = useState(false);
    const [interimText, setInterimText] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const recognitionRef = useRef(null);
    const isFirstChunkRef = useRef(true);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (SpeechRec) {
                setIsSupported(true);
            }
        }
        return () => {
            if (recognitionRef.current) {
                try {
                    recognitionRef.current.abort();
                } catch {
                    // Ignore
                }
            }
        };
    }, []);

    const stopListening = () => {
        if (recognitionRef.current) {
            try {
                recognitionRef.current.stop();
            } catch {
                // Ignore
            }
        }
        setIsListening(false);
        setInterimText('');
        isFirstChunkRef.current = true;
    };

    const startListening = async () => {
        setErrorMsg('');
        setInterimText('');
        isFirstChunkRef.current = true;

        const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRec) {
            setErrorMsg('Browser Anda belum mendukung fitur Speech Recognition. Silakan gunakan Google Chrome atau Microsoft Edge.');
            return;
        }

        // Minta izin mikrofon eksplisit via getUserMedia jika tersedia
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                stream.getTracks().forEach((track) => track.stop());
            } catch (err) {
                console.warn('Microphone permission error:', err);
                if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                    setErrorMsg('Akses mikrofon diblokir browser. Silakan klik ikon gembok di sebelah kiri URL browser untuk mengizinkan mikrofon.');
                    return;
                }
            }
        }

        try {
            const recognition = new SpeechRec();
            recognition.lang = 'id-ID';
            recognition.continuous = true;
            recognition.interimResults = true;
            recognition.maxAlternatives = 1;

            recognition.onstart = () => {
                setIsListening(true);
                setErrorMsg('');
            };

            recognition.onresult = (event) => {
                let finalChunks = [];
                let currentInterim = '';

                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    const res = event.results[i];
                    const rawTranscript = res[0]?.transcript || '';

                    if (res.isFinal) {
                        // Bersihkan titik liar akibat jeda bicara (terbata-bata)
                        const cleaned = sanitizeSpeechChunk(rawTranscript, isFirstChunkRef.current);
                        if (cleaned) {
                            finalChunks.push(cleaned);
                            isFirstChunkRef.current = false;
                        }
                    } else {
                        // Tampilkan preview tanpa titik liar
                        currentInterim += rawTranscript.replace(/[.,;:]+/g, ' ');
                    }
                }

                if (finalChunks.length > 0) {
                    const combined = finalChunks.join(' ').trim();
                    if (combined && onTranscript) {
                        onTranscript(combined);
                    }
                }

                setInterimText(currentInterim.trim());
            };

            recognition.onerror = (event) => {
                console.warn('Speech recognition error event:', event.error, event);
                setIsListening(false);
                setInterimText('');

                let msg = '';
                switch (event.error) {
                    case 'not-allowed':
                    case 'service-not-allowed':
                        msg = 'Akses mikrofon ditolak. Buka pengaturan izin situs di browser dan izinkan Microphone.';
                        break;
                    case 'no-speech':
                        msg = 'Tidak ada suara yang terdeteksi. Silakan coba bicara kembali ke mikrofon.';
                        break;
                    case 'network':
                        msg = 'Layanan suara Google membutuhkan koneksi internet aktif.';
                        break;
                    case 'audio-capture':
                        msg = 'Perangkat mikrofon tidak ditemukan atau sedang dipakai aplikasi lain.';
                        break;
                    case 'aborted':
                        return;
                    default:
                        msg = `Gagal mengenali suara: ${event.error || 'Terjadi kesalahan sistem'}. Silakan coba lagi.`;
                        break;
                }
                setErrorMsg(msg);
            };

            recognition.onend = () => {
                setIsListening(false);
                setInterimText('');
                isFirstChunkRef.current = true;
            };

            recognitionRef.current = recognition;
            recognition.start();
        } catch (err) {
            console.error('Failed to start speech recognition:', err);
            setIsListening(false);
            setErrorMsg('Tidak dapat mengaktifkan pengenalan suara. Pastikan mikrofon terpasang dan browser mendukung fitur ini.');
        }
    };

    const toggleListening = () => {
        if (isListening) {
            stopListening();
        } else {
            startListening();
        }
    };

    if (!isSupported) {
        return (
            <div className="text-[11px] text-slate-400 italic">
                (Dikte suara memerlukan Google Chrome atau MS Edge)
            </div>
        );
    }

    return (
        <div className="relative inline-flex flex-col items-end">
            <button
                type="button"
                onClick={toggleListening}
                title={isListening ? 'Sedang mendengarkan... Klik untuk berhenti' : title}
                className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-semibold transition cursor-pointer select-none ${
                    isListening
                        ? 'bg-rose-700 text-white shadow-md animate-pulse motion-reduce:animate-none ring-2 ring-rose-400/50'
                        : 'bg-sky-50 text-sky-800 hover:bg-sky-100 border border-sky-200'
                } ${className}`}
            >
                <i className={`bi ${isListening ? 'bi-mic-fill text-white animate-bounce motion-reduce:animate-none' : 'bi-mic text-sky-700'}`} aria-hidden="true" />
                <span>{isListening ? 'Berhenti Dikte' : 'Dikte Suara'}</span>
            </button>

            {/* Status Live Listening / Feedback Suara */}
            {isListening && (
                <div className="mt-1.5 flex flex-col items-start gap-1 rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-1.5 text-[11px] text-rose-700 animate-fadeIn shadow-2xs max-w-xs">
                    <div className="flex items-center gap-1.5 font-medium">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping motion-reduce:animate-none absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                        </span>
                        <span>Mendengarkan... (Mode Anti-Titik Jeda Aktif)</span>
                    </div>
                    {interimText && (
                        <p className="text-[10px] text-slate-600 italic bg-white/80 px-2 py-0.5 rounded border border-rose-200/60 w-full line-clamp-2">
                            "{interimText}..."
                        </p>
                    )}
                </div>
            )}

            {/* Pesan Kesalahan */}
            {errorMsg && (
                <div className="mt-1.5 max-w-xs flex items-start justify-between gap-1.5 rounded-lg bg-amber-50 border border-amber-200 p-2 text-[11px] text-amber-800 shadow-xs">
                    <div className="flex items-start gap-1">
                        <i className="bi bi-exclamation-triangle-fill text-amber-600 mt-0.5 shrink-0" />
                        <span>{errorMsg}</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => setErrorMsg('')}
                        className="text-amber-500 hover:text-amber-800 cursor-pointer p-0.5"
                    >
                        <i className="bi bi-x-lg text-[10px]" />
                    </button>
                </div>
            )}
        </div>
    );
}
