import { GlassPanel } from '../components/Glass';
import { Logo } from '../components/Logo';
import { Reveal } from '../components/Reveal';

const PRICES: { finish: string; price: string }[] = [
  { finish: 'Space Black', price: '$799' },
  { finish: 'Silver', price: '$799' },
  { finish: 'Starlight', price: '$799' },
];

/** Finale — "Your next dimension." plus Buy anchor and footer. */
export function Finale() {
  return (
    <>
      <section id="buy" className="section-anchor relative flex min-h-[70vh] flex-col items-center justify-center px-6 py-24 text-center">
        <div aria-hidden className="ambient-layer" />
        <Reveal>
          <div className="flex flex-col items-center gap-4">
            <Logo size={48} />
            <p className="text-sm font-medium tracking-[0.3em] text-neutral-400 uppercase">
              Buy
            </p>
          </div>
          <h2 className="text-5xl font-semibold tracking-tight text-white sm:text-6xl">
            Your next dimension.
          </h2>
        </Reveal>

        <div className="mt-12 flex w-full max-w-md flex-col gap-3">
          {PRICES.map((p, i) => (
            <Reveal key={p.finish} delay={i * 0.08}>
              <GlassPanel className="flex items-center justify-between gap-6 rounded-2xl px-5 py-4 text-base">
                <span className="text-neutral-400">{p.finish}</span>
                <span className="font-medium text-white">{p.price}</span>
              </GlassPanel>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.3}>
          <a
            href="#overview"
            className="glass-btn mt-12 inline-block rounded-full px-8 py-3 text-sm font-medium text-white"
          >
            Pre-order now
          </a>
        </Reveal>
      </section>

      <footer className="border-t border-white/10 px-6 py-12 text-center text-xs text-neutral-600">
        <p>
          Aura Tab Pro is a fictional product built for this demo. No data, tracking, or network
          calls — everything runs on-device.
        </p>
      </footer>
    </>
  );
}