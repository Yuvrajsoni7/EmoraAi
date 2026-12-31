"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Infinity as InfinityIcon, X } from "lucide-react";
import { HeartArt } from "./heart-art";
import { EntranceScene, TourArtwork } from "./experience-art";
import { HeartOrbits, LandingAtmosphere } from "./landing-atmosphere";

const capabilities = [
  {
    label: "Emotional intelligence",
    title: "Understand the human.",
    detail: "Emora pays attention to what you say, how you say it, and the context around it. It treats emotional interpretations as possibilities and makes room for correction.",
    use: "Talk through a difficult day, untangle mixed feelings, or ask for a perspective without being pushed into advice.",
  },
  {
    label: "Context & perspective",
    title: "See the whole picture.",
    detail: "Emora follows the conversation, respects your stated preferences, and considers different viewpoints when they help.",
    use: "Explore a decision, prepare for a conversation, or explain an idea in a way that fits how you learn.",
  },
  {
    label: "Public research",
    title: "Ground answers in facts.",
    detail: "For factual questions, Emora can look up public reference material and show the sources alongside its answer. Coverage and freshness depend on the available sources.",
    use: "Ask about a public topic, a ranking, or a recent development and check the linked sources yourself.",
  },
  {
    label: "Credit-free access",
    title: "Keep the conversation going.",
    detail: "Emora has no per-message credit system. You can continue a conversation without spending or topping up credits.",
    use: "Model availability still depends on the resources and limits of the deployment.",
  },
];

function EmoraMark() {
  return <svg className="landing-mark" viewBox="0 0 44 44" aria-hidden="true">
    <g fill="none" strokeWidth="1.65">
      <ellipse cx="22" cy="22" rx="8.5" ry="18" stroke="#d5c7ff" transform="rotate(24 22 22)" />
      <ellipse cx="22" cy="22" rx="8.5" ry="18" stroke="#9873ff" transform="rotate(84 22 22)" />
      <ellipse cx="22" cy="22" rx="8.5" ry="18" stroke="#bba5ff" transform="rotate(144 22 22)" />
    </g>
  </svg>;
}

function FeatureDiagram({ index }: { index: number }) {
  return <svg className="feature-diagram" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    {index === 0 && <g stroke="currentColor" strokeWidth="1.1">
      <ellipse cx="27" cy="31" rx="15" ry="21" transform="rotate(-33 27 31)" />
      <ellipse cx="37" cy="31" rx="15" ry="21" transform="rotate(33 37 31)" />
      <ellipse cx="32" cy="31" rx="8" ry="19" transform="rotate(90 32 31)" opacity=".55" />
    </g>}
    {index === 1 && <g stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round">
      {[0, 7, 14, 21].map((n, i) => <path key={n} d={`M8 ${25+n} L32 ${13+n} L56 ${25+n} L32 ${37+n} Z`} opacity={1-i*.16} />)}
    </g>}
    {index === 2 && <g stroke="currentColor" strokeWidth="1.2">
      <path d="M12 39 L23 16 L44 13 L54 34 L37 51 L12 39 L32 30 L23 16 M32 30 L44 13 M32 30 L54 34 M32 30 L37 51" />
      {[[12,39],[23,16],[44,13],[54,34],[37,51],[32,30]].map(([x,y]) =>
        <circle key={x} cx={x} cy={y} r="2.5" fill="currentColor" />)}
    </g>}
    {index === 3 && <g stroke="currentColor" strokeWidth="1.6">
      <path d="M8 32 C8 15 22 14 32 32 C42 50 56 49 56 32 C56 15 42 14 32 32 C22 50 8 49 8 32 Z" />
      <path d="M8 28 C8 11 22 10 32 28 C42 46 56 45 56 28" opacity=".5" />
    </g>}
  </svg>;
}

function HeartStage() {
  return <div className="heart-stage" aria-hidden="true">
    <div className="stage-glow" />
    <svg className="heart-aura" viewBox="0 0 600 520" fill="none">
      <defs><linearGradient id="mote-glass" x2="1" y2="1">
        <stop stopColor="#ffe0ec" /><stop offset=".45" stopColor="#f49acb" /><stop offset="1" stopColor="#a65fcb" />
      </linearGradient></defs>
      <g className="heart-trails" stroke="#e78bbf">
        <path d="M300 437 C272 415 90 304 90 174 C90 71 231 51 300 151 C369 51 510 71 510 174 C510 304 328 415 300 437Z" opacity=".26" />
        <path d="M300 460 C264 433 63 311 63 169 C63 51 224 29 300 136 C376 29 537 51 537 169 C537 311 336 433 300 460Z" opacity=".15" strokeDasharray="3 7" />
        <ellipse cx="300" cy="272" rx="267" ry="96" transform="rotate(-19 300 272)" opacity=".22" />
      </g>
      <g className="heart-sparks" fill="#ffc3dc">
        {Array.from({length: 24}, (_, i) => {
          const angle=i*2.39996, radius=185+(i%5)*17;
          return <circle key={i} cx={(300+Math.cos(angle)*radius).toFixed(2)} cy={(260+Math.sin(angle)*radius*.83).toFixed(2)}
            r={i%4===0 ? 2.5 : 1.25} style={{animationDelay: `${-i*.31}s`}} />;
        })}
        <path d="M73 103 l2 7 7 2 -7 2 -2 7 -2-7 -7-2 7-2Z" />
        <path d="M523 368 l2 6 6 2 -6 2 -2 6 -2-6 -6-2 6-2Z" />
      </g>
      <g transform="translate(68 315)"><path className="heart-mote" d="M0 4 C-10 -7 -18 5 0 17 C18 5 10 -7 0 4Z" fill="url(#mote-glass)" /></g>
      <g transform="translate(501 100) scale(.7)"><path className="heart-mote second" d="M0 4 C-10 -7 -18 5 0 17 C18 5 10 -7 0 4Z" fill="url(#mote-glass)" /></g>
    </svg>
    <HeartOrbits />
    <HeartArt />
  </div>;
}

export function Landing() {
  const router = useRouter();
  const [overlay, setOverlay] = useState<"portal" | "tour" | null>(null);
  const [step, setStep] = useState(0);
  const [entering, setEntering] = useState(false);
  const [section, setSection] = useState("experience");
  const dialog = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const landing = useRef<HTMLElement>(null);

  function rememberFocus() { trigger.current = document.activeElement as HTMLElement; }
  function tour(index = 0) { rememberFocus(); setStep(index); setOverlay("tour"); }
  function close() {
    if (timer.current) clearTimeout(timer.current);
    setOverlay(null); setEntering(false);
    requestAnimationFrame(() => trigger.current?.focus());
  }
  function enter() {
    setEntering(true); setOverlay("portal");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = setTimeout(() => router.push("/chat"), reduced ? 50 : 2400);
  }
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  useEffect(() => {
    const root = landing.current;
    if (!root) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, x = 0, y = 0;
    function update() {
      frame = 0;
      if (!root) return;
      root.style.setProperty("--pointer-x", String(x));
      root.style.setProperty("--pointer-y", String(y));
    }
    function move(e: PointerEvent) {
      if (motion.matches || e.pointerType !== "mouse") return;
      x = e.clientX / window.innerWidth * 2 - 1;
      y = e.clientY / window.innerHeight * 2 - 1;
      if (!frame) frame = requestAnimationFrame(update);
    }
    function reset() { x = 0; y = 0; if (!frame) frame = requestAnimationFrame(update); }
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", reset);
    motion.addEventListener("change", reset);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", reset);
      motion.removeEventListener("change", reset);
    };
  }, []);
  useEffect(() => {
    function syncSection() { setSection(window.location.hash === "#capabilities" ? "capabilities" : "experience"); }
    syncSection();
    window.addEventListener("hashchange", syncSection);
    return () => window.removeEventListener("hashchange", syncSection);
  }, []);
  useEffect(() => {
    if (!overlay) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current?.focus();
    function key(e: KeyboardEvent) {
      if (e.key === "Escape" && !entering) close();
      if (e.key !== "Tab" || !dialog.current) return;
      const items = Array.from(dialog.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]"));
      if (!items.length) { e.preventDefault(); return; }
      if (e.shiftKey && (document.activeElement === items[0] || document.activeElement === dialog.current)) {
        e.preventDefault(); items.at(-1)?.focus();
      } else if (!e.shiftKey && document.activeElement === items.at(-1)) {
        e.preventDefault(); items[0].focus();
      }
    }
    window.addEventListener("keydown", key);
    return () => { document.body.style.overflow = old; window.removeEventListener("keydown", key); };
  }, [overlay, entering]);

  return <main className="landing" ref={landing}>
    <LandingAtmosphere />
    <div className="landing-grain" aria-hidden="true" />
    <header className="landing-header">
      <a className="landing-brand" href="/" aria-label="Emora home"><EmoraMark /><span>Emora<span className="landing-dot">.</span></span></a>
      <nav className="landing-nav" aria-label="Main navigation">
        <a className={section === "experience" ? "selected" : ""} href="#experience" aria-current={section === "experience" ? "location" : undefined}>Experience</a>
        <a className={section === "capabilities" ? "selected" : ""} href="#capabilities" aria-current={section === "capabilities" ? "location" : undefined}>Capabilities</a>
        <button onClick={() => tour()}>How it works</button>
      </nav>
      <button className="header-launch" onClick={() => tour()}>Launch studio <ArrowUpRight size={16} /></button>
    </header>
    <section className="landing-hero" id="experience">
      <div className="hero-grid" aria-hidden="true" />
      <div className="landing-copy">
        <div className="landing-kicker"><span className="kicker-line" /> EMOTIONAL INTELLIGENCE</div>
        <h1>AI with a<br /><span>human pulse.</span></h1>
        <p>Meet Emora, an intelligence built to understand your emotions, perspectives and the context behind your words.</p>
        <div className="landing-actions">
          <button className="enter-button" onClick={() => tour()}>Enter your world <span><ArrowRight size={19} /></span></button>
          <a className="explore-link" href="#capabilities">Explore capabilities <ArrowDown size={15} /></a>
        </div>
        <button className="landing-credit" onClick={() => tour(3)}><InfinityIcon size={17} /> Credit-free conversations <ArrowUpRight size={13} /></button>
      </div>
      <HeartStage />
    </section>
    <section className="capability-section" id="capabilities">
      <div className="capability-heading"><div><div className="section-index"><span /> THE EMORA DIFFERENCE</div>
        <h2>Built around you.</h2></div><span className="section-count">CAPABILITIES &nbsp; / &nbsp; 04</span></div>
      <div className="capability-grid">
        {capabilities.map((c, i) => <button className={`capability-card capability-${i}`} key={c.label} onClick={() => tour(i)}>
          <span className="capability-visual" aria-hidden="true">
            <span className="card-orbit orbit-one" /><span className="card-orbit orbit-two" />
            <span className="card-spark spark-one" /><span className="card-spark spark-two" />
            <FeatureDiagram index={i} />
          </span>
          <span className="capability-text"><small>0{i+1} / {c.label}</small><strong>{c.title}</strong></span>
          <ArrowUpRight className="card-arrow" size={17} />
        </button>)}
      </div>
    </section>
    <footer className="landing-footer"><span>EMORA STUDIO</span><span>Human-centered intelligence</span></footer>
    {overlay && <div className={`experience-overlay ${overlay === "portal" ? "portal-overlay" : "tour-overlay"}`}
      onMouseDown={e => { if (e.target === e.currentTarget && overlay === "tour") close(); }}>
      <div className={overlay === "portal" ? "portal-scene" : "tour-dialog"} ref={dialog} tabIndex={-1}
        role="dialog" aria-modal="true" aria-label={overlay === "portal" ? "Entering Emora" : "Explore Emora"}>
        {overlay === "portal" ? <>
          <EntranceScene />
          <div className="portal-caption"><span className="portal-caption-kicker">EMORA STUDIO</span><strong>Opening your space</strong></div>
        </> : <>
          <button className="tour-close" onClick={close} aria-label="Close introduction"><X size={19} /></button>
          <div className="tour-visual" key={"art-" + step}>
            <div className="tour-visual-bloom" />
            <TourArtwork step={step} />
            <span className="tour-visual-index">EMORA / 0{step+1}</span>
          </div>
          <div className="tour-main">
            <div className="tour-overline">THE EMORA EXPERIENCE <span>0{step+1} / 0{capabilities.length}</span></div>
            <div className="tour-content" key={`content-${step}`}>
              <div className="section-index"><span /> {capabilities[step].label.toUpperCase()}</div>
              <h2>{capabilities[step].title}</h2>
              <p>{capabilities[step].detail}</p>
              <div className="tour-use"><small>IN PRACTICE</small><p>{capabilities[step].use}</p></div>
            </div>
            <div className="tour-footer">
              <div className="tour-dots" aria-label={`Step ${step+1} of ${capabilities.length}`}>{capabilities.map((c,i) =>
                <button key={c.label} className={step === i ? "current" : ""} onClick={() => setStep(i)} aria-label={`Show ${c.label}`} aria-current={step === i ? "step" : undefined} />)}</div>
              <div className="tour-buttons">
                {step > 0 && <button className="tour-back" onClick={() => setStep(step-1)} aria-label="Previous feature"><ChevronLeft size={18} /></button>}
                {step < capabilities.length - 1 ? <button className="tour-next" onClick={() => setStep(step+1)}>Next <ChevronRight size={17} /></button>
                  : <button className="tour-next" onClick={enter}>Enter studio <ArrowRight size={17} /></button>}
              </div>
            </div>
          </div>
        </>}
      </div>
    </div>}
  </main>;
}
