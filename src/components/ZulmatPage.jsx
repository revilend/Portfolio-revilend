import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Clock,
  Cpu,
  Download,
  Gamepad2,
  HardDrive,
  Headphones,
  Languages,
  Lock,
  Monitor,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import ProjectShot from './ProjectShot.jsx';
import { projects } from '../data/projects.js';

const RELEASE_TIMESTAMP = new Date('2026-12-25T00:00:00+05:00').getTime();

function getCountdown() {
  const diff = Math.max(0, RELEASE_TIMESTAMP - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return {
    released: diff === 0,
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

const GALLERY = [
  {
    id: 'level0',
    label: 'Level 0 · Koridor',
    caption: 'Sariq Backrooms koridorlari, fonarik nuri va Bodycam REC interfeysi',
    type: 'projectShot',
  },
  {
    id: 'sector00',
    label: 'SECTOR 00 · Kasseta',
    caption: 'M.E.G. omon qolish plakati va audio log kassetasi',
    src: '/shots/zulmat/sector00.webp',
  },
  {
    id: 'prolog',
    label: 'Home Prolog',
    caption: 'Svet oʻchganidan keyin uy yoʻlagi va BreakerBox qidiruvi',
    src: '/shots/zulmat/prolog.webp',
  },
];

const STORY_STEPS = [
  {
    step: '01',
    title: 'Uydagi uzilish (Home Prolog)',
    text: 'Oddiy kechada kompyuter stolida oʻtirganingizda toʻsatdan elektr oʻchadi. Qorongʻi yoʻlakdan BreakerBox tomon yurasiz, lekin pol sinib sizni boshqa oʻlchamga tortib ketadi.',
  },
  {
    step: '02',
    title: 'Backrooms: Level 0',
    text: 'Nam gilam hidi, miltillovchi lampalar va cheksiz sariq devorlar orasida uygʻonasiz. M.E.G. kassetalarini tinglab, 3 ta elektr shchitini topishingiz kerak.',
  },
  {
    step: '03',
    title: 'Omon qolish va chiqish',
    text: 'Har bir darajada oʻziga xos mavjudotlar (Bacteria, Skin-Stealer, Smiler, Partygoer) bor. Eshiklarni ochib, haqiqiy oʻtish yoʻlaklari orqali tirik chiqishga harakat qilasiz.',
  },
];

const LEVELS = [
  { code: '00', name: 'Home Prolog', note: 'Svet oʻchishi, yoʻlak va 3D noclip' },
  { code: '01', name: 'Level 0', note: 'Sariq koridorlar, Bacteria AI va kassetalar' },
  { code: '02', name: 'Level 1 – 5', note: 'Skin-Stealer, bugʻ trubalari va Smiler' },
  { code: '03', name: 'Level Fun', note: 'Partygoer xavfi va yashirin chiqishlar' },
  { code: '04', name: 'Level 37', note: 'Poolrooms hovuzlari va yuqori galereya' },
  { code: '05', name: 'Winter Special', note: 'Qishki maxsus daraja va Yovuz Qorbobo' },
];

const FEATURES = [
  {
    icon: Gamepad2,
    title: 'Home Prolog va 3D Noclip',
    body: 'Kompyuter stolida svet oʻchishi, qorongʻi koridor, BreakerBox va pol sinib toʻgʻridan-toʻgʻri Level 0 ga qulash.',
  },
  {
    icon: ShieldCheck,
    title: 'Realistik Eshikli Oʻtishlar',
    body: 'Darajalar oʻrtasida toʻsatdan teleport emas — eshikni ochib, keyingi yoʻlakka oʻz oyogʻingiz bilan yurib oʻtasiz.',
  },
  {
    icon: Headphones,
    title: '60+ Audio va 8 Tilli Subtitr',
    body: 'M.E.G. kassetalar, qadam va muhit ovozlari hamda 8 tilda (UZ, EN, RU, TR va b.) sinxron subtitr tizimi.',
  },
  {
    icon: Smartphone,
    title: '4 GB RAM uchun optimizatsiya',
    body: 'Godot 4.8 Mobile (Vulkan) va Jolt Physics asosida Redmi Note 5 darajasidagi telefonlarda ham 45–60 FPS nishoni.',
  },
];

const SPECS = [
  { icon: Smartphone, label: 'Android', value: 'Android 8.0+ · 4 GB RAM (APK)' },
  { icon: Monitor, label: 'Kompyuter', value: 'Windows x64 (rejalashtirilgan)' },
  { icon: Cpu, label: 'Dvigatel', value: 'Godot 4.8 · Vulkan Mobile' },
  { icon: Languages, label: 'Tillar', value: 'UZ, EN, RU, TR, ES, PT, DE, ID' },
];

export default function ZulmatPage({ onBackToHome }) {
  const zulmat = projects.find((item) => item.id === 'zulmat');
  const [countdown, setCountdown] = useState(getCountdown);
  const [activeShot, setActiveShot] = useState('level0');

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(getCountdown());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const currentShot = GALLERY.find((item) => item.id === activeShot) ?? GALLERY[0];

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-ink-950 text-slate-300">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/2 h-[540px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(245,158,11,0.14),rgba(245,158,11,0.04)_55%,transparent)]" />
        <div className="absolute bottom-[-15%] right-[-10%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(closest-side,rgba(0,242,254,0.12),rgba(0,242,254,0.04)_55%,transparent)]" />
        <div className="absolute inset-0 opacity-[0.12] [background-image:radial-gradient(rgba(148,163,184,0.45)_0.6px,transparent_0.6px)] [background-size:24px_24px]" />
      </div>

      <header className="sticky top-0 z-40 border-b border-slate-800/70 bg-ink-900/85 backdrop-blur-xl">
        <div className="container-x flex h-16 items-center justify-between gap-4">
          <a
            href="/"
            onClick={(event) => {
              event.preventDefault();
              onBackToHome();
            }}
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-300 transition hover:text-white"
          >
            <ArrowLeft size={15} />
            Revilend<span className="text-electric">.uz</span>
          </a>

          <div className="flex items-center gap-2">
            <span className="hidden rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-1 font-mono text-2xs uppercase tracking-tag text-amber-300 sm:inline-flex">
              REC · 25.12.2026
            </span>
            <a
              href="https://instagram.com/revilend.studios"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline btn-sm"
            >
              @revilend.studios
              <ArrowUpRight size={13} />
            </a>
          </div>
        </div>
      </header>

      <main className="container-x py-10 sm:py-16">
        <section className="mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1 font-mono text-2xs uppercase tracking-label text-amber-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" />
            REVILEND STUDIOS · 3D SURVIVAL HORROR
          </div>

          <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-white sm:text-6xl">
            ZULMAT <span className="text-gradient">2.0</span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Backrooms olamida omon qolish — toʻliq telefonda (Godot 4.8 + Blender 5.3) yaratilgan
            oflayn, reklamasiz va bepul 3D qoʻrqinchli oʻyin.
          </p>

          <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-slate-800/80 bg-[linear-gradient(160deg,rgba(15,23,42,0.86),rgba(5,7,13,0.96))] p-5 shadow-panel backdrop-blur-xl sm:p-6">
            <div className="flex items-center justify-center gap-2 font-mono text-2xs uppercase tracking-label text-amber-300">
              <Clock size={13} />
              <span>
                {countdown.released
                  ? 'RELIZ CHIQDI · YUKLAB OLISH OCHIQ'
                  : 'YUKLAB OLISH OCHILISHIGACHA QOLDI · 25.12.2026'}
              </span>
            </div>

            {!countdown.released ? (
              <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-3">
                {[
                  { value: countdown.days, label: 'Kun', accent: 'text-electric' },
                  { value: countdown.hours, label: 'Soat', accent: 'text-electric' },
                  { value: countdown.minutes, label: 'Daqiqa', accent: 'text-electric' },
                  { value: countdown.seconds, label: 'Soniya', accent: 'text-amber-300' },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-xl border border-slate-800/90 bg-ink-950/90 py-3"
                  >
                    <div className={`font-mono text-2xl font-bold sm:text-3xl ${unit.accent}`}>
                      {unit.value}
                    </div>
                    <div className="mt-1 font-mono text-2xs uppercase tracking-tag text-slate-400">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              {countdown.released ? (
                <a
                  href="https://revilendstudios.itch.io"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary flex-1 justify-center"
                >
                  <Download size={16} />
                  APK yuklab olish (Bepul)
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="inline-flex flex-1 cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/90 px-5 py-3 text-sm font-medium text-slate-400"
                >
                  <Lock size={15} className="text-amber-300" />
                  Yuklab olish 25-dekabrda ochiladi
                </button>
              )}

              <a
                href="https://instagram.com/revilend.studios"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary justify-center"
              >
                @revilend.studios
                <ArrowUpRight size={15} />
              </a>
            </div>

            <p className="mt-3 text-xs text-slate-400">
              100% bepul · Reklamasiz · Oflayn APK (Android 8.0+) va Windows PC
            </p>
          </div>
        </section>

        <section className="mx-auto mt-12 max-w-5xl">
          <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
            {GALLERY.map((tab) => {
              const active = tab.id === activeShot;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveShot(tab.id)}
                  className={`rounded-full px-3.5 py-1.5 font-mono text-2xs uppercase tracking-tag transition ${
                    active
                      ? 'border border-electric/50 bg-electric/15 text-white'
                      : 'border border-slate-800 bg-ink-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-800/80 bg-ink-900/70 p-2 shadow-panel">
            {currentShot.type === 'projectShot' && zulmat ? (
              <ProjectShot project={zulmat} eager />
            ) : (
              <img
                src={currentShot.src}
                alt={currentShot.caption}
                className="aspect-video w-full rounded-xl object-cover"
                loading="lazy"
              />
            )}
          </div>
          <p className="mt-3 text-center font-mono text-2xs uppercase tracking-label text-slate-400">
            {currentShot.caption}
          </p>
        </section>

        <section className="mx-auto mt-14 max-w-5xl">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-xl font-semibold text-white sm:text-2xl">
              Oʻyin haqida
            </h2>
            <span className="font-mono text-2xs uppercase tracking-label text-amber-300">
              Syujet va Maqsad
            </span>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {STORY_STEPS.map((item) => (
              <article key={item.step} className="card p-5">
                <span className="font-mono text-xs font-semibold text-electric">{item.step}</span>
                <h3 className="mt-2 font-display text-base font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto mt-14 max-w-5xl">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-xl font-semibold text-white sm:text-2xl">
              Asosiy imkoniyatlar
            </h2>
            <span className="font-mono text-2xs uppercase tracking-label text-slate-400">
              Godot 4.8 Mobile
            </span>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="card p-5">
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-electric/25 bg-electric/10 text-electric">
                    <Icon size={17} />
                  </div>
                  <h3 className="mt-3.5 font-display text-base font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{item.body}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="mx-auto mt-12 max-w-5xl">
          <h2 className="font-display text-xl font-semibold text-white sm:text-2xl">
            Darajalar tarkibi
          </h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {LEVELS.map((lvl) => (
              <div
                key={lvl.code}
                className="rounded-xl border border-slate-800/80 bg-ink-900/60 p-4 transition hover:border-slate-700"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-2xs uppercase tracking-label text-amber-300">
                    SECTOR {lvl.code}
                  </span>
                  <HardDrive size={13} className="text-slate-500" />
                </div>
                <p className="mt-2 font-display text-base font-semibold text-white">{lvl.name}</p>
                <p className="mt-1 text-xs text-slate-400">{lvl.note}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto mt-12 max-w-5xl">
          <div className="glass rounded-2xl p-6 sm:p-8">
            <h2 className="font-display text-lg font-semibold text-white">
              Texnik talablar va maʼlumot
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {SPECS.map((spec) => {
                const Icon = spec.icon;
                return (
                  <div
                    key={spec.label}
                    className="rounded-xl border border-slate-800/80 bg-ink-950/60 p-4"
                  >
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Icon size={14} className="text-electric" />
                      <span>{spec.label}</span>
                    </div>
                    <p className="mt-2 font-mono text-xs font-medium text-white">{spec.value}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80 pt-5">
              <div className="flex flex-wrap gap-2">
                {['Godot 4.8', 'Blender 5.3', 'Jolt Physics', 'Bepul', 'Reklamasiz'].map((tag) => (
                  <span key={tag} className="chip">
                    {tag}
                  </span>
                ))}
              </div>
              <button type="button" onClick={onBackToHome} className="btn-outline btn-sm">
                <ArrowLeft size={14} />
                Barcha loyihalar
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
