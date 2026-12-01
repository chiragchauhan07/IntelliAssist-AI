import { useEffect, useMemo, useState, type DragEvent } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Activity, ArrowUpRight, BookOpen, Check, ChevronLeft, ChevronRight,
  FileText, LayoutDashboard, LoaderCircle, MessageSquare, Plus, Settings,
  ShieldCheck, Sparkles, Trash2, UploadCloud, X,
} from "lucide-react";
import { FrogMascot, type FrogMascotState } from "@/components/ui/ai-agent-mascot";
import { AIChatInput } from "@/components/ui/ai-chat-input";
import { api } from "@/services/api";
import { ApiError, type ChatResult, type DocumentInfo } from "@/types/api";

type Page = "home" | "chat" | "documents" | "summarize" | "analysis" | "settings" | "about";
type Message = { role: "user" | "assistant"; content: string; sources?: ChatResult["sources"] };
type Conversation = { id: string; title: string; messages: Message[] };
const newConversation = (): Conversation => ({ id: crypto.randomUUID(), title: "New chat", messages: [] });
const pageFromPath = (): Page => {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, "");
  return (["chat", "documents", "summarize", "analysis", "settings", "about"] as const).includes(path as Exclude<Page, "home">)
    ? path as Exclude<Page, "home"> : "home";
};

function formatSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function App() {
  const [page, setPage] = useState<Page>(pageFromPath);
  const [sidebarOpen, setSidebarOpen] = useState(() => !window.matchMedia("(max-width: 680px)").matches);
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([newConversation()]);
  const [activeId, setActiveId] = useState(() => "");
  const [message, setMessage] = useState("");
  const [frog, setFrog] = useState<FrogMascotState>("idle");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [online, setOnline] = useState<boolean | null>(null);

  useEffect(() => {
    setActiveId((id) => id || conversations[0].id);
    const syncRoute = () => setPage(pageFromPath());
    window.addEventListener("popstate", syncRoute);
    api.documents().then(setDocuments).then(() => setOnline(true)).catch((reason: Error) => {
      setOnline(false);
      setError(reason.message);
    });
    return () => window.removeEventListener("popstate", syncRoute);
  }, []);

  useEffect(() => {
    if (frog !== "done" && frog !== "limit") return;
    const timer = window.setTimeout(() => setFrog("idle"), frog === "done" ? 1500 : 2600);
    return () => window.clearTimeout(timer);
  }, [frog]);

  const activeConversation = useMemo(
    () => conversations.find((item) => item.id === activeId) ?? conversations[0],
    [conversations, activeId],
  );

  const go = (next: Page) => {
    setPage(next);
    const path = next === "home" ? "/" : `/${next}`;
    window.history.pushState({}, "", path);
    setError("");
  };

  const updateMessages = (messages: Message[]) => {
    setConversations((items) => items.map((item) => item.id === activeId ? {
      ...item,
      messages,
      title: item.title === "New chat" && messages[0]?.role === "user"
        ? messages[0].content.slice(0, 36) || "New chat" : item.title,
    } : item));
  };

  const startNewChat = () => {
    const chat = newConversation();
    setConversations((items) => [chat, ...items]);
    setActiveId(chat.id);
    setMessage("");
    setError("");
    setFrog("idle");
    go("chat");
  };

  const send = async () => {
    const question = message.trim();
    if (!question || busy) return;
    const current = activeConversation.messages;
    updateMessages([...current, { role: "user", content: question }]);
    setMessage("");
    setBusy(true);
    setError("");
    setFrog("thinking");
    try {
      await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));
      setFrog("working");
      const result = await api.chat(question);
      updateMessages([...current, { role: "user", content: question }, {
        role: "assistant", content: result.answer, sources: result.sources,
      }]);
      setFrog("done");
    } catch (reason) {
      const failure = reason instanceof Error ? reason.message : "The question could not be answered.";
      updateMessages([...current, { role: "user", content: question }, { role: "assistant", content: failure }]);
      setError(failure);
      setFrog(reason instanceof ApiError && reason.status === 429 ? "limit" : "idle");
    } finally {
      setBusy(false);
    }
  };

  const refreshDocuments = async () => setDocuments(await api.documents());
  const uploadFiles = async (files: File[]) => {
    if (!files.length) return;
    setBusy(true);
    setError("");
    setFrog("working");
    try {
      await api.upload(files);
      await refreshDocuments();
      setFrog("done");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Document upload failed.");
      setFrog("idle");
    } finally {
      setBusy(false);
    }
  };

  const removeDocument = async (document: DocumentInfo) => {
    setError("");
    try {
      await api.remove(document.id);
      await refreshDocuments();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not remove the document.");
    }
  };

  const nav = [
    { id: "chat" as const, label: "Chat", icon: MessageSquare },
    { id: "documents" as const, label: "Documents", icon: FileText },
    { id: "summarize" as const, label: "Summarisation", icon: BookOpen },
    { id: "analysis" as const, label: "NLP analysis", icon: Activity },
  ];

  return (
    <div className="app-shell">
      {page !== "home" && <aside className={`sidebar ${sidebarOpen ? "open" : "closed"}`}>
        <button className="brand" onClick={() => go("home")} type="button" aria-label="IntelliAssist home">
          <span className="brand-mark"><Sparkles size={19} /></span>
          {sidebarOpen && <span>IntelliAssist<span className="brand-ai"> AI</span></span>}
        </button>
        <button className="new-chat" onClick={startNewChat} aria-label="New chat" type="button"><Plus size={17} />{sidebarOpen && "New chat"}</button>
        <div className="nav-label">Workspace</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {nav.map(({ id, label, icon: Icon }) => <button key={id} className={page === id ? "nav-item active" : "nav-item"} onClick={() => go(id)} title={label} type="button"><Icon size={18} />{sidebarOpen && label}</button>)}
        </nav>
        {sidebarOpen && <>
          <div className="nav-label history-label">Recent chats</div>
          <div className="history-list">
            {conversations.filter((item) => item.messages.length).map((item) => <button key={item.id} className={activeId === item.id ? "history-item active" : "history-item"} onClick={() => { setActiveId(item.id); go("chat"); }} type="button"><MessageSquare size={15} /><span>{item.title}</span></button>)}
            {!conversations.some((item) => item.messages.length) && <p className="history-empty">Your recent chats appear here.</p>}
          </div>
        </>}
        <div className="sidebar-bottom">
          <button className="nav-item" onClick={() => go("settings")} aria-label="Settings" title="Settings" type="button"><Settings size={18} />{sidebarOpen && "Settings"}</button>
          <button className="nav-item" onClick={() => go("about")} aria-label="About" title="About" type="button"><ShieldCheck size={18} />{sidebarOpen && "About"}</button>
          {sidebarOpen && <div className="memory-note"><span className={online ? "status-dot online" : "status-dot"} />{online ? "Backend connected" : online === false ? "Backend unavailable" : "Connecting…"}</div>}
        </div>
        <button className="collapse-button" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"} type="button">{sidebarOpen ? <ChevronLeft size={17} /> : <ChevronRight size={17} />}</button>
      </aside>}

      <main className={`main-area ${page === "home" ? "home-area" : ""}`}>
        {page === "home" ? <Landing onStart={() => go("chat")} /> : <>
          <header className="topbar">
            <div className="topbar-title"><button className="mobile-menu" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Toggle menu" type="button"><LayoutDashboard size={18} /></button><span>{pageTitle(page)}</span></div>
            <div className="topbar-right"><span className="private-label"><span className="tiny-green" />Session only</span><span className="avatar" aria-hidden="true">IA</span></div>
          </header>
          {error && <div className="global-error" role="alert"><X size={16} /><span>{error}</span><button onClick={() => setError("")} aria-label="Dismiss error" type="button"><X size={15} /></button></div>}
          <div className="page-content">
            {page === "chat" && <section className="chat-page">
              <div className="assistant-bar"><div className="assistant-id"><FrogMascot state={frog} size={64} showTag={false} /><div><strong>Frogurt</strong><span>Document assistant</span></div></div><div className="secure-note"><ShieldCheck size={15} /> Answers grounded in your files</div></div>
              <div className="conversation" aria-live="polite">
                {activeConversation.messages.length === 0 ? <div className="welcome-state">
                  <div className="welcome-frog"><FrogMascot state="idle" size={174} /></div>
                  <div className="eyebrow"><span className="tiny-green" /> YOUR DOCUMENTS, UNDERSTOOD</div>
                  <h1>Welcome to IntelliAssist AI</h1>
                  <p>Upload your documents to get started. Frogurt is ready to help you explore them.</p>
                  {documents.length === 0 ? <button className="primary-button" onClick={() => go("documents")} type="button"><UploadCloud size={18} />Upload documents</button> : <div className="suggestion-chips">{["What are the key points?", "Summarise my documents", "Find important details"].map((value) => <button key={value} onClick={() => setMessage(value)} type="button">{value}<ArrowUpRight size={14} /></button>)}</div>}
                </div> : activeConversation.messages.map((item, index) => <article className={`message ${item.role}`} key={`${activeConversation.id}-${index}`}>
                  <div className="message-avatar">{item.role === "assistant" ? <Sparkles size={16} /> : "Y"}</div>
                  <div className="message-body"><div className="message-author">{item.role === "assistant" ? "IntelliAssist" : "You"}</div><ReactMarkdown remarkPlugins={[remarkGfm]}>{item.content}</ReactMarkdown>
                    {item.sources && item.sources.length > 0 && <div className="citation-box"><span>Sources</span>{item.sources.map((source, sourceIndex) => <span className="citation" key={`${source.source}-${source.page}-${sourceIndex}`}><FileText size={13} />{source.source ?? "Document"}{source.page ? ` · Page ${source.page}` : ""}</span>)}</div>}
                  </div>
                </article>)}
              </div>
              <div className="composer-wrap"><AIChatInput value={message} onChange={setMessage} onSend={send} onAttach={() => go("documents")} processing={busy} /><div className="composer-foot">IntelliAssist can make mistakes. Check important details against your source documents.</div></div>
            </section>}
            {page === "documents" && <DocumentsPage documents={documents} busy={busy} onUpload={uploadFiles} onRemove={removeDocument} />}
            {page === "summarize" && <SummaryPage documents={documents} />}
            {page === "analysis" && <AnalysisPage />}
            {page === "settings" && <SettingsPage online={online} />}
            {page === "about" && <AboutPage />}
          </div>
        </>}
      </main>
    </div>
  );
}

function pageTitle(page: Page) {
  return ({ chat: "Chat", documents: "Documents", summarize: "Summarisation", analysis: "NLP analysis", settings: "Settings", about: "About", home: "Home" } as const)[page];
}

function Landing({ onStart }: { onStart: () => void }) {
  return <div className="landing">
    <nav className="landing-nav"><div className="brand"><span className="brand-mark"><Sparkles size={19} /></span><span>IntelliAssist<span className="brand-ai"> AI</span></span></div><div className="landing-links"><a href="#features">Features</a><a href="#how">How it works</a><button className="outline-button" onClick={onStart} type="button">Open app <ArrowUpRight size={15} /></button></div></nav>
    <section className="hero"><div className="hero-copy"><div className="eyebrow"><span className="tiny-green" /> YOUR PERSONAL DOCUMENT ASSISTANT</div><h1>Your Documents.<br /><span>Your Knowledge.</span><br />One AI Assistant.</h1><p>Upload your documents, ask questions, and uncover useful insights with AI. Answers include clear references back to your sources.</p><div className="hero-actions"><button className="primary-button" onClick={onStart} type="button">Start chatting <ArrowUpRight size={17} /></button><span className="hero-caption"><ShieldCheck size={15} />Private to your current session</span></div><div className="hero-proof"><span><Check size={15} />PDF, DOCX & TXT</span><span><Check size={15} />Source-backed answers</span><span><Check size={15} />No account needed</span></div></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-glow"/><FrogMascot state="idle" size={310} /><div className="float-card card-top"><span className="float-icon"><FileText size={16} /></span><div><b>Source references</b><small>See which file supports each answer</small></div><Check size={16} className="float-check" /></div><div className="float-card card-bottom"><span className="float-icon green"><Sparkles size={16} /></span><div><b>Ready when you are</b><small>Ask Frogurt anything</small></div></div></div></section>
    <section id="features" className="feature-section"><div className="section-heading"><div><div className="eyebrow">MADE FOR THE WAY YOU WORK</div><h2>Everything you need to<br />understand your files.</h2></div><p>From finding a single detail to understanding the bigger picture, your documents are easier to work with.</p></div><div className="feature-grid">{[
      { icon: FileText, title: "Chat with documents", body: "Ask natural questions and get answers grounded in what you uploaded." },
      { icon: BookOpen, title: "Useful summaries", body: "Get a quick overview or a detailed, section-by-section summary." },
      { icon: Activity, title: "Text insights", body: "Explore sentiment and the intent behind selected text." },
      { icon: ShieldCheck, title: "Clear sources", body: "See the document and page that support each response." },
    ].map(({ icon: Icon, title, body }) => <div className="feature-card" key={title}><div className="feature-icon"><Icon size={19} /></div><h3>{title}</h3><p>{body}</p></div>)}</div></section>
    <section id="how" className="how-section"><div className="eyebrow">THREE SIMPLE STEPS</div><h2>From file to finding.</h2><div className="steps"><div><span>01</span><h3>Upload your files</h3><p>Add PDF, Word or text documents to a private session.</p></div><div><span>02</span><h3>Ask your question</h3><p>Use everyday language to find what matters.</p></div><div><span>03</span><h3>Get a grounded answer</h3><p>Review a clear response with source references.</p></div></div></section>
    <footer className="landing-footer"><span>IntelliAssist AI</span><span>Built to help you find clarity in your documents.</span><button onClick={onStart} type="button">Start a session <ArrowUpRight size={14} /></button></footer>
  </div>;
}

function DocumentsPage({ documents, busy, onUpload, onRemove }: { documents: DocumentInfo[]; busy: boolean; onUpload: (files: File[]) => void; onRemove: (document: DocumentInfo) => void }) {
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState("");
  const acceptFiles = (files: File[]) => {
    const unsupported = files.find((file) => !/\.(pdf|txt|docx)$/i.test(file.name));
    if (unsupported) { setLocalError(`${unsupported.name} is not a supported file. Use PDF, TXT, or DOCX.`); return; }
    if (files.some((file) => file.size > 10 * 1024 * 1024)) { setLocalError("Each file must be 10 MB or smaller."); return; }
    setLocalError("");
    onUpload(files);
  };
  const drop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    acceptFiles(Array.from(event.dataTransfer.files));
  };
  return <section className="content-section narrow-content">
    <div className="section-intro"><div className="eyebrow">YOUR WORKSPACE</div><h1>Documents</h1><p>Upload files to search, summarise, and explore their contents.</p></div>
    <div className={`drop-zone ${dragging ? "dragging" : ""}`} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={drop}>
      <input id="file-upload" className="file-input" type="file" accept=".pdf,.txt,.docx" multiple disabled={busy} onChange={(event) => { acceptFiles(Array.from(event.target.files ?? [])); event.currentTarget.value = ""; }} />
      <span className="upload-icon"><UploadCloud size={23} /></span><h2>{busy ? "Processing your documents…" : "Drop your files here"}</h2><p>PDF, DOCX or TXT · Up to 10 MB per file</p><label className="secondary-button" htmlFor="file-upload">{busy ? <LoaderCircle size={16} className="spin" /> : <Plus size={16} />}{busy ? "Processing" : "Choose files"}</label>
    </div>
    {localError && <div className="inline-error" role="alert">{localError}</div>}
    <div className="list-heading"><div><h2>Uploaded files</h2><p>{documents.length} {documents.length === 1 ? "document" : "documents"} in this session</p></div></div>
    {documents.length ? <div className="document-list">{documents.map((document) => <div className="document-row" key={document.id}><span className="document-file-icon"><FileText size={19} /></span><div className="document-name"><strong>{document.name}</strong><span>{formatSize(document.size)}{document.chunks ? ` · ${document.chunks} chunks` : ""}</span></div><span className="processed-badge"><Check size={13} />Processed</span><button className="icon-button danger-hover" onClick={() => onRemove(document)} type="button" aria-label={`Remove ${document.name}`} title="Remove document"><Trash2 size={17} /></button></div>)}</div> : <div className="empty-documents"><FileText size={20} /><span>No documents uploaded yet.</span></div>}
    <div className="session-callout"><ShieldCheck size={17} /><span><b>Private to this session</b><br />Uploaded files are held in backend memory and are cleared when it restarts.</span></div>
  </section>;
}

function SummaryPage({ documents }: { documents: DocumentInfo[] }) {
  const [selected, setSelected] = useState("");
  const [kind, setKind] = useState("short");
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async () => {
    setBusy(true); setError(""); setResult("");
    try { setResult((await api.summarize(selected, kind)).summary); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Summary generation failed."); }
    finally { setBusy(false); }
  };
  return <section className="content-section narrow-content"><div className="section-intro"><div className="eyebrow">MAKE SENSE OF THE LONG READ</div><h1>Summarisation</h1><p>Choose a document and let Gemini prepare a focused summary.</p></div>
    <div className="tool-card"><label className="field-label" htmlFor="summary-doc">Document</label><select id="summary-doc" value={selected} onChange={(event) => setSelected(event.target.value)}><option value="">Select a document</option>{documents.map((doc) => <option value={doc.id} key={doc.id}>{doc.name}</option>)}</select><label className="field-label" htmlFor="summary-type">Summary style</label><select id="summary-type" value={kind} onChange={(event) => setKind(event.target.value)}><option value="short">Short overview</option><option value="detailed">Detailed summary</option><option value="sections">Section by section</option></select><button className="primary-button" onClick={run} disabled={!selected || busy} type="button">{busy ? <LoaderCircle className="spin" size={17} /> : <Sparkles size={17} />}{busy ? "Generating…" : "Generate summary"}</button></div>
    {error && <div className="inline-error" role="alert">{error}</div>}{result && <div className="result-card"><div className="result-heading"><Sparkles size={17} /> Summary</div><ReactMarkdown remarkPlugins={[remarkGfm]}>{result}</ReactMarkdown></div>}{documents.length === 0 && <div className="empty-hint">Upload a document first to generate a summary.</div>}
  </section>;
}

function AnalysisPage() {
  const [text, setText] = useState("");
  const [mode, setMode] = useState("sentiment");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true); setError(""); setResult("");
    try { setResult((await api.analyze(text, mode)).result); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Analysis failed."); }
    finally { setBusy(false); }
  };
  return <section className="content-section narrow-content"><div className="section-intro"><div className="eyebrow">LANGUAGE INSIGHTS</div><h1>NLP analysis</h1><p>Explore the tone or main intent in selected text.</p></div>
    <div className="tool-card"><div className="segmented-control"><button className={mode === "sentiment" ? "selected" : ""} onClick={() => { setMode("sentiment"); setResult(""); }} type="button">Sentiment</button><button className={mode === "intent" ? "selected" : ""} onClick={() => { setMode("intent"); setResult(""); }} type="button">Intent</button></div><label className="field-label" htmlFor="analysis-text">Text to analyse</label><textarea id="analysis-text" className="analysis-textarea" value={text} maxLength={20000} onChange={(event) => setText(event.target.value)} placeholder="Paste a paragraph or message…"/><div className="char-count">{text.length.toLocaleString()} / 20,000</div><button className="primary-button" disabled={!text.trim() || busy} onClick={run} type="button">{busy ? <LoaderCircle className="spin" size={17} /> : <Activity size={17} />}{busy ? "Analysing…" : `Analyse ${mode}`}</button><p className="subtle-note">This is a Gemini prompt-based analysis, not a separately trained classification model.</p></div>
    {error && <div className="inline-error" role="alert">{error}</div>}{result && <div className="result-card"><div className="result-heading"><Activity size={17} /> {mode === "sentiment" ? "Sentiment result" : "Intent result"}</div><p>{result}</p></div>}
  </section>;
}

function SettingsPage({ online }: { online: boolean | null }) {
  return <section className="content-section narrow-content"><div className="section-intro"><div className="eyebrow">PREFERENCES</div><h1>Settings</h1><p>Session and service details for this IntelliAssist instance.</p></div><div className="settings-card"><div><span>Backend status</span><strong>{online ? "Connected" : online === false ? "Unavailable" : "Checking…"}</strong></div><div><span>Document storage</span><strong>In memory for this session</strong></div><div><span>Conversation history</span><strong>Current browser session only</strong></div><div><span>Answer model</span><strong>Configured on the backend</strong></div></div></section>;
}

function AboutPage() {
  return <section className="content-section narrow-content"><div className="about-hero"><FrogMascot state="idle" size={150} /><div><div className="eyebrow">MEET YOUR DOCUMENT ASSISTANT</div><h1>About IntelliAssist AI</h1><p>IntelliAssist helps you understand your own files with document search, summaries, and language insights.</p></div></div><div className="settings-card"><div><span>Supported formats</span><strong>PDF, DOCX, TXT</strong></div><div><span>Semantic search</span><strong>Sentence Transformers + FAISS</strong></div><div><span>Keyword search</span><strong>TF-IDF</strong></div><div><span>Data retention</span><strong>Session memory; no durable storage</strong></div></div></section>;
}

export default App;
