import { KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Info,
  MessageSquare,
  Play,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COMPILER_STARTERS } from '../data/platformData';
import { CompilerLanguage } from '../types';
import { SectionMediaGallery } from '../components/SectionMediaGallery';
import { apiFetch } from '../lib/api';

const LANG_KEYS: CompilerLanguage[] = [
  'python',
  'cpp',
  'c',
  'javascript',
  'typescript',
  'java',
  'sql',
  'html',
];

const PYODIDE_CDN = 'https://cdn.jsdelivr.net/pyodide/v0.27.3/full/';

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  setStdout: (opts: { batched: (line: string) => void }) => void;
  setStderr: (opts: { batched: (line: string) => void }) => void;
  setStdin: (opts: { stdin: () => string | null }) => void;
}

declare global {
  interface Window {
    loadPyodide?: (opts: { indexURL: string }) => Promise<PyodideInstance>;
  }
}

let pyodidePromise: Promise<PyodideInstance> | null = null;
let pyodideReadyInstance: PyodideInstance | null = null;

function loadPyodideOnce(): Promise<PyodideInstance> {
  if (pyodideReadyInstance) return Promise.resolve(pyodideReadyInstance);
  if (pyodidePromise) return pyodidePromise;
  pyodidePromise = new Promise<PyodideInstance>((resolve, reject) => {
    const start = () => {
      if (!window.loadPyodide) {
        pyodidePromise = null;
        reject(new Error('Pyodide loader not available.'));
        return;
      }
      window
        .loadPyodide({ indexURL: PYODIDE_CDN })
        .then((inst) => {
          pyodideReadyInstance = inst;
          resolve(inst);
        })
        .catch((err) => {
          pyodidePromise = null;
          reject(err);
        });
    };

    if (window.loadPyodide) {
      start();
      return;
    }

    const script = document.createElement('script');
    script.src = `${PYODIDE_CDN}pyodide.js`;
    script.async = true;
    script.onload = start;
    script.onerror = () => {
      pyodidePromise = null;
      reject(new Error('Failed to load Pyodide runtime from CDN.'));
    };
    document.head.appendChild(script);
  });
  return pyodidePromise;
}

interface ClientCompileCacheEntry {
  output: string;
  errorMsg: string;
  execMeta: { status?: string; provider?: string; time?: string | null; memory?: number | null };
}

const clientCompileCache = new Map<string, ClientCompileCacheEntry>();

function stripSimpleTypeScript(source: string): string {
  return source
    .replace(/interface\s+\w+\s*\{[\s\S]*?\}/g, '')
    .replace(/type\s+\w+\s*=\s*[^;]+;/g, '')
    .replace(/:\s*(?:string|number|boolean|any|unknown|void|never|\w+(?:\[\])?)(?=\s*[,)=;])/g, '');
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function highlightCode(code: string): string {
  const escaped = escapeHtml(code);
  return escaped.replace(
    /(".*?"|'.*?'|`[\s\S]*?`|\b(?:def|return|if|else|for|while|const|let|var|function|interface|class|public|static|void|int|double|include|using|import|from|SELECT|FROM|WHERE|GROUP BY|ORDER BY|COUNT|AS|DESC|ASC|LIMIT|print|console\.log)\b)/g,
    (match) => {
      if (match.startsWith('"') || match.startsWith("'") || match.startsWith('`')) {
        return `<span class="text-emerald-300">${match}</span>`;
      }
      return `<span class="text-blue-300 font-medium">${match}</span>`;
    },
  );
}

type SqlRow = {
  id: string;
  title: string;
  track: string;
  difficulty: string;
  hours: number;
} & Record<string, string | number>;

export function CompilerPage() {
  const { courses, openTutor, t } = useApp();
  const [lang, setLang] = useState<CompilerLanguage>('python');
  const [code, setCode] = useState(COMPILER_STARTERS.python.code);
  const [stdin, setStdin] = useState(COMPILER_STARTERS.python.sampleInput);
  const [output, setOutput] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [statusNote, setStatusNote] = useState<string>('');
  const [sqlRows, setSqlRows] = useState<Record<string, string | number>[] | null>(null);
  const [htmlPreview, setHtmlPreview] = useState<string>(COMPILER_STARTERS.html.code);
  const [execMeta, setExecMeta] = useState<{
    status?: string;
    provider?: string;
    time?: string | null;
    memory?: number | null;
  } | null>(null);
  const [running, setRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [pyodideReady, setPyodideReady] = useState(Boolean(pyodideReadyInstance));
  const [copied, setCopied] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const jsStartRef = useRef<number>(0);

  // Silently preload Pyodide in the background so Python runs instantly in-browser once warm
  useEffect(() => {
    if (pyodideReadyInstance) {
      setPyodideReady(true);
      return;
    }
    const timer = window.setTimeout(() => {
      void loadPyodideOnce()
        .then(() => setPyodideReady(true))
        .catch(() => {
          // Will keep using fast server runner if CDN is unreachable
        });
    }, 400);
    return () => window.clearTimeout(timer);
  }, []);

  // Show live elapsed time while a remote compile is running
  useEffect(() => {
    if (!running) {
      setElapsedSec(0);
      return;
    }
    const start = Date.now();
    const id = window.setInterval(() => {
      setElapsedSec(Number(((Date.now() - start) / 1000).toFixed(1)));
    }, 100);
    return () => window.clearInterval(id);
  }, [running]);

  // Abort pending request on unmount
  useEffect(() => () => abortRef.current?.abort(), []);

  const sampleSqlTable: SqlRow[] = useMemo(
    () =>
      courses.map((c) => ({
        id: c.id,
        title: c.title,
        track: c.track,
        difficulty: c.difficulty,
        hours: parseInt(c.duration, 10) || 5,
      })),
    [courses],
  );

  const handleLanguageChange = (next: CompilerLanguage) => {
    abortRef.current?.abort();
    setRunning(false);
    setLang(next);
    setCode(COMPILER_STARTERS[next].code);
    setStdin(COMPILER_STARTERS[next].sampleInput);
    setOutput('');
    setErrorMsg('');
    setStatusNote('');
    setSqlRows(null);
    setExecMeta(null);
    if (next === 'html') setHtmlPreview(COMPILER_STARTERS.html.code);
  };

  // Capture sandboxed JS/TS logs from iframe postMessage
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!event.data || event.data.source !== 'looper-sandbox') return;
      if (event.data.type === 'log') {
        setOutput((prev) => (prev ? `${prev}\n${event.data.text}` : event.data.text));
      } else if (event.data.type === 'error') {
        setErrorMsg((prev) => (prev ? `${prev}\n${event.data.text}` : event.data.text));
      } else if (event.data.type === 'done') {
        const elapsed = ((performance.now() - jsStartRef.current) / 1000).toFixed(2);
        setExecMeta({
          status: event.data.hasError ? 'Runtime Error' : 'Completed',
          provider: 'Browser Sandbox',
          time: elapsed,
        });
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const runSqlInBrowser = (queryText: string) => {
    const clean = queryText.replace(/--.*$/gm, '').trim().replace(/;$/, '');
    if (!/^select\s+/i.test(clean)) {
      setErrorMsg('Only read-only SELECT queries are supported in the browser SQL sandbox.');
      return;
    }

    let rows: Record<string, string | number>[] = [...sampleSqlTable];

    const whereMatch = clean.match(/where\s+([a-z_]+)\s*=\s*'([^']+)'/i);
    if (whereMatch) {
      const col = whereMatch[1].toLowerCase();
      const val = whereMatch[2].toLowerCase();
      rows = rows.filter((r) => String(r[col] ?? '').toLowerCase() === val);
    }

    const groupMatch = clean.match(/group\s+by\s+([a-z_]+)/i);
    if (groupMatch) {
      const col = groupMatch[1].toLowerCase();
      const counts = new Map<string, number>();
      rows.forEach((r) => {
        const key = String(r[col] ?? 'Unknown');
        counts.set(key, (counts.get(key) ?? 0) + 1);
      });
      const aliasMatch = clean.match(/count\(\*\)\s+as\s+([a-z_]+)/i);
      const countCol = aliasMatch ? aliasMatch[1] : 'count';
      rows = Array.from(counts.entries()).map(([k, v]) => ({ [col]: k, [countCol]: v }));
    }

    const orderMatch = clean.match(/order\s+by\s+([a-z_]+)(?:\s+(asc|desc))?/i);
    if (orderMatch) {
      const col = orderMatch[1];
      const dir = (orderMatch[2] || 'asc').toLowerCase() === 'desc' ? -1 : 1;
      rows.sort((a, b) => {
        const av = a[col];
        const bv = b[col];
        if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
        return String(av ?? '').localeCompare(String(bv ?? '')) * dir;
      });
    }

    const limitMatch = clean.match(/limit\s+(\d+)/i);
    if (limitMatch) {
      rows = rows.slice(0, Number(limitMatch[1]));
    }

    setSqlRows(rows);
    setExecMeta({ status: 'Completed', provider: 'Browser SQL' });
    setOutput(`Executed in-browser SQL against PROPORIX courses sample table (${rows.length} rows returned).`);
  };

  const runServerCompile = async (cacheKey: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const res = await apiFetch('/api/compile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language: lang, code, stdin }),
      signal: controller.signal,
    });
    const data = (await res.json().catch(() => ({}))) as {
      provider?: string;
      stdout?: string;
      stderr?: string;
      status?: string;
      time?: string | null;
      memory?: number | null;
      exitCode?: number;
      cached?: boolean;
      error?: string;
    };

    if (!res.ok) {
      setErrorMsg(data.error || 'Execution failed. Please try again.');
      return;
    }

    const meta = {
      status: data.status,
      provider: data.cached ? `${data.provider || 'Free Runner'} (cached)` : data.provider || 'Free Runner',
      time: data.time,
      memory: data.memory,
    };
    const outText = data.stdout ? data.stdout : !data.stderr ? '(Program completed with no stdout output)' : '';
    const errText = data.stderr || '';

    setExecMeta(meta);
    if (outText) setOutput(outText);
    if (errText) setErrorMsg(errText);

    if (clientCompileCache.size >= 50) {
      const firstKey = clientCompileCache.keys().next().value;
      if (firstKey) clientCompileCache.delete(firstKey);
    }
    clientCompileCache.set(cacheKey, {
      output: outText,
      errorMsg: errText,
      execMeta: {
        status: data.status,
        provider: data.provider || 'Free Runner',
        time: '0.01',
        memory: data.memory,
      },
    });
  };

  const runPythonFast = async (cacheKey: string) => {
    // Run instantly in browser once Pyodide finishes preloading; otherwise don't block 10-15s waiting for WASM
    if (!pyodideReadyInstance) {
      setStatusNote('Running on fast server Python while browser runtime warms up...');
      await runServerCompile(cacheKey);
      setStatusNote('');
      return;
    }

    const startMs = Date.now();
    try {
      const py = pyodideReadyInstance;
      const stdoutLines: string[] = [];
      const stderrLines: string[] = [];
      const stdinQueue = stdin.length > 0 ? stdin.split(/\r?\n/) : [];
      let stdinIdx = 0;

      py.setStdout({ batched: (line) => stdoutLines.push(line) });
      py.setStderr({ batched: (line) => stderrLines.push(line) });
      py.setStdin({
        stdin: () => {
          if (stdinIdx >= stdinQueue.length) return '';
          const next = stdinQueue[stdinIdx];
          stdinIdx += 1;
          return `${next}\n`;
        },
      });

      await py.runPythonAsync(code);
      const elapsed = ((Date.now() - startMs) / 1000).toFixed(2);
      setExecMeta({ status: 'Completed', provider: 'Pyodide (Instant)', time: elapsed });
      setOutput(stdoutLines.length > 0 ? stdoutLines.join('\n') : '(Program completed with no stdout output)');
      if (stderrLines.length > 0) setErrorMsg(stderrLines.join('\n'));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setExecMeta({ status: 'Runtime Error', provider: 'Pyodide (Instant)' });
      setErrorMsg(msg);
    }
  };

  const handleRun = async () => {
    abortRef.current?.abort();
    setOutput('');
    setErrorMsg('');
    setStatusNote('');
    setSqlRows(null);
    setExecMeta(null);

    if (lang === 'html') {
      setHtmlPreview(code);
      setExecMeta({ status: 'Updated', provider: 'Live Preview', time: '0.01' });
      setOutput('Live HTML/CSS preview updated.');
      return;
    }

    if (lang === 'sql') {
      runSqlInBrowser(code);
      return;
    }

    if (lang === 'javascript' || lang === 'typescript') {
      const runnable = lang === 'typescript' ? stripSimpleTypeScript(code) : code;
      jsStartRef.current = performance.now();
      setExecMeta({ status: 'Running', provider: 'Browser Sandbox' });
      const srcDoc = `<!doctype html><html><body><script>
        let hasError = false;
        const send = (type, args) => {
          const text = args.map(a => {
            if (typeof a === 'object') { try { return JSON.stringify(a); } catch { return String(a); } }
            return String(a);
          }).join(' ');
          parent.postMessage({ source: 'looper-sandbox', type, text }, '*');
        };
        console.log = (...args) => send('log', args);
        console.warn = (...args) => send('log', args);
        console.error = (...args) => { hasError = true; send('error', args); };
        try {
          ${runnable}
        } catch (err) {
          hasError = true;
          send('error', [err && err.message ? err.message : String(err)]);
        } finally {
          parent.postMessage({ source: 'looper-sandbox', type: 'done', hasError }, '*');
        }
      <\/script></body></html>`;
      if (iframeRef.current) {
        iframeRef.current.srcdoc = srcDoc;
      }
      return;
    }

    const cacheKey = `${lang}\0${code}\0${stdin}`;
    if (lang !== 'python' || !pyodideReadyInstance) {
      const cached = clientCompileCache.get(cacheKey);
      if (cached) {
        setExecMeta({
          ...cached.execMeta,
          provider: `${cached.execMeta.provider || 'Runner'} (cached)`,
        });
        if (cached.output) setOutput(cached.output);
        if (cached.errorMsg) setErrorMsg(cached.errorMsg);
        return;
      }
    }

    setRunning(true);
    try {
      if (lang === 'python') {
        await runPythonFast(cacheKey);
      } else {
        await runServerCompile(cacheKey);
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setErrorMsg('Unable to reach /api/compile.');
    } finally {
      setRunning(false);
    }
  };

  const handleCopy = () => {
    void navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      void handleRun();
    }
  };

  const lines = code.split('\n');
  const starterMeta = COMPILER_STARTERS[lang];
  const runtimeLabel =
    lang === 'python'
      ? pyodideReady
        ? 'Instant in browser (Pyodide Ready)'
        : 'Fast Server Python (warming browser...)'
      : starterMeta.mode === 'browser'
        ? 'Instant in browser'
        : 'Free Live Runner (Cached + -O0)';

  return (
    <div className="bg-slate-50 min-h-[82vh] py-10">
      {/* Hidden sandbox runner for JS/TS */}
      <iframe
        ref={iframeRef}
        title="PROPORIX sandboxed script runner"
        sandbox="allow-scripts"
        className="hidden"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0B1528] tracking-tight">
              {t.compiler.pageTitle}
            </h1>
            <p className="text-[15px] text-slate-600 mt-1.5">
              {t.compiler.pageSubtitle}
            </p>
          </div>
          <p className="text-xs font-medium text-[#059669]">
            All 8 languages run free — no API key needed · {t.compiler.shortcutHint}
          </p>
        </div>

        {/* Language Selector & Controls */}
        <div className="bg-white border border-slate-200 rounded-xl p-3 mb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Compiler languages">
            {LANG_KEYS.map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={lang === k}
                onClick={() => handleLanguageChange(k)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
                  lang === k
                    ? 'bg-[#0B1528] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {COMPILER_STARTERS[k].label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void handleRun()}
              disabled={running}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#059669] text-white text-xs font-semibold hover:bg-[#047857] transition-colors cursor-pointer disabled:opacity-60 btn-shine"
            >
              <Play className="w-3.5 h-3.5" fill="currentColor" />
              {running ? `Running ${elapsedSec.toFixed(1)}s...` : t.compiler.runCode}
            </button>
            <button
              type="button"
              onClick={() => handleLanguageChange(lang)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t.compiler.reset}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? t.compiler.copied : t.compiler.copyCode}
            </button>
            <button
              type="button"
              onClick={() =>
                openTutor({
                  context: `Online Compiler (${starterMeta.label})`,
                  prompt: `Explain step by step what this ${starterMeta.label} code does and trace its expected output:\n\n${code}`,
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-50 text-[#1D4ED8] text-xs font-semibold hover:bg-blue-100 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              {t.compiler.askTutor}
            </button>
          </div>
        </div>

        {/* Workspace Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Code Editor Panel */}
          <div className="lg:col-span-7 bg-[#0B1528] border border-slate-800 rounded-xl overflow-hidden flex flex-col min-h-[420px]">
            <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between text-xs text-slate-300">
              <span className="font-semibold">{starterMeta.label} Editor</span>
              <span className="text-emerald-300 font-medium">{runtimeLabel}</span>
            </div>

            <div className="relative flex flex-1 overflow-auto font-mono text-[13px] leading-6">
              {/* Line Numbers */}
              <div
                className="select-none py-4 px-3 text-right text-slate-500 border-r border-white/10 bg-[#071022] shrink-0 tabular-nums"
                aria-hidden="true"
              >
                {lines.map((_, idx) => (
                  <div key={idx}>{idx + 1}</div>
                ))}
              </div>

              {/* Syntax highlight layer + transparent editable textarea */}
              <div className="relative flex-1 min-w-[260px]">
                <pre
                  aria-hidden="true"
                  className="p-4 text-slate-100 whitespace-pre pointer-events-none m-0 min-h-full"
                  dangerouslySetInnerHTML={{ __html: `${highlightCode(code)}\n` }}
                />
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  onKeyDown={handleKeyDown}
                  spellCheck={false}
                  aria-label={`${starterMeta.label} code editor`}
                  className="absolute inset-0 w-full h-full p-4 bg-transparent text-transparent caret-white resize-none focus:outline-none whitespace-pre overflow-hidden"
                />
              </div>
            </div>
          </div>

          {/* Right Panel: Input + Output / Preview */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {lang !== 'html' && (
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <label className="block text-xs font-bold text-[#0B1528] mb-2">
                  {t.compiler.programInput}
                </label>
                <textarea
                  value={stdin}
                  onChange={(e) => setStdin(e.target.value)}
                  rows={2}
                  placeholder="Optional standard input lines..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
              </div>
            )}

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col flex-1 min-h-[280px]">
              <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#0B1528]">
                  {lang === 'html' ? t.compiler.livePreview : t.compiler.consoleOutput}
                </span>
                {execMeta?.status && (
                  <span className="text-slate-500 font-medium tabular-nums">
                    {execMeta.provider ? `${execMeta.provider} · ` : ''}
                    {execMeta.status}
                    {execMeta.time ? ` · ${execMeta.time}s` : ''}
                    {execMeta.memory ? ` · ${execMeta.memory} KB` : ''}
                  </span>
                )}
              </div>

              {lang === 'html' ? (
                <iframe
                  title="HTML CSS Live Preview"
                  sandbox="allow-scripts"
                  srcDoc={htmlPreview}
                  className="w-full flex-1 min-h-[340px] bg-white border-0"
                />
              ) : (
                <div className="p-4 flex-1 font-mono text-xs space-y-3 overflow-auto">
                  {statusNote && (
                    <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-[#0B1528] font-sans text-xs flex items-start gap-2">
                      <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#1D4ED8]" />
                      <p>{statusNote}</p>
                    </div>
                  )}

                  {errorMsg && (
                    <pre className="whitespace-pre-wrap text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                      {errorMsg}
                    </pre>
                  )}

                  {output && (
                    <pre className="whitespace-pre-wrap text-slate-800">{output}</pre>
                  )}

                  {sqlRows && (
                    <div className="overflow-x-auto border border-slate-200 rounded-lg font-sans">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                          <tr>
                            {sqlRows[0] &&
                              Object.keys(sqlRows[0]).map((col) => (
                                <th key={col} className="px-3 py-2 font-semibold">
                                  {col}
                                </th>
                              ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {sqlRows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {Object.values(row).map((val, cIdx) => (
                                <td key={cIdx} className="px-3 py-2 text-slate-800 tabular-nums">
                                  {String(val)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {!output && !errorMsg && !statusNote && !sqlRows && (
                    <p className="text-slate-400 font-sans text-xs">
                      Click Run Code or press Ctrl+Enter to execute {starterMeta.label} live.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <SectionMediaGallery
          section="compiler"
          heading="Compiler Guides & Practice Files"
          subtitle="Cheat sheets, syntax PDFs, walkthrough videos, and starter documents."
          className="mt-10"
        />
      </div>
    </div>
  );
}
