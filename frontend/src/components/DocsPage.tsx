import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Cpu,
  ExternalLink,
  FileJson,
  Menu,
  Play,
  Search,
  ShieldCheck,
  Terminal,
  X,
} from 'lucide-react';
import { AI_API_CATEGORIES, AiDocEndpoint } from '../data/ai-api-docs';

interface DocsPageProps {
  onNavigateHome: () => void;
  onLaunchApp: () => void;
}

export const DocsPage: React.FC<DocsPageProps> = ({ onNavigateHome, onLaunchApp }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>('chat-completion');
  const [activeLang, setActiveLang] = useState<'curl' | 'ts' | 'python'>('curl');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [liveResult, setLiveResult] = useState<string | null>(null);
  const [liveLoading, setLiveLoading] = useState(false);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return AI_API_CATEGORIES;
    return AI_API_CATEGORIES.map((cat) => ({
      ...cat,
      endpoints: cat.endpoints.filter(
        (ep) =>
          ep.title.toLowerCase().includes(q) ||
          ep.path.toLowerCase().includes(q) ||
          ep.description.toLowerCase().includes(q) ||
          ep.method.toLowerCase().includes(q)
      ),
    })).filter((cat) => cat.endpoints.length > 0);
  }, [searchQuery]);

  const activeEndpoint: AiDocEndpoint | undefined = useMemo(() => {
    for (const cat of AI_API_CATEGORIES) {
      const found = cat.endpoints.find((ep) => ep.id === selectedId);
      if (found) return found;
    }
    return AI_API_CATEGORIES[0]?.endpoints[0];
  }, [selectedId]);

  const handleCopy = (value: string, key: string) => {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const handleTestGet = async (path: string) => {
    setLiveLoading(true);
    setLiveResult(`Requesting GET ${path} ...`);
    try {
      const res = await fetch(path);
      const text = await res.text();
      try {
        setLiveResult(`HTTP ${res.status}\n${JSON.stringify(JSON.parse(text), null, 2)}`);
      } catch {
        setLiveResult(`HTTP ${res.status}\n${text}`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Network error';
      setLiveResult(`Request failed: ${msg}`);
    } finally {
      setLiveLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-void text-bone-white font-sans selection:bg-electric-iris selection:text-bone-white">
      {/* Top Sticky Bar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-void/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="rounded-lg border border-white/[0.12] bg-white/[0.03] p-1.5 text-bone-white lg:hidden cursor-pointer"
              aria-label="Toggle documentation navigation"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={onNavigateHome}
              className="flex items-center gap-2.5 text-left cursor-pointer group"
            >
              <img
                src="/logo.png"
                alt="Zorvik AI"
                className="h-7 w-7 rounded-lg border border-white/[0.12] bg-[#0c0c16] object-contain p-0.5"
              />
              <span className="font-mono text-sm font-bold tracking-tight text-bone-white">
                ZORVIK <span className="text-saffron-spark font-light">AI</span>
              </span>
            </button>
            <span className="text-ash-gray/50 font-mono">/</span>
            <span className="font-mono text-xs tracking-wider text-ash-gray uppercase">
              Developer Docs
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="/openapi.json"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-silver-mist hover:border-electric-iris/50 hover:text-bone-white transition-colors"
            >
              <FileJson className="h-3.5 w-3.5 text-saffron-spark" />
              <span>openapi.json</span>
            </a>
            <a
              href="/llm.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-silver-mist hover:border-electric-iris/50 hover:text-bone-white transition-colors"
            >
              <Terminal className="h-3.5 w-3.5 text-electric-iris" />
              <span>llm.txt</span>
            </a>
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-silver-mist hover:text-bone-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Home</span>
            </button>
            <button
              type="button"
              onClick={onLaunchApp}
              className="rounded-full bg-electric-iris px-4 py-1.5 text-xs font-semibold text-white hover:opacity-90 transition-opacity cursor-pointer"
            >
              Launch App
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8">
        {/* Architecture Highlights */}
        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
            <div className="mb-2 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-saffron-spark">
              <Cpu className="h-4 w-4" />
              <span>Zero-Cost Multi-Model Routing</span>
            </div>
            <p className="text-xs leading-relaxed text-silver-mist">
              Routes queries across Gemini, Groq, Cerebras, Mistral, and OpenRouter with circuit-breaker failover and intent modes (<code className="text-bone-white">auto</code>, <code className="text-bone-white">genz</code>, <code className="text-bone-white">deep</code>, <code className="text-bone-white">code</code>, <code className="text-bone-white">creative</code>).
            </p>
          </div>
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
            <div className="mb-2 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-electric-iris">
              <ShieldCheck className="h-4 w-4" />
              <span>Tenant Quotas & Security Shield</span>
            </div>
            <p className="text-xs leading-relaxed text-silver-mist">
              Authenticate with <code className="text-bone-white">x-tenant-id</code>. Security Shield sanitizes payloads, blocks prompt injection sequences, and enforces Redis sliding-window rate limits.
            </p>
          </div>
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
            <div className="mb-2 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-emerald-400">
              <ExternalLink className="h-4 w-4" />
              <span>Ecosystem Portal</span>
            </div>
            <p className="text-xs leading-relaxed text-silver-mist">
              Also accessible alongside AuthKit and ZPayment docs on{' '}
              <a
                href="https://www.zorviktech.com/zorvik-ai/docs"
                target="_blank"
                rel="noopener noreferrer"
                className="text-saffron-spark underline underline-offset-2"
              >
                zorviktech.com/zorvik-ai/docs
              </a>
              .
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Sidebar */}
          <aside
            className={`rounded-2xl border border-white/[0.1] bg-[#0c0c12]/95 p-4 backdrop-blur-xl lg:col-span-3 ${
              mobileNavOpen
                ? 'fixed inset-x-4 top-20 z-50 block max-h-[80vh] overflow-y-auto'
                : 'sticky top-24 hidden lg:block'
            }`}
          >
            <div className="relative mb-4">
              <Search className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-ash-gray" />
              <input
                type="search"
                placeholder="Search Zorvik AI endpoints..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-white/[0.12] bg-white/[0.03] py-2 pr-3 pl-9 text-xs text-bone-white placeholder-ash-gray/60 focus:border-electric-iris focus:outline-none"
              />
            </div>

            <div className="max-h-[calc(100vh-230px)] space-y-6 overflow-y-auto pr-1">
              {filteredCategories.map((cat) => (
                <div key={cat.id} className="space-y-1.5">
                  <div className="px-2 font-mono text-[11px] uppercase tracking-widest text-ash-gray">
                    {cat.title}
                  </div>
                  <div className="space-y-1">
                    {cat.endpoints.map((ep) => {
                      const isSelected = selectedId === ep.id;
                      return (
                        <button
                          key={ep.id}
                          type="button"
                          onClick={() => {
                            setSelectedId(ep.id);
                            setLiveResult(null);
                            setMobileNavOpen(false);
                          }}
                          className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-all cursor-pointer ${
                            isSelected
                              ? 'border border-electric-iris/40 bg-electric-iris/15 font-medium text-bone-white'
                              : 'text-silver-mist hover:bg-white/[0.04] hover:text-bone-white'
                          }`}
                        >
                          <span className="truncate pr-2">{ep.title}</span>
                          <span
                            className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                              ep.method === 'GET'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : ep.method === 'DELETE'
                                  ? 'bg-rose-500/20 text-rose-300'
                                  : 'bg-saffron-spark/20 text-saffron-spark'
                            }`}
                          >
                            {ep.method}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </aside>

          {/* Main Endpoint Documentation Panel */}
          <main className="lg:col-span-9">
            {activeEndpoint ? (
              <div className="space-y-8 rounded-2xl border border-white/[0.1] bg-[#0c0c12]/95 p-6 sm:p-8">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`rounded-md px-2.5 py-1 font-mono text-xs font-bold uppercase ${
                        activeEndpoint.method === 'GET'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : activeEndpoint.method === 'DELETE'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : 'bg-electric-iris text-white'
                      }`}
                    >
                      {activeEndpoint.method}
                    </span>
                    <code className="rounded-md border border-white/[0.12] bg-white/[0.03] px-3 py-1 font-mono text-sm font-semibold text-bone-white">
                      {activeEndpoint.path}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopy(activeEndpoint.path, 'path')}
                      className="rounded-md p-1.5 text-ash-gray hover:bg-white/[0.05] hover:text-bone-white cursor-pointer"
                      title="Copy endpoint path"
                    >
                      {copiedKey === 'path' ? (
                        <Check className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                    <span className="ml-auto rounded-md border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] uppercase text-silver-mist">
                      Auth: {activeEndpoint.authType}
                    </span>
                  </div>

                  <h1 className="text-2xl font-medium tracking-tight text-bone-white sm:text-3xl">
                    {activeEndpoint.title}
                  </h1>
                  <p className="text-sm leading-relaxed text-silver-mist">{activeEndpoint.description}</p>

                  {activeEndpoint.method === 'GET' && activeEndpoint.authType === 'Public' && (
                    <div className="pt-2 space-y-3">
                      <button
                        type="button"
                        disabled={liveLoading}
                        onClick={() => handleTestGet(activeEndpoint.path)}
                        className="inline-flex items-center gap-2 rounded-lg bg-saffron-spark px-3.5 py-1.5 font-mono text-xs font-bold text-[#07070a] hover:opacity-90 disabled:opacity-50 cursor-pointer"
                      >
                        <Play className="h-3.5 w-3.5" />
                        <span>{liveLoading ? 'Testing...' : 'Test Live Endpoint'}</span>
                      </button>
                      {liveResult && (
                        <pre className="overflow-x-auto rounded-xl border border-white/[0.1] bg-[#07070a] p-4 font-mono text-xs text-saffron-spark">
                          <code>{liveResult}</code>
                        </pre>
                      )}
                    </div>
                  )}
                </div>

                {/* Headers */}
                {activeEndpoint.headers.length > 0 && (
                  <div className="space-y-3">
                    <div className="font-mono text-xs uppercase tracking-wider text-ash-gray">
                      Request Headers
                    </div>
                    <div className="overflow-x-auto rounded-xl border border-white/[0.1]">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-white/[0.08] bg-white/[0.03] font-mono text-ash-gray uppercase">
                          <tr>
                            <th className="p-3">Header</th>
                            <th className="p-3">Example Value</th>
                            <th className="p-3">Required</th>
                            <th className="p-3">Description</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.06]">
                          {activeEndpoint.headers.map((h) => (
                            <tr key={h.name}>
                              <td className="p-3 font-mono font-semibold text-bone-white">{h.name}</td>
                              <td className="p-3 font-mono text-saffron-spark">{h.value}</td>
                              <td className="p-3">
                                {h.required ? (
                                  <span className="rounded bg-rose-500/20 px-1.5 py-0.5 font-mono text-[10px] text-rose-300">
                                    Required
                                  </span>
                                ) : (
                                  <span className="text-[10px] text-ash-gray">Optional</span>
                                )}
                              </td>
                              <td className="p-3 text-silver-mist">{h.description}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Parameters */}
                {activeEndpoint.parameters.length > 0 && (
                  <div className="space-y-3">
                    <div className="font-mono text-xs uppercase tracking-wider text-ash-gray">
                      Parameters
                    </div>
                    <div className="overflow-x-auto rounded-xl border border-white/[0.1]">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-white/[0.08] bg-white/[0.03] font-mono text-ash-gray uppercase">
                          <tr>
                            <th className="p-3">Location</th>
                            <th className="p-3">Parameter</th>
                            <th className="p-3">Type</th>
                            <th className="p-3">Required</th>
                            <th className="p-3">Description</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.06]">
                          {activeEndpoint.parameters.map((param) => (
                            <tr key={`${param.location}-${param.name}`}>
                              <td className="p-3 font-mono text-ash-gray">{param.location}</td>
                              <td className="p-3 font-mono font-semibold text-bone-white">{param.name}</td>
                              <td className="p-3 font-mono text-saffron-spark">{param.type}</td>
                              <td className="p-3">
                                {param.required ? (
                                  <span className="rounded bg-rose-500/20 px-1.5 py-0.5 font-mono text-[10px] text-rose-300">
                                    Required
                                  </span>
                                ) : (
                                  <span className="text-[10px] text-ash-gray">Optional</span>
                                )}
                              </td>
                              <td className="p-3 text-silver-mist">
                                {param.description}
                                {param.example && (
                                  <div className="mt-1 font-mono text-[11px] text-ash-gray">
                                    e.g. <span className="text-emerald-300">{param.example}</span>
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Request Body Example */}
                {activeEndpoint.requestBodyExample && (
                  <div className="space-y-3">
                    <div className="font-mono text-xs uppercase tracking-wider text-ash-gray">
                      Example JSON Request Body
                    </div>
                    <pre className="overflow-x-auto rounded-xl border border-white/[0.1] bg-[#07070a] p-4 font-mono text-xs text-bone-white">
                      <code>{activeEndpoint.requestBodyExample}</code>
                    </pre>
                  </div>
                )}

                {/* Code Snippets */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-mono text-xs uppercase tracking-wider text-ash-gray">
                      Client Implementation
                    </div>
                    <div className="flex items-center gap-1 rounded-full border border-white/[0.1] bg-white/[0.03] p-1">
                      {(['curl', 'ts', 'python'] as const).map((lang) => (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => setActiveLang(lang)}
                          className={`rounded-full px-3 py-1 font-mono text-xs transition-all cursor-pointer ${
                            activeLang === lang
                              ? 'bg-electric-iris text-white'
                              : 'text-ash-gray hover:text-bone-white'
                          }`}
                        >
                          {lang === 'curl' ? 'cURL' : lang === 'ts' ? 'TypeScript' : 'Python'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-xl border border-white/[0.1] bg-[#07070a]">
                    <div className="flex items-center justify-between border-b border-white/[0.06] bg-white/[0.02] px-4 py-2.5">
                      <span className="font-mono text-xs text-ash-gray">
                        {activeLang === 'curl'
                          ? 'Terminal'
                          : activeLang === 'ts'
                            ? 'Node / Browser Fetch'
                            : 'Python Requests'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const code =
                            activeLang === 'curl'
                              ? activeEndpoint.curlExample
                              : activeLang === 'ts'
                                ? activeEndpoint.tsExample
                                : activeEndpoint.pythonExample;
                          handleCopy(code, 'code');
                        }}
                        className="inline-flex items-center gap-1.5 text-xs text-silver-mist hover:text-bone-white cursor-pointer"
                      >
                        {copiedKey === 'code' ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-bone-white">
                      <code>
                        {activeLang === 'curl'
                          ? activeEndpoint.curlExample
                          : activeLang === 'ts'
                            ? activeEndpoint.tsExample
                            : activeEndpoint.pythonExample}
                      </code>
                    </pre>
                  </div>
                </div>

                {/* Responses */}
                <div className="space-y-3">
                  <div className="font-mono text-xs uppercase tracking-wider text-ash-gray">
                    Response Schemas
                  </div>
                  <div className="space-y-3">
                    {activeEndpoint.responses.map((resp) => (
                      <div
                        key={resp.status}
                        className="overflow-hidden rounded-xl border border-white/[0.1] bg-[#07070a]"
                      >
                        <div className="flex items-center gap-2 border-b border-white/[0.06] bg-white/[0.02] px-4 py-2.5 text-xs">
                          <span
                            className={`rounded px-2 py-0.5 font-mono font-bold ${
                              resp.status < 300
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-rose-500/20 text-rose-300'
                            }`}
                          >
                            {resp.status}
                          </span>
                          <span className="text-silver-mist">{resp.description}</span>
                        </div>
                        <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-emerald-300">
                          <code>{resp.body}</code>
                        </pre>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}
          </main>
        </div>
      </div>
    </div>
  );
};
