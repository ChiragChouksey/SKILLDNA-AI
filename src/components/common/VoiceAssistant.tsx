import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Send, Volume2, VolumeX, X, Bot, User } from 'lucide-react';
import { apiFetch, ApiError } from '@/services/api';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface ChatMeta {
  isSimulated: boolean;
  provider: string;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  }
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: { transcript: string };
  length: number;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: { results: ArrayLike<SpeechRecognitionResultLike> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const QUICK_PROMPTS = [
  'Which careers match my skills?',
  'How do I build a resume?',
  'How do I find a mentor?',
];

export function VoiceAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceReplies, setVoiceReplies] = useState(true);
  const [provider, setProvider] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const speechSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      window.speechSynthesis?.cancel();
    };
  }, []);

  const speak = (text: string) => {
    if (!voiceReplies || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1;
    window.speechSynthesis.speak(utter);
  };

  const sendMessage = async (raw: string) => {
    const text = raw.trim();
    if (!text || sending) return;
    setMessages((prev) => [...prev, { role: 'user', text }]);
    setInput('');
    setSending(true);
    try {
      const data = await apiFetch<{ reply: string; meta: ChatMeta }>('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ message: text }),
      });
      setProvider(data.meta.provider);
      setMessages((prev) => [...prev, { role: 'assistant', text: data.reply }]);
      speak(data.reply);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Assistant is unavailable right now.';
      setMessages((prev) => [...prev, { role: 'assistant', text: msg }]);
    } finally {
      setSending(false);
    }
  };

  const stopSpeaking = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  };

  const togglePanel = () => {
    setOpen((v) => {
      if (v) stopSpeaking();
      return !v;
    });
  };

  const toggleListening = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      stopSpeaking();
      return;
    }
    const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Ctor) return;
    // User is about to speak — stop any AI voice playback immediately
    stopSpeaking();
    const rec = new Ctor();
    rec.lang = 'en-US';
    rec.interimResults = true;
    rec.continuous = false;
    let finalTranscript = '';
    rec.onresult = (e) => {
      let interim = '';
      let lastIsFinal = false;
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i];
        const t = r?.[0]?.transcript || '';
        if (r?.isFinal) {
          finalTranscript += t;
          lastIsFinal = true;
        } else {
          interim += t;
        }
      }
      // Live preview: words appear in the input box as they are spoken
      setInput((finalTranscript + interim).trim());
      if (lastIsFinal) {
        const msg = (finalTranscript + interim).trim();
        finalTranscript = '';
        setInput('');
        if (msg) void sendMessage(msg);
      }
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recognitionRef.current = rec;
    rec.start();
    setListening(true);
  };

  return (
    <>
      {/* Floating button */}
      <button
        type="button"
        onClick={togglePanel}
        aria-label={open ? 'Close AI assistant' : 'Open AI voice assistant'}
        className="fixed bottom-5 right-5 z-40 w-13 h-13 rounded-full shadow-lg flex items-center justify-center transition-transform hover:scale-105"
        style={{
          width: 52,
          height: 52,
          background: 'var(--accent-primary)',
          color: '#fff',
        }}
      >
        {open ? <X className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
      </button>

      {/* Chat panel */}
      {open && (
        <div
          className="fixed bottom-20 right-5 z-40 w-[calc(100vw-2.5rem)] max-w-sm rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          style={{
            background: 'var(--bg-primary)',
            border: '1px solid var(--border-color)',
            height: 'min(560px, calc(100vh - 8rem))',
          }}
          role="dialog"
          aria-label="AI transition assistant"
        >
          <div
            className="px-4 py-3 flex items-center justify-between"
            style={{ borderBottom: '1px solid var(--border-color)' }}
          >
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">SkillDNA Assistant</p>
              <p className="text-[10px] text-[var(--text-muted)]">
                {provider ? `${provider} · ` : ''}voice + text chat
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setVoiceReplies((v) => !v)}
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-hover)]"
                aria-label={voiceReplies ? 'Mute voice replies' : 'Enable voice replies'}
                title={voiceReplies ? 'Voice replies on' : 'Voice replies off'}
              >
                {voiceReplies ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {messages.length === 0 && (
              <div className="space-y-3 pt-1">
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  Ask me anything about careers, skills, your roadmap, resume, or mentors — or tap the
                  mic and speak.
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendMessage(q)}
                      className="px-2.5 py-1 rounded-full text-[11px] border"
                      style={{
                        borderColor: 'var(--border-color)',
                        color: 'var(--text-secondary)',
                        background: 'var(--bg-secondary)',
                      }}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.role === 'assistant' && (
                  <Bot className="w-4 h-4 mt-1 shrink-0" style={{ color: 'var(--accent-secondary)' }} />
                )}
                <div
                  className="max-w-[80%] rounded-2xl px-3 py-2 text-xs leading-relaxed"
                  style={{
                    background: m.role === 'user' ? 'var(--accent-primary)' : 'var(--bg-secondary)',
                    color: m.role === 'user' ? '#fff' : 'var(--text-primary)',
                    border: m.role === 'assistant' ? '1px solid var(--border-color)' : 'none',
                  }}
                >
                  {m.text}
                </div>
                {m.role === 'user' && <User className="w-4 h-4 mt-1 shrink-0 text-[var(--text-muted)]" />}
              </div>
            ))}
            {sending && (
              <p className="text-[11px] text-[var(--text-muted)] pl-6">Assistant is typing…</p>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="p-3 flex items-center gap-2" style={{ borderTop: '1px solid var(--border-color)' }}>
            {speechSupported && (
              <button
                type="button"
                onClick={toggleListening}
                aria-label={listening ? 'Stop listening' : 'Speak to assistant'}
                className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-colors"
                style={{
                  background: listening ? 'var(--danger-soft)' : 'var(--bg-secondary)',
                  color: listening ? 'var(--danger)' : 'var(--text-secondary)',
                  border: '1px solid var(--border-color)',
                }}
              >
                {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            )}
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void sendMessage(input);
              }}
              placeholder={listening ? 'Listening…' : 'Type or tap mic to speak…'}
              className="input-field flex-1 text-xs"
              maxLength={1000}
            />
            <button
              type="button"
              onClick={() => void sendMessage(input)}
              disabled={sending || !input.trim()}
              className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center disabled:opacity-40"
              style={{ background: 'var(--accent-primary)', color: '#fff' }}
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
