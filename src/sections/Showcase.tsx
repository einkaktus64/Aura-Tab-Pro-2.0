import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ThreeScene } from '../components/ThreeScene';
import { GlassButton, GlassPanel } from '../components/Glass';
import { Logo } from '../components/Logo';
import { FINISHES, type FinishId } from '../finishes';

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/**
 * The sticky 3D showcase. A 300vh container scrolls past a pinned full-screen
 * canvas; scroll progress (0..2) drives three overlay stages:
 *   0.0–0.9  hero headline
 *   0.5–1.6  design + finish selector
 *   1.3–2.0  exploded view (real GLB parts)
 */
export function Showcase() {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [finish, setFinish] = useState<FinishId>('space-black');
  const reduced = useReducedMotion() ?? false;

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const p = clamp((-rect.top / scrollable) * 2, 0, 2);
      setProgress((prev) => (Math.abs(prev - p) > 0.0004 ? p : prev));
    };
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        update();
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const heroOp = clamp(1 - progress / 0.45);
  const designOp = clamp((progress - 0.5) / 0.3) * clamp(1 - (progress - 1.15) / 0.3);
  const explodeOp = clamp((progress - 1.3) / 0.3);
  const explode = clamp((progress - 1.45) / 0.55);

  return (
    <div id="overview" ref={ref} className="relative h-[300vh]">
      {/* Anchor so the nav's #design link lands on the finish-selector stage */}
      <div id="design" className="section-anchor absolute" style={{ top: '20%' }} />

      <div className="sticky top-0 h-screen overflow-hidden">
        <ThreeScene finish={finish} explode={explode} autoRotate={!reduced} reduced={reduced} />

        {/* Hero */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center gap-3 px-6 pt-28 text-center"
          style={{ opacity: heroOp }}
          aria-hidden={heroOp < 0.05}
        >
          <Logo size={52} />
          <p className="text-sm font-medium tracking-[0.3em] text-neutral-400 uppercase">
            Aura Tab Pro
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-6xl">
            Power. Beyond the ordinary.
          </h1>
          <p className="max-w-md text-base text-neutral-400 sm:text-lg">
            An 11-inch Tandem OLED display, machined aluminum body, and intelligence built in.
          </p>
        </div>

        {/* Design + finish selector */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-10 flex flex-col items-center gap-6 px-6 text-center"
          style={{ opacity: designOp }}
          aria-hidden={designOp < 0.05}
        >
          <GlassPanel className="pointer-events-auto rounded-3xl px-6 py-4">
            <p className="mb-3 text-sm font-medium tracking-[0.2em] text-neutral-400 uppercase">
              Pick your finish
            </p>
            <div className="flex gap-4">
              {FINISHES.map((f) => (
                <GlassButton
                  key={f.id}
                  type="button"
                  onClick={() => setFinish(f.id)}
                  aria-label={f.label}
                  aria-pressed={finish === f.id}
                  className={`group flex flex-col items-center gap-2 rounded-3xl px-4 py-2.5 ${
                    finish === f.id ? 'text-white' : 'text-neutral-500 hover:text-neutral-300'
                  }`}
                >
                  <span
                    className="h-9 w-9 rounded-full border border-white/15 shadow-lg"
                    style={{
                      background: f.swatch,
                      outline: finish === f.id ? '2px solid rgba(255,255,255,0.55)' : 'none',
                      outlineOffset: '3px',
                    }}
                  />
                  <span className="text-xs tracking-wide">{f.label}</span>
                </GlassButton>
              ))}
            </div>
          </GlassPanel>
          <p className="max-w-md text-sm text-neutral-500">
            Space Black, Silver, or Starlight — each finish changes the model you see above.
          </p>
        </div>

        {/* Exploded view caption */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center gap-3 px-6 pt-28 text-center"
          style={{ opacity: explodeOp }}
          aria-hidden={explodeOp < 0.05}
        >
          <p className="text-sm font-medium tracking-[0.3em] text-neutral-400 uppercase">
            Inside the Tab
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Every part. Nothing hidden.
          </h2>
          <p className="max-w-md text-base text-neutral-400">
            Thirty machined pieces — cover glass, camera modules, rear glass strip, RGB fan, stylus —
            pulled apart in the very geometry that ships.
          </p>
        </div>
      </div>
    </div>
  );
}