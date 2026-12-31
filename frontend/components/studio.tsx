"use client";

import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUp, ArrowUpRight, BookOpen, ChevronDown, Square,
  CircleHelp, Fingerprint, Infinity as InfinityIcon, Layers3, LockKeyhole, Menu, MessageCircle,
  PanelLeftClose, Plus, RotateCcw, Sparkles, ThumbsUp, ThumbsDown, Globe2 } from "lucide-react";
import { ConversationSculpture } from "./conversation-sculpture";
import type { ChatResult, Conversation, Message } from "@/lib/types";
import { logout } from "@/app/login/actions";

const id = () => crypto.randomUUID();

function displayReply(content: string) {
  return content.replace(/(^|[^\w\])])\[\d{1,3}\](?!\()[ \t]*/g, "$1")
    .replace(/[ \t]+([.,!?;:])/g, "$1");
}

function Brand() {
  return <div className="brand"><span className="brand-mark"><span /><span /><span /></span><span>Emora<span className="brand-dot">.</span></span></div>;
}

const starters = [
  { title: "Talk it through", description: "Make space for a thought", icon: MessageCircle,
    prompt: "I have something on my mind and would like to talk it through." },
  { title: "Explore a perspective", description: "See a situation differently", icon: Layers3,
    prompt: "Help me look at a situation from another perspective." },
  { title: "Find an answer", description: "Ask about the world", icon: Globe2,
    prompt: "Help me understand a topic I’m curious about." },
];

function WorkspaceWelcome() {
  return <section className="workspace-welcome">
      <div className="welcome-copy">
        <div className="workspace-kicker"><span className="kicker-pulse" /> YOUR CONVERSATION SPACE</div>
        <h1>What’s on <em>your mind?</em></h1>
        <p>Bring a thought, a feeling, or a question. Emora will meet you where you are.</p>
      </div>
      <ConversationSculpture />
    </section>;
}

function WorkspaceStarters({ onPrompt }: { onPrompt: (prompt: string) => void }) {
  return <section className="starter-section" aria-label="Conversation starters">
      <div className="starter-section-heading"><span>STARTING POINTS</span><i /></div>
      <div className="workspace-starters">{starters.map(({ title, description, icon: Icon, prompt }, index) =>
        <button key={title} className={`workspace-starter starter-${index}`} onClick={() => onPrompt(prompt)}>
          <span className="workspace-starter-icon"><Icon size={20} /></span>
          <strong>{title}</strong><small>{description}</small><ArrowUpRight className="starter-arrow" size={16} />
        </button>)}</div>
    </section>;
}

const MessageRow = memo(function MessageRow({ message: m, onRate }: {
  message: Message; onRate: (id: string, rating: "helpful" | "not_helpful") => void;
}) {
  return <article className={`message message-${m.role}`}>
    <div className="message-avatar">{m.role === "assistant" ? <Sparkles size={17} /> : <Fingerprint size={17} />}</div>
    <div className="message-body"><div className="message-name">{m.role === "assistant" ? "Emora" : "You"}</div>
      <p>{m.role === "assistant" ? displayReply(m.content) : m.content}</p>
      {m.result && m.result.lookup_status !== "not_requested" && <div className="source-list">
        <strong>Public research · {m.result.lookup_status === "partial" ? "Limited coverage" : m.result.lookup_status === "unavailable" ? "Unavailable" : "Search complete"}</strong>
        {m.result.sources?.length ? <ol>{m.result.sources.map((s, i) =>
          <li key={`${s.url}-${i}`}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a><small>{s.publisher}{s.published ? ` · ${s.published}` : ""}</small></li>)}</ol>
          : <p>No matching sources were returned.</p>}
      </div>}
      {m.result && <div className="message-actions">
        <button className={`rate-button ${m.feedback === "helpful" ? "rated" : ""}`} aria-label="Helpful response" aria-pressed={m.feedback === "helpful"} onClick={() => onRate(m.id, "helpful")}><ThumbsUp size={15} /></button>
        <button className={`rate-button ${m.feedback === "not_helpful" ? "rated" : ""}`} aria-label="Response needs improvement" aria-pressed={m.feedback === "not_helpful"} onClick={() => onRate(m.id, "not_helpful")}><ThumbsDown size={15} /></button>
      </div>}
    </div>
  </article>;
});

export function Studio() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [panel, setPanel] = useState<"privacy" | "about" | null>(null);
  useEffect(() => { document.documentElement.dataset.theme = "dark"; }, []);
  const [mobileNav, setMobileNav] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const pending = useRef<AbortController | null>(null);
  const contentArea = useRef<HTMLDivElement>(null);
  const followReply = useRef(true);
  const [showJump, setShowJump] = useState(false);
  const current = conversations.find(c => c.id === active);
  const messages = current?.messages ?? [];
  const lastContent = messages.at(-1)?.content;
  useLayoutEffect(() => {
    const area = contentArea.current;
    if (area && followReply.current) area.scrollTop = area.scrollHeight;
  }, [active, panel, messages.length, lastContent, busy]);
  const rate = useCallback((mid: string, rating: "helpful" | "not_helpful") => {
    setConversations(prev => prev.map(c => c.id !== active ? c : { ...c, messages: c.messages.map(m =>
      m.id !== mid ? m : { ...m, feedback: m.feedback === rating ? undefined : rating }) }));
  }, [active]);

  function newChat() {
    if (busy) return;
    setActive(null); setDraft(""); setError(""); setPanel(null); setMobileNav(false);
    setTimeout(() => input.current?.focus(), 0);
  }
  async function send() {
    const content = draft.trim();
    if (!content || pending.current) return;
    const cid = active ?? id();
    followReply.current = true;
    setShowJump(false);
    const user: Message = { id: id(), role: "user", content };
    const prior = messages;
    const next = [...prior, user];
    setConversations(prev => active
      ? prev.map(c => c.id === cid ? { ...c, messages: next } : c)
      : [{ id: cid, title: content.slice(0, 45), messages: next }, ...prev]);
    setActive(cid); setDraft(""); setError(""); setBusy(true);
    const controller = new AbortController();
    pending.current = controller;
    const replyId = id();
    let received = "";
    let flushTimer: ReturnType<typeof setTimeout> | undefined;
    const updateReply = (result?: ChatResult) => {
      const reply: Message = { id: replyId, role: "assistant", content: received, result };
      setConversations(prev => prev.map(c => c.id === cid ? { ...c, messages: [...next, reply] } : c));
    };
    const flushReply = (result?: ChatResult) => {
      if (flushTimer) clearTimeout(flushTimer);
      flushTimer = undefined;
      updateReply(result);
    };
    const scheduleReply = () => {
      if (!flushTimer) flushTimer = setTimeout(() => flushReply(), 40);
    };
    try {
      const res = await fetch("/api/chat", { method: "POST", signal: controller.signal, headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content,
          history: prior.filter(m => m.content.trim()).slice(-20).map(({ role, content }) => ({ role, content: content.slice(0, 8000) })),
          feedback: prior.filter(m => m.feedback && m.content.trim()).slice(-10).map(m => ({ response: m.content.slice(0, 8000), rating: m.feedback })) }) });
      if (!res.ok) throw new Error(res.status === 422 ? "This conversation could not be sent. Please try again." : "Emora can’t reach its AI model right now. Please try again.");
      if (!res.body) throw new Error("Emora returned an empty response.");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let done = false;
      while (true) {
        const part = await reader.read();
        buffer += decoder.decode(part.value, { stream: !part.done });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line);
          if (event.type === "error") throw new Error(event.detail);
          if (event.type === "delta") {
            received += event.text;
            scheduleReply();
          }
          if (event.type === "done") {
            done = true;
            flushReply({ response: received, sources: event.sources, lookup_status: event.lookup_status });
          }
        }
        if (part.done) break;
      }
      if (!done) throw new Error("The response was interrupted. Please try again.");
    } catch (e) {
      if (received.trim()) flushReply();
      if (controller.signal.aborted && received.trim()) return;
      if (controller.signal.aborted) {
        setConversations(prev => prev.map(c => c.id === cid ? { ...c, messages: prior } : c).filter(c => c.messages.length));
        if (!prior.length) setActive(null);
        setDraft(content);
        return;
      }
      setError(e instanceof Error ? e.message : "Something went wrong.");
      if (received) return;
      // Restore the draft so a failed request can be retried without duplication.
      setConversations(prev => prev.map(c => c.id === cid ? { ...c, messages: prior } : c).filter(c => c.messages.length));
      if (!prior.length) setActive(null);
      setDraft(content);
    } finally {
      if (flushTimer) clearTimeout(flushTimer);
      pending.current = null; setBusy(false);
    }
  }
  function openPanel(p: "privacy" | "about") { setPanel(p); setMobileNav(false); }

  function useStarter(prompt: string) {
    setDraft(prompt);
    requestAnimationFrame(() => {
      input.current?.focus();
      input.current?.setSelectionRange(prompt.length, prompt.length);
    });
  }

  return <div className="shell studio-shell">
    {mobileNav && <button className="nav-scrim" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}
    <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
      <div className="sidebar-top"><Link href="/" className="brand-home" aria-label="Emora home"><Brand /></Link><button className="mobile-close icon-button" aria-label="Close navigation" onClick={() => setMobileNav(false)}><PanelLeftClose size={19} /></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <button className="new-button" onClick={newChat} disabled={busy}><Plus size={18} /> New conversation</button>
      <div className="history-label">CONVERSATIONS</div>
      <div className="history-list">
        {conversations.length === 0 ? <p className="empty-history">Your conversations will appear here.</p> :
          conversations.map(c => <button key={c.id} className={active === c.id ? "history-active" : ""} disabled={busy}
            onClick={() => { followReply.current = true; setShowJump(false); setActive(c.id); setPanel(null); setError(""); setMobileNav(false); }}><MessageCircle size={15} /><span>{c.title}</span></button>)}
      </div>
      <div className="sidebar-bottom">
        <div className="access-card">
          <span className="access-icon"><InfinityIcon size={22} /></span>
          <span><strong>Credit-free access</strong><small>No per-message credits</small></span>
        </div>
        <button className="workspace-profile" onClick={() => openPanel("privacy")}>
          <span className="profile-icon"><Fingerprint size={21} /></span>
          <span><strong>Local workspace</strong><small>Session controls</small></span><ChevronDown size={15} />
        </button>
      </div>
    </aside>
    <main className="main">
      <header className="topbar">
        <div className="breadcrumb"><button className="menu-button icon-button" aria-label="Open navigation" onClick={() => setMobileNav(true)}><Menu size={20} /></button>
          <span className="workspace-crumb">Workspace</span><span className="crumb-sep">/</span><strong>Emora Chat</strong></div>
        <div className="top-actions"><span className="credit-badge"><InfinityIcon size={16} /> No credits</span>
          <button className="session-badge" onClick={() => openPanel("privacy")}><span className="status-dot" /> Session only</button></div>
      </header>
      <div className="content">
        {!panel && <>
          {messages.length === 0 ? <>
            <WorkspaceWelcome />
          </> : <div className="thread-pane"><div className="thread-scroll" ref={contentArea} tabIndex={0}
            role="region" aria-label="Conversation messages" onScroll={e => {
            const el = e.currentTarget;
            const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
            if (followReply.current !== nearBottom) {
              followReply.current = nearBottom;
              setShowJump(!nearBottom);
            }
          }}><section className="thread">
            <div className="thread-heading"><div className="overline">CONVERSATION</div><h1>{current?.title}</h1></div>
            {messages.map(m => <MessageRow key={m.id} message={m} onRate={rate} />)}
            {busy && <div className="thinking" role="status"><span className="typing-dots"><i /><i /><i /></span>
              {messages.at(-1)?.role === "assistant" ? "Emora is replying" : "Emora is connecting"}</div>}
          </section></div>
            {showJump && <button className="jump-latest" onClick={() => {
              followReply.current = true; setShowJump(false);
              if (contentArea.current) contentArea.current.scrollTop = contentArea.current.scrollHeight;
            }}>↓ Jump to latest</button>}
          </div>}
          <div className="composer-wrap">
            {error && <div className="error" role="alert">{error}</div>}
            <form className="composer" onSubmit={e => { e.preventDefault(); void send(); }}>
              <div className="composer-label"><Sparkles size={14} /> MESSAGE EMORA</div>
              <textarea ref={input} value={draft} maxLength={8000} rows={2} placeholder="Share what’s on your mind…"
                aria-label="Your message" onChange={e => setDraft(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(); } }} />
              <div className="composer-footer"><span className="composer-hint">Enter to send · Shift + Enter for a new line</span>
                {busy ? <button className="send-button" type="button" onClick={() => pending.current?.abort()} aria-label="Stop response"><Square size={16} fill="currentColor" /></button>
                  : <button className="send-button" type="submit" disabled={!draft.trim()} aria-label="Send message"><ArrowUp size={19} /></button>}</div>
            </form>
            <div className="composer-note"><span /><button onClick={() => openPanel("about")}><CircleHelp size={14} /> About Emora</button></div>
          </div>
          {messages.length === 0 && <WorkspaceStarters onPrompt={useStarter} />}
        </>}
        {panel && <section className="detail-panel">
          <button className="back-button" onClick={() => setPanel(null)}><ArrowRight size={15} /> Back to conversation</button>
          {panel === "privacy" && <>
            <div className="detail-icon"><LockKeyhole size={23} /></div><div className="overline">PRIVACY</div><h1>Session controls</h1>
            <p className="detail-intro">Conversation history stays in this page’s memory until you reload or clear it. Messages are sent to the configured model provider to generate responses.</p>
            <div className="detail-box">
              <div className="detail-row"><span>Long-term memory</span><strong>Not enabled</strong></div>
              <button className="outline-button" disabled={busy} onClick={() => { setConversations([]); setActive(null); setDraft(""); setError(""); setPanel(null); }}><RotateCcw size={16} /> Clear session history</button>
              <form action={logout}><button className="outline-button" type="submit" disabled={busy}>End workspace session</button></form>
            </div>
          </>}
          {panel === "about" && <>
            <div className="detail-icon"><BookOpen size={23} /></div><div className="overline">ABOUT</div><h1>Emora Studio</h1>
            <p className="detail-intro">An experimental conversation workspace built around contextual interpretation and adaptive response strategies.</p>
            <div className="detail-box"><strong>Credit-free conversations</strong><p>Emora has no per-message credit system. Availability depends on the configured model and hosting resources.</p></div>
            <div className="detail-box">Emora can misinterpret language. It does not know your internal emotional state and cannot diagnose or provide professional mental health care.</div>
          </>}
        </section>}
      </div>
    </main>
  </div>;
}
