import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Languages,
  Globe,
  FileText,
  Upload,
  CheckSquare,
  Search,
  Box,
  ExternalLink,
  ArrowRight,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Pcm24kPlayer, startMicCapture16k, MicCaptureHandle } from '../lib/pcmAudio';
import { Hardware3DLab } from '../components/Hardware3DLab';
import { SectionMediaGallery } from '../components/SectionMediaGallery';
import { apiFetch } from '../lib/api';

type LabTab = 'voice' | 'translate' | 'search' | 'docs' | 'decisions' | 'match' | '3d';

interface TranscriptEntry {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface CitationSource {
  url: string;
  title?: string;
}

interface DecisionNoul {
  type: 'noul';
  noul: number;
  confidence: number;
}

interface DecisionChoice {
  type: 'choice';
  choice: string;
  probabilities: Record<string, number>;
  confidence: number;
}

interface DecisionScore {
  type: 'score';
  score: number;
  legend: Record<string, string>;
  probabilities: Record<string, number>;
  confidence: number;
}

type DecisionAnswer = DecisionNoul | DecisionChoice | DecisionScore;

interface SemanticResult {
  id: string;
  kind: 'course' | 'hardware' | 'library';
  title: string;
  subtitle: string;
  description: string;
  score: number;
}

const VOICE_OPTIONS = ['Zephyr', 'Puck', 'Kore', 'Charon', 'Fenrir', 'Aoede'];

const TRANSLATE_TARGETS = [
  { code: 'es', label: 'Spanish (Español)' },
  { code: 'bn', label: 'Bengali (বাংলা)' },
  { code: 'hi', label: 'Hindi (हिन्दी)' },
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'French (Français)' },
  { code: 'de', label: 'German (Deutsch)' },
  { code: 'ja', label: 'Japanese (日本語)' },
  { code: 'ar', label: 'Arabic (العربية)' },
  { code: 'pt', label: 'Portuguese (Português)' },
];

const TAB_ITEMS: { id: LabTab; label: string; icon: typeof Mic }[] = [
  { id: 'voice', label: 'Live Voice', icon: Mic },
  { id: 'translate', label: 'Live Translate', icon: Languages },
  { id: 'search', label: 'Web Search', icon: Globe },
  { id: 'docs', label: 'Doc Analyzer', icon: FileText },
  { id: 'decisions', label: 'Smart Evaluator', icon: CheckSquare },
  { id: 'match', label: 'Semantic Search', icon: Search },
  { id: '3d', label: '3D Workbench', icon: Box },
];

function wsBaseUrl(): string {
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}`;
}

export function AiLabPage() {
  const { language, aiConfigured, navigate } = useApp();
  const [activeTab, setActiveTab] = useState<LabTab>('voice');

  // --- Tab 1: Live Voice Tutor (gemini-4-live) ---
  const [voiceName, setVoiceName] = useState('Zephyr');
  const [voiceConnected, setVoiceConnected] = useState(false);
  const [voiceConnecting, setVoiceConnecting] = useState(false);
  const [voiceLevel, setVoiceLevel] = useState(0);
  const [voiceError, setVoiceError] = useState('');
  const [voiceLogs, setVoiceLogs] = useState<TranscriptEntry[]>([]);
  const voiceWsRef = useRef<WebSocket | null>(null);
  const voiceMicRef = useRef<MicCaptureHandle | null>(null);
  const voicePlayerRef = useRef<Pcm24kPlayer | null>(null);

  const stopVoiceSession = () => {
    voiceMicRef.current?.stop();
    voiceMicRef.current = null;
    if (voiceWsRef.current) {
      try {
        voiceWsRef.current.close();
      } catch {
        // ignore
      }
      voiceWsRef.current = null;
    }
    voicePlayerRef.current?.dispose();
    voicePlayerRef.current = null;
    setVoiceConnected(false);
    setVoiceConnecting(false);
    setVoiceLevel(0);
  };

  const appendTranscript = (
    setter: React.Dispatch<React.SetStateAction<TranscriptEntry[]>>,
    role: 'user' | 'assistant',
    chunk: string,
  ) => {
    setter((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.role === role) {
        const updated = [...prev];
        updated[updated.length - 1] = { ...last, text: `${last.text}${chunk}` };
        return updated;
      }
      return [...prev, { id: `${role}-${Date.now()}-${Math.random()}`, role, text: chunk }];
    });
  };

  const startVoiceSession = async () => {
    if (voiceConnected || voiceConnecting) return;
    setVoiceError('');
    setVoiceConnecting(true);

    const player = new Pcm24kPlayer();
    voicePlayerRef.current = player;

    const ws = new WebSocket(
      `${wsBaseUrl()}/ws/live-voice?voice=${encodeURIComponent(voiceName)}&lang=${encodeURIComponent(language)}`,
    );
    voiceWsRef.current = ws;

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(String(event.data)) as {
          ready?: boolean;
          audio?: string;
          inputTranscript?: string;
          outputTranscript?: string;
          interrupted?: boolean;
          error?: string;
        };
        if (msg.error) {
          setVoiceError(msg.error);
          stopVoiceSession();
          return;
        }
        if (msg.ready) {
          setVoiceConnected(true);
          setVoiceConnecting(false);
        }
        if (msg.interrupted) {
          player.interrupt();
        }
        if (msg.audio) {
          player.enqueue(msg.audio);
        }
        if (msg.inputTranscript) {
          appendTranscript(setVoiceLogs, 'user', msg.inputTranscript);
        }
        if (msg.outputTranscript) {
          appendTranscript(setVoiceLogs, 'assistant', msg.outputTranscript);
        }
      } catch {
        // ignore malformed frames
      }
    };

    ws.onerror = () => {
      setVoiceError('Could not connect to the live voice server.');
      stopVoiceSession();
    };

    ws.onclose = () => {
      setVoiceConnected(false);
      setVoiceConnecting(false);
      voiceMicRef.current?.stop();
      voiceMicRef.current = null;
    };

    try {
      const mic = await startMicCapture16k(
        (base64Pcm) => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ audio: base64Pcm }));
          }
        },
        (level) => setVoiceLevel(level),
      );
      voiceMicRef.current = mic;
    } catch {
      setVoiceError('Microphone access was denied or is unavailable in this browser.');
      stopVoiceSession();
    }
  };

  // --- Tab 2: Live Translator (gemini-4-live-translate) ---
  const [targetLang, setTargetLang] = useState('es');
  const [transConnected, setTransConnected] = useState(false);
  const [transConnecting, setTransConnecting] = useState(false);
  const [transLevel, setTransLevel] = useState(0);
  const [transError, setTransError] = useState('');
  const [transInputText, setTransInputText] = useState('');
  const [transOutputText, setTransOutputText] = useState('');
  const transWsRef = useRef<WebSocket | null>(null);
  const transMicRef = useRef<MicCaptureHandle | null>(null);
  const transPlayerRef = useRef<Pcm24kPlayer | null>(null);

  const stopTranslateSession = () => {
    transMicRef.current?.stop();
    transMicRef.current = null;
    if (transWsRef.current) {
      try {
        transWsRef.current.close();
      } catch {
        // ignore
      }
      transWsRef.current = null;
    }
    transPlayerRef.current?.dispose();
    transPlayerRef.current = null;
    setTransConnected(false);
    setTransConnecting(false);
    setTransLevel(0);
  };

  const startTranslateSession = async () => {
    if (transConnected || transConnecting) return;
    setTransError('');
    setTransConnecting(true);

    const player = new Pcm24kPlayer();
    transPlayerRef.current = player;

    const ws = new WebSocket(
      `${wsBaseUrl()}/ws/live-translate?target=${encodeURIComponent(targetLang)}`,
    );
    transWsRef.current = ws;

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(String(event.data)) as {
          ready?: boolean;
          audio?: string;
          inputTranscript?: string;
          outputTranscript?: string;
          interrupted?: boolean;
          error?: string;
        };
        if (msg.error) {
          setTransError(msg.error);
          stopTranslateSession();
          return;
        }
        if (msg.ready) {
          setTransConnected(true);
          setTransConnecting(false);
        }
        if (msg.interrupted) {
          player.interrupt();
        }
        if (msg.audio) {
          player.enqueue(msg.audio);
        }
        if (msg.inputTranscript) {
          setTransInputText((prev) => `${prev}${msg.inputTranscript}`);
        }
        if (msg.outputTranscript) {
          setTransOutputText((prev) => `${prev}${msg.outputTranscript}`);
        }
      } catch {
        // ignore
      }
    };

    ws.onerror = () => {
      setTransError('Could not connect to the live translation server.');
      stopTranslateSession();
    };

    ws.onclose = () => {
      setTransConnected(false);
      setTransConnecting(false);
      transMicRef.current?.stop();
      transMicRef.current = null;
    };

    try {
      const mic = await startMicCapture16k(
        (base64Pcm) => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ audio: base64Pcm }));
          }
        },
        (level) => setTransLevel(level),
      );
      transMicRef.current = mic;
    } catch {
      setTransError('Microphone access was denied or is unavailable in this browser.');
      stopTranslateSession();
    }
  };

  useEffect(() => {
    return () => {
      stopVoiceSession();
      stopTranslateSession();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Tab 3: Google Search Grounding (gemini-helium) ---
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchAnswer, setSearchAnswer] = useState('');
  const [searchSources, setSearchSources] = useState<CitationSource[]>([]);
  const [searchError, setSearchError] = useState('');

  const runGroundedSearch = async (queryText: string) => {
    const q = queryText.trim();
    if (!q || searchLoading) return;
    setSearchError('');
    setSearchLoading(true);
    setSearchAnswer('');
    setSearchSources([]);
    try {
      const res = await fetch('/api/search-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q, language, stream: true }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || contentType.includes('application/json')) {
        const data = (await res.json().catch(() => ({}))) as {
          answer?: string;
          sources?: CitationSource[];
          error?: string;
        };
        if (!res.ok) {
          setSearchError(data.error || 'Search grounding request failed.');
          return;
        }
        setSearchAnswer(data.answer || '');
        setSearchSources(Array.isArray(data.sources) ? data.sources : []);
        return;
      }

      if (!res.body) {
        setSearchError('Streaming response unavailable. Please try again.');
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const rawEvent of events) {
          const line = rawEvent
            .split('\n')
            .find((l) => l.startsWith('data:'));
          if (!line) continue;
          const jsonText = line.slice(5).trim();
          if (!jsonText) continue;

          let payload: {
            delta?: string;
            done?: boolean;
            sources?: CitationSource[];
            error?: string;
          };
          try {
            payload = JSON.parse(jsonText);
          } catch {
            continue;
          }

          if (payload.error) {
            setSearchError(payload.error);
            return;
          }
          if (payload.delta) {
            const chunk = payload.delta;
            setSearchAnswer((prev) => prev + chunk);
          }
          if (payload.done && Array.isArray(payload.sources)) {
            setSearchSources(payload.sources);
          }
        }
      }
    } catch {
      setSearchError('Network error reaching /api/search-answer.');
    } finally {
      setSearchLoading(false);
    }
  };

  // --- Tab 4: Document & File Analyzer (gemini-helium) ---
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docPrompt, setDocPrompt] = useState(
    'Summarize this file clearly with key concepts, bullet takeaways, and 3 practice questions.',
  );
  const [docLoading, setDocLoading] = useState(false);
  const [docResult, setDocResult] = useState('');
  const [docMeta, setDocMeta] = useState('');
  const [docError, setDocError] = useState('');

  const handleAnalyzeDoc = async (e: FormEvent) => {
    e.preventDefault();
    if (!docFile || docLoading) return;
    setDocError('');
    setDocResult('');
    setDocLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', docFile);
      formData.append('prompt', docPrompt);
      formData.append('language', language);

      const res = await fetch('/api/analyze-doc', {
        method: 'POST',
        body: formData,
      });
      const data = (await res.json()) as {
        analysis?: string;
        fileName?: string;
        sizeBytes?: number;
        error?: string;
      };
      if (!res.ok) {
        setDocError(data.error || 'Could not analyze the uploaded document.');
        return;
      }
      setDocResult(data.analysis || '');
      setDocMeta(
        `${data.fileName || docFile.name} · ${((data.sizeBytes || docFile.size) / 1024).toFixed(1)} KB`,
      );
    } catch {
      setDocError('Network error uploading document for analysis.');
    } finally {
      setDocLoading(false);
    }
  };

  // --- Tab 5: Smart Evaluator (gemini-decision-2) ---
  const [decMode, setDecMode] = useState<'rubric' | 'ticket'>('rubric');
  const [decContext, setDecContext] = useState(
    'Explain how PWM (Pulse Width Modulation) controls the brightness of an LED or speed of a DC motor on a microcontroller.',
  );
  const [decInput, setDecInput] = useState(
    'PWM rapidly toggles a digital pin between HIGH and LOW. By adjusting the duty cycle percentage—the time the signal stays HIGH in each period—the average power delivered changes smoothly, dimming the LED or varying motor speed.',
  );
  const [decLoading, setDecLoading] = useState(false);
  const [decError, setDecError] = useState('');
  const [decAnswers, setDecAnswers] = useState<Record<string, DecisionAnswer> | null>(null);
  const [decOutputTokens, setDecOutputTokens] = useState<number | null>(null);

  const switchDecMode = (mode: 'rubric' | 'ticket') => {
    setDecMode(mode);
    setDecAnswers(null);
    setDecError('');
    if (mode === 'rubric') {
      setDecContext(
        'Explain how PWM (Pulse Width Modulation) controls the brightness of an LED or speed of a DC motor on a microcontroller.',
      );
      setDecInput(
        'PWM rapidly toggles a digital pin between HIGH and LOW. By adjusting the duty cycle percentage—the time the signal stays HIGH in each period—the average power delivered changes smoothly, dimming the LED or varying motor speed.',
      );
    } else {
      setDecContext('PROPORIX Help Desk incoming learner ticket.');
      setDecInput(
        'My C++ code fails to run in the Online Compiler with a timeout error whenever I click Run Code, blocking me from completing the lab quiz today.',
      );
    }
  };

  const runDecision = async (e: FormEvent) => {
    e.preventDefault();
    if (!decInput.trim() || decLoading) return;
    setDecError('');
    setDecAnswers(null);
    setDecLoading(true);
    try {
      const res = await fetch('/api/decisions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: decMode,
          inputText: decInput,
          contextText: decContext,
        }),
      });
      const data = (await res.json()) as {
        answers?: Record<string, DecisionAnswer>;
        totalOutputTokens?: number;
        error?: string;
      };
      if (!res.ok) {
        setDecError(data.error || 'Evaluation request failed.');
        return;
      }
      setDecAnswers(data.answers || null);
      setDecOutputTokens(typeof data.totalOutputTokens === 'number' ? data.totalOutputTokens : null);
    } catch {
      setDecError('Network error reaching /api/decisions.');
    } finally {
      setDecLoading(false);
    }
  };

  // --- Tab 6: Smart Semantic Search (gemini-embedding-2) ---
  const [matchQuery, setMatchQuery] = useState('');
  const [matchKind, setMatchKind] = useState<'all' | 'course' | 'hardware' | 'library'>('all');
  const [matchLoading, setMatchLoading] = useState(false);
  const [matchResults, setMatchResults] = useState<SemanticResult[]>([]);
  const [matchError, setMatchError] = useState('');

  const runSemanticSearch = async (qOverride?: string) => {
    const q = (qOverride ?? matchQuery).trim();
    if (!q || matchLoading) return;
    setMatchError('');
    setMatchLoading(true);
    try {
      const res = await fetch('/api/semantic-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q, kind: matchKind, limit: 10 }),
      });
      const data = (await res.json()) as { results?: SemanticResult[]; error?: string };
      if (!res.ok) {
        setMatchError(data.error || 'Semantic search failed.');
        return;
      }
      setMatchResults(Array.isArray(data.results) ? data.results : []);
    } catch {
      setMatchError('Network error reaching /api/semantic-search.');
    } finally {
      setMatchLoading(false);
    }
  };

  const openMatchItem = (item: SemanticResult) => {
    if (item.kind === 'course') {
      navigate('course-detail', { courseId: item.id });
    } else if (item.kind === 'hardware') {
      navigate('hardware', { hardwareId: item.id });
    } else {
      navigate('library');
    }
  };

  return (
    <div className="bg-slate-50 min-h-[80vh] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="max-w-3xl mb-6">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8] mb-2">
            PROPORIX Interactive Labs
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0B1528] tracking-tight">
            AI Lab & Interactive Workbench
          </h1>
          <p className="text-[15.5px] text-slate-600 mt-2 leading-relaxed">
            Practice with live voice tutoring, real-time speech translation, grounded web research, document analysis, rubric scoring, semantic catalog search, and an interactive 3D electronics bench.
          </p>
        </div>

        {!aiConfigured && activeTab !== '3d' && (
          <div className="mb-6 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-xs font-medium text-[#0B1528]">
            Set <code className="font-mono font-bold text-[#1D4ED8]">GEMINI_API_KEY</code> in{' '}
            <code className="font-mono font-bold text-[#1D4ED8]">.env</code> /{' '}
            <code className="font-mono font-bold text-[#1D4ED8]">.env.local</code> (localhost — run{' '}
            <code className="font-mono font-bold text-[#1D4ED8]">npm run dev</code> on port 3000) or{' '}
            Settings &gt; Secrets to enable live AI sessions. The 3D Workbench works completely offline.
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-1.5 bg-white border border-slate-200 rounded-xl p-2 mb-8">
          {TAB_ITEMS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (activeTab === 'voice' && tab.id !== 'voice') stopVoiceSession();
                  if (activeTab === 'translate' && tab.id !== 'translate') stopTranslateSession();
                  setActiveTab(tab.id);
                }}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B1528] text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B1528]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-blue-300' : 'text-slate-400'}`} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* 1. LIVE VOICE TUTOR */}
        {activeTab === 'voice' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="text-xl font-bold text-[#0B1528]">Live Voice Tutor</h2>
                <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                  Speak naturally about programming, AI, circuits, or hardware. Audio streams in real time with interruption support.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Tutor Voice
                </label>
                <select
                  value={voiceName}
                  onChange={(e) => setVoiceName(e.target.value)}
                  disabled={voiceConnected || voiceConnecting}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                >
                  {VOICE_OPTIONS.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                  <span>Microphone Level</span>
                  <span>
                    {voiceConnected
                      ? 'Connected'
                      : voiceConnecting
                        ? 'Connecting...'
                        : 'Ready'}
                  </span>
                </div>
                <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1D4ED8] transition-all duration-75"
                    style={{ width: `${Math.round((voiceConnected ? voiceLevel : 0) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="flex gap-2.5">
                {!voiceConnected ? (
                  <button
                    type="button"
                    onClick={() => void startVoiceSession()}
                    disabled={voiceConnecting}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
                  >
                    <Mic className="w-4 h-4" />
                    {voiceConnecting ? 'Connecting...' : 'Start Voice Session'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopVoiceSession}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
                  >
                    <MicOff className="w-4 h-4" />
                    End Session
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setVoiceLogs([])}
                  aria-label="Clear transcript"
                  className="px-3.5 py-3 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {voiceError && (
                <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                  {voiceError}
                </div>
              )}
            </div>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col min-h-[400px]">
              <h3 className="text-sm font-bold text-[#0B1528] mb-3">Live Transcript</h3>
              <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 overflow-y-auto max-h-[380px]">
                {voiceLogs.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Start a session and ask a question aloud — both your speech and the tutor response appear here in real time.
                  </p>
                ) : (
                  voiceLogs.map((entry) => (
                    <div
                      key={entry.id}
                      className={`p-3 rounded-lg text-xs leading-relaxed ${
                        entry.role === 'user'
                          ? 'bg-[#1D4ED8] text-white ml-8'
                          : 'bg-white border border-slate-200 text-slate-800 mr-8'
                      }`}
                    >
                      <span className="block text-[10px] font-bold uppercase tracking-wider opacity-75 mb-1">
                        {entry.role === 'user' ? 'You' : 'PROPORIX Tutor'}
                      </span>
                      {entry.text}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* 2. LIVE SPEECH TRANSLATOR */}
        {activeTab === 'translate' && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="flex-1 max-w-md">
                <h2 className="text-xl font-bold text-[#0B1528]">Real-Time Speech Translator</h2>
                <p className="text-sm text-slate-600 mt-1">
                  Speak in any language and hear instant spoken translation with live dual-pane transcripts.
                </p>
                <div className="mt-4">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Translate Into
                  </label>
                  <select
                    value={targetLang}
                    onChange={(e) => setTargetLang(e.target.value)}
                    disabled={transConnected || transConnecting}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  >
                    {TRANSLATE_TARGETS.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                {!transConnected ? (
                  <button
                    type="button"
                    onClick={() => void startTranslateSession()}
                    disabled={transConnecting}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
                  >
                    <Languages className="w-4 h-4" />
                    {transConnecting ? 'Connecting...' : 'Start Translating'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopTranslateSession}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
                  >
                    <MicOff className="w-4 h-4" />
                    Stop Translation
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setTransInputText('');
                    setTransOutputText('');
                  }}
                  className="px-4 py-3 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Clear
                </button>
              </div>
            </div>

            {transConnected && (
              <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#1D4ED8] transition-all duration-75"
                  style={{ width: `${Math.round(transLevel * 100)}%` }}
                />
              </div>
            )}

            {transError && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
                {transError}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 min-h-[260px]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Original Speech Transcript
                </h3>
                <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                  {transInputText || 'Waiting for microphone input...'}
                </p>
              </div>
              <div className="bg-[#0B1528] text-white rounded-2xl p-6 min-h-[260px]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-blue-300 mb-3">
                  Translated Output ({TRANSLATE_TARGETS.find((l) => l.code === targetLang)?.label})
                </h3>
                <p className="text-sm text-slate-100 leading-relaxed whitespace-pre-wrap">
                  {transOutputText || 'Spoken translation audio and text will appear here.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 3. WEB SEARCH GROUNDING */}
        {activeTab === 'search' && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <h2 className="text-xl font-bold text-[#0B1528]">Grounded Web Research</h2>
              <p className="text-sm text-slate-600 mt-1 mb-4">
                Ask current technology, documentation, or engineering questions backed by live Google Search citations.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void runGroundedSearch(searchQuery);
                }}
                className="flex flex-col sm:flex-row gap-3"
              >
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="e.g., Latest Python release features or Raspberry Pi 5 specs..."
                  className="flex-1 px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
                <button
                  type="submit"
                  disabled={searchLoading || !searchQuery.trim()}
                  className="px-5 py-2.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold disabled:opacity-50 whitespace-nowrap cursor-pointer"
                >
                  {searchLoading ? 'Searching...' : 'Search & Answer'}
                </button>
              </form>

              <div className="flex flex-wrap gap-2 mt-3">
                {[
                  'Latest LTS version of Node.js and key features',
                  'ESP32-S3 vs ESP32-C6 comparison for IoT',
                  'Recent open-source robotics middleware updates',
                ].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setSearchQuery(sample);
                      void runGroundedSearch(sample);
                    }}
                    className="text-xs text-[#1D4ED8] hover:underline font-medium cursor-pointer"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>

            {searchError && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-4">
                {searchError}
              </div>
            )}

            {searchAnswer && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
                <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                  {searchAnswer}
                </div>

                {searchSources.length > 0 && (
                  <div className="pt-4 border-t border-slate-200">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                      Sources Cited
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {searchSources.map((src) => {
                        let domain = src.url;
                        try {
                          domain = new URL(src.url).hostname.replace(/^www\./, '');
                        } catch {
                          // fallback raw url
                        }
                        return (
                          <a
                            key={src.url}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg border border-slate-200 hover:border-[#1D4ED8] text-xs transition-colors"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-[#0B1528] truncate">
                                {src.title || domain}
                              </p>
                              <p className="text-slate-500 truncate">{domain}</p>
                            </div>
                            <ExternalLink className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 4. DOCUMENT & FILE ANALYZER */}
        {activeTab === 'docs' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAnalyzeDoc}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
            >
              <div>
                <h2 className="text-xl font-bold text-[#0B1528]">Document & File Analyzer</h2>
                <p className="text-sm text-slate-600 mt-1">
                  Upload PDF, Word (.docx), Excel (.xlsx), PowerPoint (.pptx), text, CSV, or diagram images for structured study notes and Q&A.
                </p>
              </div>

              <label className="block border-2 border-dashed border-slate-300 hover:border-[#1D4ED8] rounded-xl p-5 text-center cursor-pointer transition-colors bg-slate-50">
                <Upload className="w-6 h-6 text-[#1D4ED8] mx-auto mb-2" />
                <span className="block text-sm font-semibold text-[#0B1528]">
                  {docFile ? docFile.name : 'Choose a file to analyze'}
                </span>
                <span className="block text-xs text-slate-500 mt-1">
                  PDF, DOCX, XLSX, PPTX, TXT, MD, CSV, PNG, JPG (up to 20 MB)
                </span>
                <input
                  type="file"
                  accept=".pdf,.docx,.xlsx,.pptx,.txt,.md,.csv,.png,.jpg,.jpeg,.webp"
                  className="hidden"
                  onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                />
              </label>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Analysis Goal
                </label>
                <textarea
                  rows={3}
                  value={docPrompt}
                  onChange={(e) => setDocPrompt(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
                <div className="flex flex-wrap gap-2 mt-2">
                  {[
                    {
                      label: 'Summarize',
                      text: 'Provide a clear executive summary and key bullet takeaways.',
                    },
                    {
                      label: 'Study Notes',
                      text: 'Convert this document into concise study notes with definitions and formulas.',
                    },
                    {
                      label: 'Quiz Me',
                      text: 'Generate 5 multiple-choice quiz questions with answers and explanations based on this file.',
                    },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setDocPrompt(preset.text)}
                      className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={!docFile || docLoading}
                className="w-full py-3 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
              >
                {docLoading ? 'Analyzing Document...' : 'Analyze File'}
              </button>

              {docError && (
                <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                  {docError}
                </div>
              )}
            </form>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 min-h-[380px] flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="text-sm font-bold text-[#0B1528]">Analysis Output</h3>
                {docMeta && <span className="text-xs text-slate-500">{docMeta}</span>}
              </div>
              <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-4 overflow-y-auto max-h-[520px]">
                {docResult ? (
                  <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                    {docResult}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    Upload a syllabus, lecture slide deck, datasheet PDF, spreadsheet, or lab report to generate insights.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 5. SMART EVALUATOR (gemini-decision-2) */}
        {activeTab === 'decisions' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={runDecision}
              className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
            >
              <div>
                <h2 className="text-xl font-bold text-[#0B1528]">Smart Rubric & Triage Evaluator</h2>
                <p className="text-sm text-slate-600 mt-1">
                  Structured yes/no checks, routing decisions, and calibrated rubric scores powered by <span className="font-mono text-xs">gemini-decision-2</span>.
                </p>
              </div>

              <div className="flex gap-2 bg-slate-100 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => switchDecMode('rubric')}
                  className={`flex-1 py-2 text-xs font-semibold rounded-md cursor-pointer ${
                    decMode === 'rubric' ? 'bg-white text-[#0B1528] shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Exercise Rubric Grader
                </button>
                <button
                  type="button"
                  onClick={() => switchDecMode('ticket')}
                  className={`flex-1 py-2 text-xs font-semibold rounded-md cursor-pointer ${
                    decMode === 'ticket' ? 'bg-white text-[#0B1528] shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Help Desk Ticket Triage
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {decMode === 'rubric' ? 'Exercise Prompt' : 'Context'}
                </label>
                <textarea
                  rows={2}
                  value={decContext}
                  onChange={(e) => setDecContext(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {decMode === 'rubric' ? 'Learner Answer' : 'Support Ticket Message'}
                </label>
                <textarea
                  rows={4}
                  value={decInput}
                  onChange={(e) => setDecInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
              </div>

              <button
                type="submit"
                disabled={decLoading || !decInput.trim()}
                className="w-full py-3 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
              >
                {decLoading ? 'Evaluating...' : 'Run Calibrated Evaluation'}
              </button>

              {decError && (
                <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                  {decError}
                </div>
              )}
            </form>

            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0B1528]">Decision Breakdown</h3>
                {decOutputTokens !== null && (
                  <span className="text-[11px] font-mono text-slate-500">
                    output tokens: {decOutputTokens}
                  </span>
                )}
              </div>

              {!decAnswers ? (
                <p className="text-xs text-slate-500">
                  Run an evaluation to see calibrated probabilities, confidence levels, and ordered rubric scores.
                </p>
              ) : (
                <div className="space-y-4">
                  {Object.entries(decAnswers).map(([key, ans]) => (
                    <div key={key} className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#0B1528]">
                          {key.replace(/_/g, ' ')}
                        </span>
                        <span className="text-xs font-semibold text-[#1D4ED8]">
                          Confidence: {Math.round(ans.confidence * 100)}%
                        </span>
                      </div>

                      {ans.type === 'noul' && (
                        <div>
                          <div className="flex justify-between text-xs text-slate-700 mb-1">
                            <span>Probability of Yes</span>
                            <span className="font-mono font-bold">
                              {(ans.noul * 100).toFixed(1)}%
                            </span>
                          </div>
                          <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#1D4ED8]"
                              style={{ width: `${Math.round(ans.noul * 100)}%` }}
                            />
                          </div>
                        </div>
                      )}

                      {ans.type === 'choice' && (
                        <div className="space-y-1.5">
                          <p className="text-sm font-bold text-[#0B1528]">
                            Selected: {ans.choice.replace(/_/g, ' ')}
                          </p>
                          {Object.entries(ans.probabilities)
                            .sort(([, a], [, b]) => b - a)
                            .map(([opt, prob]) => (
                              <div key={opt} className="space-y-0.5">
                                <div className="flex justify-between text-[11px] text-slate-600">
                                  <span>{opt.replace(/_/g, ' ')}</span>
                                  <span className="font-mono">{(prob * 100).toFixed(1)}%</span>
                                </div>
                                <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-[#1D4ED8]"
                                    style={{ width: `${Math.round(prob * 100)}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                        </div>
                      )}

                      {ans.type === 'score' && (
                        <div className="space-y-2">
                          <p className="text-sm font-bold text-[#0B1528]">
                            Weighted Score: {ans.score.toFixed(2)} /{' '}
                            {Math.max(1, Object.keys(ans.legend).length - 1)}
                          </p>
                          {Object.entries(ans.legend).map(([idx, label]) => {
                            const p = ans.probabilities[idx] ?? 0;
                            return (
                              <div key={idx} className="space-y-0.5">
                                <div className="flex justify-between gap-2 text-[11px] text-slate-700">
                                  <span className="truncate">
                                    {idx}: {label}
                                  </span>
                                  <span className="font-mono shrink-0">
                                    {(p * 100).toFixed(1)}%
                                  </span>
                                </div>
                                <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-[#0B1528]"
                                    style={{ width: `${Math.round(p * 100)}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 6. SEMANTIC SEARCH & MATCH (gemini-embedding-2) */}
        {activeTab === 'match' && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div>
                <h2 className="text-xl font-bold text-[#0B1528]">Smart Semantic Search</h2>
                <p className="text-sm text-slate-600 mt-1">
                  Describe what you want to build or learn in plain language — ranked by vector similarity across PROPORIX courses, hardware guides, and study materials.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void runSemanticSearch();
                }}
                className="flex flex-col md:flex-row gap-3"
              >
                <input
                  type="text"
                  value={matchQuery}
                  onChange={(e) => setMatchQuery(e.target.value)}
                  placeholder="e.g., build an obstacle avoiding robot with Wi-Fi telemetry..."
                  className="flex-1 px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
                <select
                  value={matchKind}
                  onChange={(e) => setMatchKind(e.target.value as typeof matchKind)}
                  className="px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="all">All Catalog</option>
                  <option value="course">Courses</option>
                  <option value="hardware">Hardware</option>
                  <option value="library">Study Library</option>
                </select>
                <button
                  type="submit"
                  disabled={matchLoading || !matchQuery.trim()}
                  className="px-5 py-2.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {matchLoading ? 'Matching...' : 'Find Matches'}
                </button>
              </form>

              <div className="flex flex-wrap gap-3">
                {[
                  'detect distance and move a robotic arm',
                  'query relational tables and analyze sales data',
                  'learn neural networks and prompt engineering',
                ].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setMatchQuery(sample);
                      void runSemanticSearch(sample);
                    }}
                    className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>

            {matchError && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-4">
                {matchError}
              </div>
            )}

            {matchResults.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {matchResults.map((item) => (
                  <button
                    key={`${item.kind}-${item.id}`}
                    type="button"
                    onClick={() => openMatchItem(item)}
                    className="text-left bg-white border border-slate-200 hover:border-[#1D4ED8] rounded-xl p-5 flex flex-col justify-between transition-colors cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-xs font-semibold text-[#1D4ED8]">
                          {item.subtitle}
                        </span>
                        <span className="text-[11px] font-mono font-semibold text-slate-600">
                          {(item.score * 100).toFixed(0)}% match
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#0B1528] mb-1.5">{item.title}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed mb-3">
                        {item.description}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B1528]">
                      Open resource <ArrowRight className="w-3.5 h-3.5 text-[#1D4ED8]" />
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 7. 3D HARDWARE WORKBENCH */}
        {activeTab === '3d' && <Hardware3DLab />}

        <SectionMediaGallery
          section="ai-lab"
          heading="AI Lab Materials & Datasets"
          subtitle="Research PDFs, sample documents, demo photos, and lab videos."
          className="mt-12"
        />
      </div>
    </div>
  );
}
