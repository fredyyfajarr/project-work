import { useState, useEffect, useRef } from 'react';

/**
 * Komponen Text-to-Speech (TTS / Asisten Suara Pembaca Teks)
 * Menggunakan Web Speech API native browser ('id-ID')
 * Membantu mahasiswa tuna netra, low vision, atau yang mengalami kesulitan membaca teks panjang.
 */
export default function TextToSpeechButton({ text = '', label = 'Dengarkan', title = 'Dengarkan Suara Pembaca', className = '' }) {
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isSupported, setIsSupported] = useState(false);
    const utteranceRef = useRef(null);

    useEffect(() => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            setIsSupported(true);
        }
        return () => {
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel();
            }
        };
    }, []);

    // Bersihkan karakter markdown / tag HTML / simbol aneh agar dibaca alami
    const sanitizeTextForSpeech = (rawText) => {
        if (!rawText) return '';
        return String(rawText)
            .replace(/<[^>]*>?/gm, '') // Buang tag HTML
            .replace(/[*_#`~[\]]/g, '') // Buang simbol markdown
            .replace(/•/g, ', ') // Buang bullet point
            .replace(/\s+/g, ' ')
            .trim();
    };

    const toggleSpeak = () => {
        if (!isSupported) return;

        if (isSpeaking) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
            return;
        }

        const cleanText = sanitizeTextForSpeech(text);
        if (!cleanText) return;

        // Hentikan suara yang mungkin sedang berjalan sebelumnya
        window.speechSynthesis.cancel();

        try {
            const utterance = new SpeechSynthesisUtterance(cleanText);
            utterance.lang = 'id-ID';
            utterance.rate = 0.95; // Kecepatan nyaman untuk pemahaman bahasa Indonesia
            utterance.pitch = 1.0;

            // Cari suara bahasa Indonesia jika tersedia di sistem operasi
            const voices = window.speechSynthesis.getVoices();
            const idVoice = voices.find((v) => v.lang === 'id-ID' || v.lang.startsWith('id') || v.name.toLowerCase().includes('indonesia'));
            if (idVoice) {
                utterance.voice = idVoice;
            }

            utterance.onstart = () => setIsSpeaking(true);
            utterance.onend = () => setIsSpeaking(false);
            utterance.onerror = (e) => {
                console.warn('Text-to-speech error:', e);
                setIsSpeaking(false);
            };

            utteranceRef.current = utterance;
            window.speechSynthesis.speak(utterance);
        } catch (err) {
            console.error('Speech synthesis failed:', err);
            setIsSpeaking(false);
        }
    };

    if (!isSupported || !text) {
        return null;
    }

    return (
        <button
            type="button"
            onClick={toggleSpeak}
            title={isSpeaking ? 'Klik untuk menghentikan suara pembaca' : title}
            aria-label={isSpeaking ? 'Hentikan pembacaan teks' : 'Dengarkan pembacaan teks'}
            className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-semibold transition cursor-pointer select-none ${
                isSpeaking
                    ? 'bg-rose-100 text-rose-800 animate-pulse motion-reduce:animate-none border border-rose-300 ring-2 ring-rose-400/20'
                    : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
            } ${className}`}
        >
            <i className={`bi ${isSpeaking ? 'bi-stop-circle-fill text-rose-600' : 'bi-volume-up-fill text-emerald-600'}`} />
            <span>{isSpeaking ? 'Berhenti Bicara' : label}</span>
        </button>
    );
}
