import { useEffect, useState } from 'react';
import { ArrowUpRight, Box, FileText, Github, MessageCircle, Search } from 'lucide-react';

const MODES = [
  { id: '2d', label: '2D Sayt', icon: FileText },
  { id: '3d', label: '3D Xona', icon: Box },
];

function ModeToggle({ mode, onChange, full = false }) {
  return (
    <div
      role="group"
      aria-label="Koʻrinish rejimi"
      className={`inline-flex items-center gap-1 rounded-full border border-slate-800/80 bg-ink-950/70 p-1 backdrop-blur-xl ${
        full ? 'w-full' : ''
      }`}
    >
      {MODES.map((item) => {
        const Icon = item.icon;
        const isActive = mode === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            aria-pressed={isActive}
            className={`flex items-center justify-center gap-2 rounded-full px-3.5 py-1.5 text-2xs font-medium transition duration-200 sm:text-xs ${
              full ? 'flex-1' : ''
            } ${
              isActive
                ? 'bg-slate-100 text-ink-950 shadow-[0_4px_18px_-6px_rgba(0,0,0,0.75)]'
                : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
            }`}
          >
            <Icon
              size={14}
              strokeWidth={1.8}
              className={isActive ? 'text-ink-950' : 'text-slate-400'}
            />
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export default function Header({ mode, onModeChange, onContact, onOpenPalette, onOpenZulmat }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (mode === '3d') return undefined;
    const handleScroll = () => setScrolled(window.scrollY > 10);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [mode]);

  const solid = scrolled || mode === '3d';

  const handleBrandClick = (event) => {
    if (mode === '3d') {
      event.preventDefault();
      onModeChange('2d');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b backdrop-blur-xl transition-colors duration-300 ${
        solid ? 'border-slate-800/70 bg-ink-900/85' : 'border-slate-800/40 bg-ink-900/55'
      }`}
    >
      <div className="container-x">
        <div className="flex h-16 items-center justify-between gap-3 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-6">
          <a
            href="#top"
            onClick={handleBrandClick}
            className="flex min-w-0 items-center gap-2.5"
            aria-label="Revilend.uz — yuqoriga qaytish"
          >
            <span className="relative grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-lg bg-brand-flow bg-[length:220%_220%] font-display text-xs font-bold text-ink-950 shadow-[0_0_24px_-6px_rgba(0,242,254,0.75)] ring-1 ring-white/20 animate-gradient-x sm:h-9 sm:w-9 sm:text-sm">
              R
            </span>
            <span className="truncate font-display text-sm font-semibold tracking-tight text-white sm:text-[15px]">
              Revilend<span className="text-electric">.uz</span>
            </span>
          </a>

          <div className="hidden md:flex md:justify-center">
            <ModeToggle mode={mode} onChange={onModeChange} />
          </div>

          <div className="flex items-center justify-end gap-1.5 sm:gap-2">
            {onOpenZulmat ? (
              <a
                href="/zulmat"
                onClick={(event) => {
                  event.preventDefault();
                  onOpenZulmat();
                }}
                className="hidden h-9 items-center gap-1.5 rounded-lg border border-amber-400/30 bg-amber-400/10 px-2.5 text-[11px] font-medium text-amber-300 transition hover:border-amber-400/60 hover:text-white lg:inline-flex"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                ZULMAT 2.0
              </a>
            ) : null}
            <button
              type="button"
              onClick={onOpenPalette}
              aria-label="Buyruqlar panelini ochish (Ctrl+K)"
              className="hidden h-9 items-center gap-2 rounded-lg border border-slate-800/80 bg-ink-950/60 pl-2.5 pr-1.5 text-[11px] font-medium text-slate-400 transition hover:border-slate-700 hover:text-white sm:inline-flex"
            >
              <Search size={13} />
              <kbd className="rounded border border-slate-700/80 bg-slate-900 px-1 font-mono text-[10px] text-slate-400">
                ⌘K
              </kbd>
            </button>
            <a
              href="https://t.me/revilend"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Telegram profili"
              className="btn-icon btn-icon-sm"
            >
              <MessageCircle size={15} />
            </a>
            <a
              href="https://github.com/revilend"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profili"
              className="btn-icon btn-icon-sm"
            >
              <Github size={15} />
            </a>
            <button
              type="button"
              onClick={onContact}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 text-[12px] font-medium text-ink-950 transition hover:bg-white sm:px-3.5"
            >
              <span className="hidden sm:inline">Bogʻlanish</span>
              <ArrowUpRight size={14} />
            </button>
          </div>
        </div>

        <div className="pb-3 md:hidden">
          <ModeToggle mode={mode} onChange={onModeChange} full />
        </div>
      </div>
    </header>
  );
}
