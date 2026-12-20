import { GlassPanel } from '../components/Glass';
import { Reveal } from '../components/Reveal';

const STATS: { value: string; label: string }[] = [
  { value: '11″', label: 'Tandem OLED' },
  { value: '120 Hz', label: 'ProMotion adaptive' },
  { value: '1,600 nits', label: 'Peak HDR brightness' },
  { value: '100% DCI-P3', label: 'Wide color' },
];

/** Display section — "Every pixel. Extraordinary." */
export function Display() {
  return (
    <section
      id="display"
      className="section-anchor relative flex min-h-[70vh] flex-col items-center justify-center px-6 py-24 text-center"
    >
      <div aria-hidden className="ambient-layer" />
      <Reveal>
        <p className="mb-4 text-sm font-medium tracking-[0.3em] text-neutral-400 uppercase">
          Display
        </p>
        <h2 className="text-4xl font-semibold tracking-tight text-white sm:text-6xl">
          Every pixel. Extraordinary.
        </h2>
        <p className="mt-4 max-w-xl text-base text-neutral-400 sm:text-lg">
          Tandem OLED stacks two emissive layers — one for peak brightness, one for longevity.
          Deeper blacks than LED ever allowed, colors that hold their truth.
        </p>
      </Reveal>

      <div className="mt-12 grid grid-cols-2 gap-4 text-center sm:grid-cols-4 sm:gap-6">
        {STATS.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.08}>
            <GlassPanel className="rounded-3xl px-4 py-5 sm:px-5 sm:py-6">
              <p className="text-3xl font-semibold text-white sm:text-4xl">{s.value}</p>
              <p className="mt-1 text-xs tracking-wide text-neutral-500 uppercase">{s.label}</p>
            </GlassPanel>
          </Reveal>
        ))}
      </div>
    </section>
  );
}