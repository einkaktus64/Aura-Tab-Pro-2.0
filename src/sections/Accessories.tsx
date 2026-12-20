import { GlassPanel } from '../components/Glass';
import { Reveal } from '../components/Reveal';

const ITEMS: { name: string; blurb: string }[] = [
  {
    name: 'Aura Pencil Pro',
    blurb: 'Pressure, tilt, and haptic feedback — a stylus that feels like ink on glass.',
  },
  {
    name: 'Aura Smart Cover',
    blurb: 'Wakes the Tab, sleeps the Tab. Nothing else to think about.',
  },
];

/** Accessories section — quiet, product-led. */
export function Accessories() {
  return (
    <section id="accessories" className="section-anchor relative px-6 py-24 sm:py-32">
      <div aria-hidden className="ambient-layer" />
      <div className="mx-auto max-w-3xl">
        <Reveal>
          <p className="mb-4 text-sm font-medium tracking-[0.3em] text-neutral-400 uppercase">
            Accessories
          </p>
          <h2 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Made to disappear.
          </h2>
        </Reveal>

        <div className="mt-10 flex flex-col gap-8">
          {ITEMS.map((item, i) => (
            <Reveal key={item.name} delay={i * 0.1}>
              <GlassPanel className="rounded-3xl p-5 sm:p-6">
                <h3 className="text-lg font-medium text-white sm:text-xl">{item.name}</h3>
                <p className="mt-1 text-base leading-relaxed text-neutral-400">{item.blurb}</p>
              </GlassPanel>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}