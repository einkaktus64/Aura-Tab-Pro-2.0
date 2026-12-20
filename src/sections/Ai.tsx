import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { GlassPanel } from '../components/Glass';
import { Reveal } from '../components/Reveal';

const LINES = [
  'Summarize the meeting notes from Tuesday.',
  'Draft a reply — polite, but firm about the deadline.',
  'Translate this paragraph into Japanese.',
  'Turn these bullet points into a presentation outline.',
];

/** Typing mockup: cycles through prompts, "types" them character by character. */
function Typewriter() {
  const reduced = useReducedMotion();
  const [line, setLine] = useState(0);
  const [typed, setTyped] = useState(0);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (reduced) {
      setTyped(LINES[0].length);
      return;
    }
    const target = LINES[line].length;
    if (typed < target) {
      timer.current = window.setTimeout(() => setTyped((n) => Math.min(n + 1, target)), 38);
      return () => {
        if (timer.current) window.clearTimeout(timer.current);
      };
    }
    // Finished this line; pause, then move to the next.
    timer.current = window.setTimeout(() => {
      setTyped(0);
      setLine((n) => (n + 1) % LINES.length);
    }, 2400);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [line, typed, reduced]);

  const text = LINES[line].slice(0, typed);
  const done = typed === LINES[line].length;

  return (
    <GlassPanel className="mx-auto w-full max-w-xl rounded-3xl p-6 text-left">
      <div className="mb-4 flex items-center gap-2 text-xs text-neutral-500">
        <span className="inline-block h-2 w-2 rounded-full bg-emerald-400/80" />
        Aura Intelligence — on-device
      </div>
      <p className="min-h-[3rem] font-mono text-sm text-neutral-200 sm:text-base">
        {text}
        {!done && (
          <span className="ml-0.5 inline-block h-[1.1em] w-[2px] animate-pulse bg-neutral-300 align-middle" />
        )}
      </p>
    </GlassPanel>
  );
}

/** AI section — "Intelligence, built in." Frontend-only mockup, nothing leaves the device. */
export function Ai() {
  return (
    <section id="ai" className="section-anchor relative px-6 py-24 sm:py-32">
      <div aria-hidden className="ambient-layer" />
      <div className="mx-auto max-w-3xl text-center">
        <Reveal>
          <p className="mb-4 text-sm font-medium tracking-[0.3em] text-neutral-400 uppercase">
            Intelligence
          </p>
          <h2 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Intelligence, built in.
          </h2>
          <p className="mt-4 text-base text-neutral-400 sm:text-lg">
            A neural engine that runs beside the display, the camera, and the microphone — all at
            once. Summaries, translations, and drafts appear while you type. Your words never leave
            the Tab.
          </p>
        </Reveal>

        <div className="mt-12">
          <Reveal delay={0.1}>
            <Typewriter />
          </Reveal>
        </div>
      </div>
    </section>
  );
}