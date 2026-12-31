import { useState, useRef, useEffect } from 'react';
import {
  MessageCircle,
  X,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sprout,
  Loader2,
} from 'lucide-react';
import { useLang } from '@/context/LangContext';

interface Msg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const API_URL = 'https://agrisense-api-w0vs.onrender.com/chat';

const SPEECH_LANG: Record<string, string> = {
  en: 'en-IN',
  mr: 'mr-IN',
  hi: 'hi-IN',
  gu: 'gu-IN',
  ta: 'ta-IN',
};

// Detect script from the reply text so Marathi/Hindi/Gujarati/Tamil are read with the right voice
function detectSpeechLang(text: string, fallbackLang: string): string {
  if (/[\u0A80-\u0AFF]/.test(text)) return 'gu-IN'; // Gujarati
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta-IN'; // Tamil
  if (/[\u0900-\u097F]/.test(text)) {
    // Devanagari: prefer Marathi if UI is set to mr, otherwise Hindi/Marathi
    return fallbackLang === 'mr' ? 'mr-IN' : 'hi-IN';
  }
  return SPEECH_LANG[fallbackLang] || 'en-IN';
}

export function ChatWidget() {
  const { lang } = useLang();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hi! I am your AgriSense Gemini assistant. Ask me anything about crops, soil, fertilizers, or mandi planning—by typing or using the mic.',
    },
  ]);

  const recognitionRef = useRef<any>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  // Preload browser voices (Chrome loads them asynchronously)
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
  }, []);

  function speakText(text: string) {
    if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const voices =
      voicesRef.current.length > 0 ? voicesRef.current : window.speechSynthesis.getVoices();
    const targetLang = detectSpeechLang(text, lang);
    const hasDevanagari = /[\u0900-\u097F]/.test(text);

    const matchedVoice = hasDevanagari
      ? voices.find((v) => v.name.includes('Google हिन्दी') || v.lang.toLowerCase() === 'hi-in') ||
        voices.find((v) => v.lang.toLowerCase().startsWith('mr'))
      : voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase() === 'en-in') ||
        voices.find((v) => v.lang.toLowerCase().startsWith('en'));

    const utterance = new SpeechSynthesisUtterance(text);
    if (matchedVoice) {
      utterance.voice = matchedVoice;
      utterance.lang = matchedVoice.lang;
    } else {
      utterance.lang = hasDevanagari ? 'hi-IN' : targetLang;
    }
    utterance.rate = 0.95;

    window.speechSynthesis.speak(utterance);
  }

  function toggleVoiceInput() {
    setVoiceError(null);
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceError('Voice input needs Chrome, Edge, or Brave.');
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = SPEECH_LANG[lang] || 'en-IN';
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setVoiceError(null);
        setListening(true);
      };
      recognition.onend = () => setListening(false);
      recognition.onerror = (event: any) => {
        console.error('SpeechRecognition error:', event.error);
        setListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setVoiceError('Microphone blocked. Allow mic permission in browser address bar.');
        } else if (event.error === 'audio-capture') {
          setVoiceError('No microphone detected on this device.');
        } else if (event.error === 'no-speech') {
          setVoiceError('No speech heard. Try speaking closer to the mic.');
        } else {
          setVoiceError(`Voice error: ${event.error}`);
        }
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        sendMessage(transcript);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('Voice start failed:', err);
      setListening(false);
      setVoiceError('Could not start microphone.');
    }
  }

  async function sendMessage(textOverride?: string) {
    const messageText = (textOverride ?? input).trim();
    if (!messageText || loading) return;

    const userMsg: Msg = { id: String(Date.now()), role: 'user', text: messageText };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setVoiceError(null);
    setLoading(true);

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: messageText, lang }),
      });

      if (!res.ok) throw new Error('Server error');
      const data = await res.json();
      const reply = data.reply || 'Sorry, I could not generate a response.';

      setMessages((prev) => [
        ...prev,
        { id: String(Date.now() + 1), role: 'assistant', text: reply },
      ]);
      speakText(reply);
    } catch {
      const fallback =
        'Could not reach the FastAPI /chat endpoint. Make sure api.py is running on port 8000 with GEMINI_API_KEY set.';
      setMessages((prev) => [
        ...prev,
        { id: String(Date.now() + 1), role: 'assistant', text: fallback },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {/* Chat Panel */}
      {open && (
        <div className="mb-3 w-[340px] sm:w-[380px] h-[500px] bg-white rounded-3xl shadow-2xl border border-emerald-100 flex flex-col overflow-hidden">
          {/* Header */}
          <div
            className="px-4 py-3.5 flex items-center justify-between text-white"
            style={{ background: 'linear-gradient(120deg, #064e3b, #059669)' }}
          >
            <div className="flex items-center gap-2.5">
              <span
                className="h-9 w-9 rounded-xl flex items-center justify-center"
                style={{ background: 'rgba(255,255,255,0.16)' }}
              >
                <Sprout className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold leading-tight">AgriSense AI Chat</p>
                <p className="text-[11px]" style={{ color: '#d1fae5' }}>
                  Powered by Gemini · Voice enabled
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  if (voiceEnabled && 'speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                  }
                  setVoiceEnabled((v) => !v);
                }}
                title={voiceEnabled ? 'Mute voice replies' : 'Enable voice replies'}
                className="p-2 rounded-lg hover:bg-white/15 transition"
              >
                {voiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-2 rounded-lg hover:bg-white/15 transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#f6f8f5]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm ${
                    m.role === 'user'
                      ? 'text-white rounded-br-sm'
                      : 'bg-white text-gray-800 border border-emerald-100 rounded-bl-sm'
                  }`}
                  style={
                    m.role === 'user'
                      ? { background: 'linear-gradient(120deg, #047857, #10b981)' }
                      : undefined
                  }
                >
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-emerald-100 rounded-2xl px-3.5 py-2.5 flex items-center gap-2 text-xs text-emerald-700">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Thinking...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Voice error hint */}
          {voiceError && (
            <div className="px-3 py-1.5 bg-red-50 border-t border-red-100 text-[11px] text-red-700">
              {voiceError}
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 bg-white border-t border-emerald-100 flex items-center gap-2"
          >
            <button
              type="button"
              onClick={toggleVoiceInput}
              title={listening ? 'Stop listening' : 'Speak your question'}
              className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 transition ${
                listening
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              }`}
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={listening ? 'Listening...' : 'Ask or tap mic...'}
              className="flex-1 rounded-full border border-emerald-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />

            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="h-10 w-10 rounded-full flex items-center justify-center shrink-0 text-white disabled:opacity-40 transition"
              style={{ background: 'linear-gradient(120deg, #047857, #10b981)' }}
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="h-14 w-14 rounded-full shadow-xl flex items-center justify-center text-white transition hover:scale-105"
        style={{ background: 'linear-gradient(120deg, #047857, #10b981)' }}
        title="Open AgriSense AI Chat"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </div>
  );
}