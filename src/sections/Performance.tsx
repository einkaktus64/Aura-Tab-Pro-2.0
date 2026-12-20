import { GlassPanel } from '../components/Glass';
import { Reveal } from '../components/Reveal';

const FEATURES: { title: string; body: string }[] = [
  {
    title: 'Aura X1 silicon',
    body: 'A 9-core processor built on a 3 nm process. Two performance cores run at 4.5 GHz; six efficiency cores sip power so the Tab stays cool in your lap.',
  },
  {
    title: '16 GB unified memory',
    body: 'One pool, zero copies. The GPU, NPU, and CPU all read the same memory — every app opens instantly and every video call stays sharp.',
  },
  {
    title: 'All-day battery',
    body: 'An 8,900 mAh cell with adaptive voltage. 18 hours of streaming, 14 hours of stylus work — and it wakes faster than you can unlock it.',
  },
];

/** Performance section — "Power without compromise." */
export function Performance() {
  return (
    <section
      id="performance"
      className="section-anchor relative px-6 py-24 sm:py-32"
    >
      <div aria-hidden className="ambient-layer" />
      <div className="mx-auto max-w-3xl">
        <Reveal>
          <p className="mb-4 text-sm font-medium tracking-[0.3em] text-neutral-400 uppercase">
            Performance
          </p>
          <h2 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Power without compromise.
          </h2>
        </Reveal>

        <div className="mt-10 flex flex-col gap-10">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.1}>
              <GlassPanel className="rounded-3xl p-6 sm:p-8">
                <h3 className="text-xl font-medium text-white sm:text-2xl">{f.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-neutral-400">{f.body}</p>
              </GlassPanel>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}