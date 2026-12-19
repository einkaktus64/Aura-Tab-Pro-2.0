import { useState } from 'react';
import { Menu, X } from 'lucide-react';

const LINKS = [
  { label: 'Overview', href: '#overview' },
  { label: 'Design', href: '#design' },
  { label: 'Display', href: '#display' },
  { label: 'Performance', href: '#performance' },
  { label: 'AI', href: '#ai' },
  { label: 'Accessories', href: '#accessories' },
  { label: 'Buy', href: '#buy' },
];

/** Fixed, blur-backed top navigation. Collapses to a menu on small screens. */
export function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-black/70 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-6">
        <a
          href="#overview"
          className="flex items-center gap-2 text-sm font-medium tracking-tight text-white"
          onClick={() => setOpen(false)}
        >
          <span className="inline-block h-2 w-2 rounded-full bg-gradient-to-br from-indigo-400 to-fuchsia-500" />
          Aura&nbsp;Tab&nbsp;Pro
        </a>

        {/* Desktop links */}
        <ul className="ml-auto hidden items-center gap-6 text-sm text-neutral-400 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="transition-colors hover:text-white"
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
          className="ml-auto text-neutral-300 md:hidden"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {/* Mobile dropdown */}
      {open && (
        <ul className="flex flex-col gap-1 border-t border-white/5 bg-black/90 px-6 pb-4 pt-2 text-sm text-neutral-300 md:hidden">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="block rounded-lg px-2 py-2 transition-colors hover:bg-white/5 hover:text-white"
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