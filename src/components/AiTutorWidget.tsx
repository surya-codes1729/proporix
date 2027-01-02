import { ChangeEvent, DragEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  FileText,
  Globe,
  ImagePlus,
  Music,
  Paperclip,
  RotateCcw,
  Send,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Language } from '../types';
import { LooperRobot } from './LooperRobot';
import { apiFetch } from '../lib/api';

interface CitationSource {
  url: string;
  title?: string;
}

interface AttachmentMeta {
  id: string;
  name: string;
  size: number;
  kind: 'image' | 'audio' | 'file';
  previewUrl?: string;
}

interface PendingAttachment extends AttachmentMeta {
  file: File;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isDemo?: boolean;
  sources?: CitationSource[];
  attachments?: AttachmentMeta[];
}

const MAX_FILES = 3;
const MAX_FILE_BYTES = 8 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.gif',
  '.pdf',
  '.docx',
  '.xlsx',
  '.pptx',
  '.txt',
  '.md',
  '.csv',
  '.json',
  '.py',
  '.js',
  '.jsx',
  '.ts',
  '.tsx',
  '.c',
  '.cpp',
  '.cc',
  '.h',
  '.hpp',
  '.java',
  '.html',
  '.css',
  '.sql',
  '.xml',
  '.yaml',
  '.yml',
  '.mp3',
  '.wav',
  '.ogg',
  '.m4a',
  '.webm',
]);

const PHOTO_ACCEPT = 'image/png,image/jpeg,image/webp,image/gif,image/*';
const FILE_ACCEPT =
  '.pdf,.docx,.xlsx,.pptx,.txt,.md,.csv,.json,.py,.js,.jsx,.ts,.tsx,.c,.cpp,.cc,.h,.hpp,.java,.html,.css,.sql,.xml,.yaml,.yml,.mp3,.wav,.ogg,.m4a,.webm,audio/*';

const MEDIA_LABELS: Record<
  Language,
  {
    photo: string;
    file: string;
    dropHint: string;
    uploadHint: string;
    askWithMedia: string;
    maxFilesErr: string;
    maxSizeErr: string;
    unsupportedErr: string;
    analyzing: string;
    emptyErr: string;
    attachedFallback: string;
  }
> = {
  en: {
    photo: 'Photo',
    file: 'File',
    dropHint: 'Drop photo or file here',
    uploadHint: 'Supports photos, PDF, Docs, audio & code files (max 3 files, 8 MB each).',
    askWithMedia: 'Ask about this photo/file (optional)...',
    maxFilesErr: 'You can attach up to 3 files per message.',
    maxSizeErr: 'Each file must be 8 MB or smaller.',
    unsupportedErr: 'Unsupported file type. Upload PNG/JPG/WebP/GIF, PDF, Office doc, audio, or text/code file.',
    analyzing: 'Analyzing your file...',
    emptyErr: 'Uploaded file appears empty.',
    attachedFallback: 'Analyze attached file',
  },
  bn: {
    photo: 'ফটো',
    file: 'ফাইল',
    dropHint: 'ফটো বা ফাইল এখানে ড্রপ করুন',
    uploadHint: 'ফটো, PDF, ডক, অডিও ও কোড ফাইল সাপোর্ট করে (সর্বোচ্চ ৩টি, ৮ MB করে)।',
    askWithMedia: 'এই ফটো/ফাইল সম্পর্কে কিছু জিজ্ঞাসা করুন (ঐচ্ছিক)...',
    maxFilesErr: 'একটি মেসেজে সর্বোচ্চ ৩টি ফাইল যোগ করা যাবে।',
    maxSizeErr: 'প্রতিটি ফাইল ৮ MB বা তার কম হতে হবে।',
    unsupportedErr: 'এই ফাইল টাইপ সাপোর্ট করে না। ফটো, PDF, ডক, অডিও বা টেক্সট/কোড ফাইল দিন।',
    analyzing: 'আপনার ফাইল বিশ্লেষণ করা হচ্ছে...',
    emptyErr: 'আপলোড করা ফাইলটি খালি।',
    attachedFallback: 'সংযুক্ত ফাইল বিশ্লেষণ করুন',
  },
  hi: {
    photo: 'फोटो',
    file: 'फ़ाइल',
    dropHint: 'फोटो या फ़ाइल यहाँ ड्रॉप करें',
    uploadHint: 'फोटो, PDF, डॉक, ऑडियो और कोड फ़ाइल समर्थित हैं (अधिकतम 3, 8 MB प्रत्येक)।',
    askWithMedia: 'इस फोटो/फ़ाइल के बारे में पूछें (वैकल्पिक)...',
    maxFilesErr: 'एक संदेश में अधिकतम 3 फ़ाइलें जोड़ सकते हैं।',
    maxSizeErr: 'प्रत्येक फ़ाइल 8 MB या उससे छोटी होनी चाहिए।',
    unsupportedErr: 'असमर्थित फ़ाइल प्रकार। फोटो, PDF, डॉक, ऑडियो या टेक्स्ट/कोड फ़ाइल अपलोड करें।',
    analyzing: 'आपकी फ़ाइल का विश्लेषण हो रहा है...',
    emptyErr: 'अपलोड की गई फ़ाइल खाली है।',
    attachedFallback: 'संलग्न फ़ाइल का विश्लेषण करें',
  },
};

const SUGGESTIONS: Record<Language, string[]> = {
  en: [
    'Explain Python functions with a simple example',
    'How does an ultrasonic sensor measure distance?',
    'Which PROPORIX track should a beginner start with?',
    'Compare Arduino Uno and ESP32',
  ],
  bn: [
    'একটি সহজ উদাহরণ দিয়ে Python function বোঝান',
    'Arduino Uno ও ESP32-এর মধ্যে পার্থক্য কী?',
    'নতুনদের জন্য কোন PROPORIX ট্র্যাক ভালো হবে?',
  ],
  hi: [
    'आसान उदाहरण के साथ Python function समझाएं',
    'Arduino Uno और ESP32 में क्या अंतर है?',
    'शुरुआती लोगों के लिए कौन सा PROPORIX ट्रैक सही है?',
  ],
};

function getFileExtension(name: string): string {
  const idx = name.lastIndexOf('.');
  return idx >= 0 ? name.slice(idx).toLowerCase() : '';
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function detectKind(file: File): 'image' | 'audio' | 'file' {
  const ext = getFileExtension(file.name);
  if (file.type.startsWith('image/') || ['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(ext)) {
    return 'image';
  }
  if (file.type.startsWith('audio/') || ['.mp3', '.wav', '.ogg', '.m4a', '.webm'].includes(ext)) {
    return 'audio';
  }
  return 'file';
}

function buildDemoReply(prompt: string, language: Language, fileCount: number): string {
  if (fileCount > 0) {
    if (language === 'bn') {
      return `[ডেমো গাইড] আপনি ${fileCount}টি ফাইল সংযুক্ত করেছেন। সার্ভারে GEMINI_API_KEY সেট থাকলে AI টিউটর সরাসরি ফটো/PDF/ফাইল বিশ্লেষণ করে উত্তর দেবে।`;
    }
    if (language === 'hi') {
      return `[डेमो गाइड] आपने ${fileCount} फ़ाइल संलग्न की है। सर्वर पर GEMINI_API_KEY सेट होने पर AI ट्यूटर फोटो/PDF/फ़ाइल देखकर उत्तर देगा।`;
    }
    return `[Demo Guide Mode] Received ${fileCount} attached file(s). Live photo/file analysis requires GEMINI_API_KEY on the server.`;
  }

  const lower = prompt.toLowerCase();
  if (language === 'bn') {
    return `[ডেমো গাইড] আপনার প্রশ্ন: "${prompt.slice(0, 80)}". সার্ভারে GEMINI_API_KEY সেট করলে সরাসরি AI টিউটর উত্তর দেবে। আপাতত কোর্স ক্যাটালগ থেকে সংশ্লিষ্ট অধ্যায় এবং অনলাইন কম্পাইলার ব্যবহার করে অনুশীলন চালিয়ে যেতে পারেন।`;
  }
  if (language === 'hi') {
    return `[डेमो गाइड] आपका प्रश्न: "${prompt.slice(0, 80)}". सर्वर पर GEMINI_API_KEY सेट करने पर लाइव AI ट्यूटर उत्तर देगा। अभी आप कोर्स कैटलॉग के अध्याय और ऑनलाइन कंपाइलर से अभ्यास जारी रख सकते हैं।`;
  }
  if (lower.includes('esp32') || lower.includes('arduino')) {
    return `[Demo Guide Mode] Arduino Uno uses a 16 MHz 8-bit ATmega328P at 5V logic — ideal for first LED and sensor labs. ESP32 adds dual 240 MHz cores plus built-in Wi-Fi/BLE at 3.3V logic for IoT dashboards. Check both full specs inside the Hardware Encyclopedia.`;
  }
  if (lower.includes('python') || lower.includes('function')) {
    return `[Demo Guide Mode] A Python function groups reusable steps behind a name using def. Pass inputs as parameters and return a value so you can test and reuse logic cleanly. Try editing the starter snippet in PROPORIX Courses > Python Fundamentals.`;
  }
  if (lower.includes('ultrasonic')) {
    return `[Demo Guide Mode] Ultrasonic sensors emit a 40 kHz pulse and time the returning echo. Multiply echo duration (µs) by 0.0343 cm/µs and divide by 2 for one-way distance in centimeters.`;
  }
  return `[Demo Guide Mode] GEMINI_API_KEY is not configured on the server, so live Gemini tutoring is paused. Recommended next step: explore our matching track in Courses, test snippets in the Online Compiler, or inspect specs inside the Hardware Encyclopedia.`;
}

export function AiTutorWidget() {
  const {
    tutorOpen,
    tutorContext,
    tutorInitialPrompt,
    openTutor,
    closeTutor,
    clearTutorInitialPrompt,
    language,
    aiConfigured,
    t,
  } = useApp();

  const mediaText = MEDIA_LABELS[language];

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<PendingAttachment[]>([]);
  const [loading, setLoading] = useState(false);
  const [useSearch, setUseSearch] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [previewModalUrl, setPreviewModalUrl] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectUrlsRef = useRef<Set<string>>(new Set());

  const revokeUrl = (url?: string) => {
    if (url && objectUrlsRef.current.has(url)) {
      URL.revokeObjectURL(url);
      objectUrlsRef.current.delete(url);
    }
  };

  const revokeAllUrls = () => {
    objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrlsRef.current.clear();
  };

  useEffect(() => {
    return () => {
      revokeAllUrls();
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const addFiles = (incoming: FileList | File[]) => {
    const fileArray = Array.from(incoming);
    if (fileArray.length === 0) return;

    setErrorMsg('');
    const next: PendingAttachment[] = [];
    let remaining = MAX_FILES - attachments.length;

    if (remaining <= 0) {
      setErrorMsg(mediaText.maxFilesErr);
      return;
    }

    for (const file of fileArray) {
      if (remaining <= 0) {
        setErrorMsg(mediaText.maxFilesErr);
        break;
      }

      if (file.size === 0) {
        setErrorMsg(mediaText.emptyErr);
        continue;
      }

      if (file.size > MAX_FILE_BYTES) {
        setErrorMsg(mediaText.maxSizeErr);
        continue;
      }

      const ext = getFileExtension(file.name);
      const mime = (file.type || '').toLowerCase();
      const allowedByMime =
        mime.startsWith('image/') ||
        mime.startsWith('audio/') ||
        (mime.startsWith('text/') && !mime.includes('html') && !mime.includes('javascript')) ||
        mime === 'application/pdf' ||
        mime === 'application/json';

      if (!ALLOWED_EXTENSIONS.has(ext) && !allowedByMime) {
        setErrorMsg(mediaText.unsupportedErr);
        continue;
      }

      const kind = detectKind(file);
      let previewUrl: string | undefined;
      if (kind === 'image') {
        previewUrl = URL.createObjectURL(file);
        objectUrlsRef.current.add(previewUrl);
      }

      next.push({
        id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        name: file.name,
        size: file.size,
        kind,
        previewUrl,
      });
      remaining -= 1;
    }

    if (next.length > 0) {
      setAttachments((prev) => [...prev, ...next]);
    }
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addFiles(e.target.files);
    }
    e.target.value = '';
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.previewUrl) revokeUrl(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    if (e.currentTarget === e.target) {
      setIsDragging(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files);
    }
  };

  const sendMessage = async (textToSend: string, filesToSend: PendingAttachment[] = []) => {
    const trimmed = textToSend.trim();
    if ((!trimmed && filesToSend.length === 0) || loading) return;

    setErrorMsg('');

    const sentMetas: AttachmentMeta[] = filesToSend.map((item) => ({
      id: item.id,
      name: item.name,
      size: item.size,
      kind: item.kind,
      previewUrl: item.previewUrl,
    }));

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      attachments: sentMetas.length > 0 ? sentMetas : undefined,
    };

    const historyPayload = messages.slice(-6).map((m) => {
      const attachmentNote =
        m.attachments && m.attachments.length > 0
          ? `[Attached: ${m.attachments.map((a) => a.name).join(', ')}] `
          : '';
      return {
        role: m.role,
        text: `${attachmentNote}${m.text}`.trim().slice(0, 900),
      };
    });

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setAttachments([]);
    setLoading(true);

    const assistantId = `a-${Date.now()}`;
    let hasStreamedText = false;

    try {
      let res: Response;
      if (filesToSend.length > 0) {
        const formData = new FormData();
        formData.append('message', trimmed);
        formData.append('language', language);
        if (tutorContext) formData.append('context', tutorContext);
        formData.append('useSearch', String(useSearch));
        formData.append('stream', 'true');
        formData.append('history', JSON.stringify(historyPayload));
        for (const item of filesToSend) {
          formData.append('files', item.file, item.name);
        }
        res = await apiFetch('/api/tutor', {
          method: 'POST',
          body: formData,
        });
      } else {
        res = await apiFetch('/api/tutor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: trimmed,
            language,
            context: tutorContext || undefined,
            useSearch,
            stream: true,
            history: historyPayload,
          }),
        });
      }

      const contentType = res.headers.get('content-type') || '';

      if (!res.ok || contentType.includes('application/json')) {
        const data = (await res.json().catch(() => ({}))) as {
          reply?: string;
          sources?: CitationSource[];
          error?: string;
          code?: string;
        };
        if (!res.ok) {
          if (data.code === 'AI_UNAVAILABLE') {
            setMessages((prev) => [
              ...prev,
              {
                id: assistantId,
                role: 'assistant',
                text: buildDemoReply(trimmed, language, filesToSend.length),
                isDemo: true,
              },
            ]);
          } else {
            setErrorMsg(data.error || 'Could not reach PROPORIX AI Tutor.');
          }
        } else if (data.reply) {
          setMessages((prev) => [
            ...prev,
            {
              id: assistantId,
              role: 'assistant',
              text: data.reply || '',
              sources: Array.isArray(data.sources) ? data.sources : [],
            },
          ]);
        }
        return;
      }

      if (!res.body) {
        setErrorMsg('Streaming response unavailable. Please try again.');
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
          const line = rawEvent.split('\n').find((l) => l.startsWith('data:'));
          if (!line) continue;
          const jsonText = line.slice(5).trim();
          if (!jsonText) continue;

          let payload: {
            delta?: string;
            done?: boolean;
            sources?: CitationSource[];
            error?: string;
            code?: string;
          };
          try {
            payload = JSON.parse(jsonText);
          } catch {
            continue;
          }

          if (payload.error) {
            if (payload.code === 'AI_UNAVAILABLE') {
              setMessages((prev) => [
                ...prev.filter((m) => m.id !== assistantId),
                {
                  id: assistantId,
                  role: 'assistant',
                  text: buildDemoReply(trimmed, language, filesToSend.length),
                  isDemo: true,
                },
              ]);
            } else {
              setErrorMsg(payload.error);
            }
            return;
          }

          if (payload.delta) {
            const chunk = payload.delta;
            if (!hasStreamedText) {
              hasStreamedText = true;
              setMessages((prev) => [
                ...prev,
                { id: assistantId, role: 'assistant', text: chunk, sources: [] },
              ]);
            } else {
              setMessages((prev) =>
                prev.map((m) => (m.id === assistantId ? { ...m, text: m.text + chunk } : m)),
              );
            }
          }

          if (payload.done && Array.isArray(payload.sources) && payload.sources.length > 0) {
            const nextSources = payload.sources;
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantId ? { ...m, sources: nextSources } : m)),
            );
          }
        }
      }
    } catch {
      if (!hasStreamedText) {
        setErrorMsg('Network error reaching /api/tutor. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tutorOpen && tutorInitialPrompt) {
      const prompt = tutorInitialPrompt;
      clearTutorInitialPrompt();
      void sendMessage(prompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tutorOpen, tutorInitialPrompt]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input, attachments);
  };

  const resetChat = () => {
    revokeAllUrls();
    setMessages([]);
    setAttachments([]);
    setErrorMsg('');
    setPreviewModalUrl(null);
  };

  const lastUserHadFiles =
    messages.length > 0 &&
    messages[messages.length - 1].role === 'user' &&
    Boolean(messages[messages.length - 1].attachments?.length);

  return (
    <>
      {/* Hidden File Inputs */}
      <input
        ref={photoInputRef}
        type="file"
        accept={PHOTO_ACCEPT}
        multiple
        onChange={handleFileInputChange}
        className="hidden"
      />
      <input
        ref={fileInputRef}
        type="file"
        accept={FILE_ACCEPT}
        multiple
        onChange={handleFileInputChange}
        className="hidden"
      />

      {/* Floating Ask PROPORIX AI Button with Animated Robot */}
      {!tutorOpen && (
        <button
          type="button"
          onClick={() => openTutor()}
          className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2.5 pl-2.5 pr-5 py-2 rounded-full bg-[#1D4ED8] text-white text-sm font-semibold shadow-xl hover:bg-[#1E40AF] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
        >
          <span className="w-9 h-9 rounded-full bg-[#0B1528] flex items-center justify-center ring-2 ring-white/25 overflow-visible">
            <LooperRobot size="sm" mood="greeting" />
          </span>
          <span>{t.tutor.fabLabel}</span>
        </button>
      )}

      {/* Slide-up Chat Panel */}
      {tutorOpen && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[410px] h-[560px] max-h-[84vh] z-50 bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-scale-in"
          role="dialog"
          aria-label={t.tutor.title}
        >
          {/* Drag Overlay */}
          {isDragging && (
            <div className="absolute inset-0 z-20 bg-[#0B1528]/85 flex flex-col items-center justify-center gap-2 text-white pointer-events-none">
              <Upload className="w-8 h-8 text-blue-300" />
              <p className="text-sm font-semibold">{mediaText.dropHint}</p>
            </div>
          )}

          {/* Header */}
          <div className="bg-[#0B1528] text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                <LooperRobot size="sm" mood={loading ? 'thinking' : 'idle'} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold leading-tight truncate">{t.tutor.title}</p>
                <p className="text-[11px] text-blue-200 truncate">
                  {loading
                    ? lastUserHadFiles
                      ? mediaText.analyzing
                      : 'Processing your question...'
                    : t.tutor.subtitle}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={resetChat}
                title={t.tutor.newChat}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={closeTutor}
                aria-label="Close AI Tutor"
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {!aiConfigured && (
            <div className="px-4 py-2 bg-blue-50 border-b border-blue-200 text-[11px] text-[#0B1528] font-medium">
              {t.tutor.demoNotice}
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
            {messages.length === 0 && (
              <div className="space-y-3 animate-fade-up">
                <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3">
                  <LooperRobot size="lg" mood="greeting" />
                  <div>
                    <p className="text-xs font-bold text-[#0B1528]">Hi! I&apos;m PROPORIX Bot</p>
                    <p className="text-[11.5px] text-slate-600 leading-relaxed mt-0.5">
                      Ask anything about programming, AI, hardware, or upload a photo, PDF, audio, or code file to get instant answers.
                    </p>
                  </div>
                </div>
                <div className="space-y-2">
                  {SUGGESTIONS[language].map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendMessage(q)}
                      className="w-full text-left text-xs font-medium text-[#0B1528] bg-white border border-slate-200 hover:border-[#1D4ED8] rounded-lg px-3 py-2.5 transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
                <p className="text-[10.5px] text-slate-500 px-1">{mediaText.uploadHint}</p>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#1D4ED8] text-white'
                      : 'bg-white border border-slate-200 text-slate-800'
                  }`}
                >
                  {msg.attachments && msg.attachments.length > 0 && (
                    <div className={`space-y-1.5 ${msg.text ? 'mb-2' : ''}`}>
                      {msg.attachments.map((att) =>
                        att.kind === 'image' && att.previewUrl ? (
                          <button
                            key={att.id}
                            type="button"
                            onClick={() => setPreviewModalUrl(att.previewUrl || null)}
                            className="block w-full overflow-hidden rounded-lg border border-white/20 cursor-pointer hover:opacity-95 transition-opacity"
                          >
                            <img
                              src={att.previewUrl}
                              alt={att.name}
                              className="max-h-40 w-full object-cover"
                            />
                          </button>
                        ) : (
                          <div
                            key={att.id}
                            className="flex items-center gap-2 rounded-lg bg-white/15 px-2.5 py-1.5 text-[11px]"
                          >
                            {att.kind === 'audio' ? (
                              <Music className="w-3.5 h-3.5 shrink-0" />
                            ) : (
                              <FileText className="w-3.5 h-3.5 shrink-0" />
                            )}
                            <span className="truncate font-medium">{att.name}</span>
                            <span className="text-[10px] opacity-80 shrink-0">
                              {formatFileSize(att.size)}
                            </span>
                          </div>
                        ),
                      )}
                    </div>
                  )}

                  {msg.text ? (
                    msg.text
                  ) : msg.attachments?.length ? (
                    <span className="text-[11px] opacity-85 italic">{mediaText.attachedFallback}</span>
                  ) : null}

                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-slate-200 flex flex-wrap gap-1.5">
                      {msg.sources.slice(0, 4).map((src) => {
                        let label = src.title || src.url;
                        try {
                          if (!src.title) label = new URL(src.url).hostname.replace(/^www\./, '');
                        } catch {
                          // fallback
                        }
                        return (
                          <a
                            key={src.url}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#1D4ED8] hover:underline"
                          >
                            <Globe className="w-2.5 h-2.5" />
                            {label}
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && messages[messages.length - 1]?.role !== 'assistant' && (
              <div className="flex items-center gap-2.5 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 w-fit animate-fade-up">
                <LooperRobot size="sm" mood="thinking" />
                <span className="text-xs text-slate-600 font-semibold">
                  {lastUserHadFiles ? mediaText.analyzing : 'Thinking...'}
                </span>
              </div>
            )}

            {errorMsg && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                {errorMsg}
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Composer */}
          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-slate-200 bg-white space-y-2 shrink-0"
          >
            {/* Pending Attachment Previews */}
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 pb-1">
                {attachments.map((att) => (
                  <div
                    key={att.id}
                    className="relative group flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 max-w-[190px]"
                  >
                    {att.kind === 'image' && att.previewUrl ? (
                      <img
                        src={att.previewUrl}
                        alt={att.name}
                        className="w-8 h-8 rounded object-cover shrink-0 border border-slate-200"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded bg-blue-50 text-[#1D4ED8] flex items-center justify-center shrink-0">
                        {att.kind === 'audio' ? (
                          <Music className="w-4 h-4" />
                        ) : (
                          <FileText className="w-4 h-4" />
                        )}
                      </div>
                    )}
                    <div className="min-w-0 flex-1 pr-3">
                      <p className="text-[11px] font-semibold text-[#0B1528] truncate">{att.name}</p>
                      <p className="text-[10px] text-slate-500">{formatFileSize(att.size)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeAttachment(att.id)}
                      aria-label={`Remove ${att.name}`}
                      className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#0B1528] text-white flex items-center justify-center hover:bg-red-600 transition-colors cursor-pointer"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Toolbar */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  disabled={loading || attachments.length >= MAX_FILES}
                  title={mediaText.photo}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-[#1D4ED8] disabled:opacity-45 transition-colors cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>{mediaText.photo}</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={loading || attachments.length >= MAX_FILES}
                  title={mediaText.file}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-[#1D4ED8] disabled:opacity-45 transition-colors cursor-pointer"
                >
                  <Paperclip className="w-3.5 h-3.5" />
                  <span>{mediaText.file}</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => setUseSearch((prev) => !prev)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                  useSearch
                    ? 'bg-[#0B1528] text-white'
                    : 'bg-slate-100 text-slate-600 hover:text-[#0B1528]'
                }`}
              >
                <Globe className="w-3 h-3" />
                <span>{useSearch ? 'Web: On' : 'Web: Off'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={attachments.length > 0 ? mediaText.askWithMedia : t.tutor.placeholder}
                className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              />
              <button
                type="submit"
                disabled={loading || (!input.trim() && attachments.length === 0)}
                aria-label={t.tutor.send}
                className="p-2.5 rounded-lg bg-[#1D4ED8] text-white hover:bg-[#1E40AF] disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* In-app Image Preview Lightbox */}
      {previewModalUrl && (
        <div
          onClick={() => setPreviewModalUrl(null)}
          className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setPreviewModalUrl(null)}
            aria-label="Close image preview"
            className="absolute top-4 right-4 p-2 rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={previewModalUrl}
            alt="Uploaded preview"
            className="max-w-full max-h-[88vh] rounded-xl shadow-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
