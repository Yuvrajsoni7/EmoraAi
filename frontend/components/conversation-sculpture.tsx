"use client";

import { useRef, type PointerEvent } from "react";

/** Decorative, layered glass conversation forms for the workspace. */
export function ConversationSculpture() {
  const scene = useRef<HTMLDivElement>(null);
  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    scene.current?.style.setProperty("--tilt-x", `${(event.clientY - rect.top - rect.height / 2) / rect.height * -15}deg`);
    scene.current?.style.setProperty("--tilt-y", `${(event.clientX - rect.left - rect.width / 2) / rect.width * 20}deg`);
  }
  function reset() {
    scene.current?.style.setProperty("--tilt-x", "0deg");
    scene.current?.style.setProperty("--tilt-y", "0deg");
  }
  return <div className="conversation-sculpture" aria-hidden="true" onPointerMove={tilt} onPointerLeave={reset}>
    <div className="sculpture-light" />
    <div className="sculpture-shadow" />
    <div className="sculpture-scene" ref={scene}>
      <div className="glass-bubble bubble-back">
        <span className="bubble-tail" /><span className="bubble-line" /><span className="bubble-line short" />
      </div>
      <div className="glass-bubble bubble-front">
        <span className="bubble-tail" />
        <div className="bubble-dots"><i /><i /><i /></div>
      </div>
      <span className="glass-pearl pearl-one" /><span className="glass-pearl pearl-two" />
      <span className="sculpture-spark spark-one">✦</span><span className="sculpture-spark spark-two">✧</span>
    </div>
  </div>;
}
