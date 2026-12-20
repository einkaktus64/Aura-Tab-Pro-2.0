import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { GlassPanel } from './Glass';
import { Logo } from './Logo';

const LINKS = [
  { label: 'Overview', href: '#overview' },
  { label: 'Design', href: '#design' },
  { label: 'Display', href: '#display' },
  { label: 'Performance', href: '#performance' },
  { label: 'AI', href: '#ai' },
  { label: 'Accessories', href: '#accessories' },
  { label: 'Buy', href: '#buy' },
];

/** Floating glass pill navigation — the signature Liquid Glass element.
 * Collapses to a menu capsule on small screens. */
export function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-4">
      <GlassPanel variant="strong" tilt={false} className="mx-auto flex h-14 max-w-6xl items-center gap-4 rounded-full px-5 sm:px-6">
        <a
          href="#overview"
          className="flex items-center gap-2 text-sm font-medium tracking-tight text-white"
          onClick={() => setOpen(false)}
        >
          <Logo size={28} />
          Aura&nbsp;Tab&nbsp;Pro
        </a>

        {/* Desktop links */}
        <ul className="ml-auto hidden items-center gap-5 text-sm text-neutral-400 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="rounded-full px-2 py-1 transition-colors hover:text-white"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Mobile toggle */}
        <button
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          className="ml-auto rounded-full p-1.5 text-neutral-300 md:hidden"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </GlassPanel>

      {/* Mobile menu — opaque capsule floating below the pill */}
      {open && (
        <ul className="mx-auto mt-2 flex max-w-6xl flex-col gap-1 rounded-3xl border border-white/10 bg-black px-5 py-3 text-sm text-neutral-300 md:hidden">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="block rounded-xl px-2 py-2 transition-colors hover:bg-white/5 hover:text-white"
                onClick={() => setOpen(false)}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}