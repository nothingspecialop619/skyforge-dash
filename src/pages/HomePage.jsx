import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Play, Wrench, BookOpen, Shield, Zap, Sparkles, Crosshair, Trophy, Flame, CheckCircle2, ChevronRight } from 'lucide-react';
import { ZONES, SHIPS, DAILY_MISSIONS } from '../lib/gameData';
import { loadSave } from '../lib/storage';

const FEATURES = [
  { icon: Zap, title: 'Hyper-Dash Shatter', desc: 'Tear straight through neon plasma barriers and unleash a plasma lance that damages Sentinel Boss Drones.', tone: 'text-sky-300' },
  { icon: Crosshair, title: 'Sentinel Boss Fights', desc: 'Every 420–450m a rogue Sentinel Drone locks onto your lane with telegraphed laser beams. Time your Dash to shatter it for +80 Shards.', tone: 'text-rose-300' },
  { icon: Shield, title: 'Upgrades & 3 Ships', desc: 'Spend earned Sky Shards in the Hangar to unlock Valkyrie, Tempest, and Aether Phoenix plus 4 permanent stat tracks.', tone: 'text-emerald-300' },
  { icon: Sparkles, title: '6 Free Exhaust Trails', desc: 'Customize your jet plume from Ion Cyan to Starlight Prism. Zero cash shops, zero paywalls, zero login required.', tone: 'text-purple-300' },
];

const FAQS = [
  { q: 'Is Skyforge Dash really 100% free with no login?', a: 'Yes. Every ship, exhaust trail, and Hangar upgrade is unlocked purely with Sky Shards earned during flights and daily missions. Your progress saves automatically in your browser.' },
  { q: 'How do I defeat the Sentinel Boss Drone?', a: 'Watch the red dashed telegraph line to dodge incoming beams, then tap Shift, E, or the on-screen DASH button while the boss is on screen. Each Hyper-Dash deals 1 damage to its core—3 hits shatters the boss for +80 Shards.' },
  { q: 'Which Hangar upgrade should I buy first?', a: 'Players climbing past 500m usually prioritize Flux Magnet (pulls missed shard arcs automatically) and Shard Amplifier (+20% bonus Shards per rank), then Aegis Shield for extra starting barriers at Ranks 3 and 5.' },
  { q: 'Can I play on mobile or tablet?', a: 'Yes. Touch and hold anywhere on the flight canvas to thrust upward, release to descend, and tap the glowing DASH button in the bottom-right corner to trigger Hyper-Dash.' },
];

export function HomePage() {
  const save = useMemo(() => loadSave(), []);
  const activeShip = SHIPS.find((s) => s.id === save.selectedShip) || SHIPS[0];
  const readyMissions = DAILY_MISSIONS.filter(
    (m) => (save[m.metric] || 0) >= m.target && !(save.claimedMissions || []).includes(m.id)
  ).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12 space-y-16">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-skyfx/35 bg-hull/85 p-6 sm:p-10 lg:p-14 shadow-2xl">
        <div className="pointer-events-none absolute -top-28 -right-24 h-80 w-80 rounded-full bg-purple-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-sky-500/20 blur-3xl" />

        <div className="relative grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-skyfx/40 bg-skyfx/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-sky-200">
              <Flame className="w-3.5 h-3.5 text-solar" /> 60FPS Sci-Fi Boss Runner • Free Global Play
            </div>
            <h1 className="sf-title text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.08] tracking-tight">
              <span className="sf-grad">SKYFORGE DASH</span>
            </h1>
            <p className="max-w-xl text-sm sm:text-base text-slate-300 leading-relaxed">
              Pilot high-tech interceptors across 4 parallax sky zones, shatter plasma barriers with <strong>Hyper-Dash</strong>, take down rogue <strong>Sentinel Boss Drones</strong>, and upgrade your fleet using free earned Sky Shards.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link to="/play" className="sf-btn px-8 py-3.5 text-sm sm:text-base">
                <Play className="w-4 h-4 fill-current" /> Launch Flight
              </Link>
              <Link to="/hangar" className="sf-ghost px-6 py-3.5 text-sm relative">
                <Wrench className="w-4 h-4" /> Hangar & Upgrades
                {readyMissions > 0 && (
                  <span className="ml-1 rounded-full bg-solar px-2 py-0.5 text-[10px] font-extrabold text-deep">
                    {readyMissions}
                  </span>
                )}
              </Link>
              <Link to="/guide" className="inline-flex items-center gap-1.5 rounded-xl px-4 py-3 text-sm font-medium text-slate-300 hover:text-sky-200 transition">
                <BookOpen className="w-4 h-4" /> Pilot Guide
              </Link>
            </div>
          </div>

          {/* Live Pilot Stats Card */}
          <div className="lg:col-span-5">
            <div className="sf-card border-skyfx/40 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="sf-title text-xs uppercase tracking-widest text-sky-300">Pilot Telemetry</span>
                <span className="rounded-full bg-emerald-500/15 border border-emerald-400/35 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-200">
                  Local Auto-Save
                </span>
              </div>

              {/* Ship Preview SVG */}
              <div className="flex items-center justify-between rounded-2xl border border-line bg-deep/85 p-4">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-slate-400">Active Craft</div>
                  <div className="sf-title text-lg font-bold text-white mt-0.5">{activeShip.name}</div>
                  <div className="text-xs text-sky-300 mt-1">{activeShip.perk}</div>
                </div>
                <svg viewBox="-40 -32 84 64" className="w-24 h-16 shrink-0" aria-label={activeShip.name}>
                  <polygon points="-22,-4 -4,-22 14,-6" fill={activeShip.wingColor} />
                  <polygon points="-22,4 -4,22 14,6" fill={activeShip.wingColor} />
                  <polygon points="30,0 -10,-12 -26,-7 -26,7 -10,12" fill={activeShip.hullColor} stroke="#FFFFFF" strokeWidth="1.8" />
                  <ellipse cx="6" cy="0" rx="10" ry="5" fill={activeShip.cockpit} />
                  <polygon points="-27,-5 -40,0 -27,5" fill="#7DD3FC" opacity="0.85" />
                </svg>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-xl border border-line bg-deep/70 p-3">
                  <div className="text-[10px] uppercase text-slate-400">Best Run</div>
                  <div className="sf-title text-base sm:text-lg font-bold text-white mt-0.5">{save.bestDistance}m</div>
                </div>
                <div className="rounded-xl border border-skyfx/35 bg-sky-950/35 p-3">
                  <div className="text-[10px] uppercase text-sky-300">Shards</div>
                  <div className="sf-title text-base sm:text-lg font-bold text-sky-200 mt-0.5">◆ {save.shards}</div>
                </div>
                <div className="rounded-xl border border-rose-500/35 bg-rose-950/30 p-3">
                  <div className="text-[10px] uppercase text-rose-300">Bosses</div>
                  <div className="sf-title text-base sm:text-lg font-bold text-rose-200 mt-0.5">{save.totalBosses}</div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-1 border-t border-line/70">
                <span>{save.totalRuns} total flights logged</span>
                <Link to="/hangar" className="inline-flex items-center gap-0.5 font-semibold text-sky-300 hover:text-white">
                  Open Hangar <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Gameplay Systems */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="sf-title text-xs uppercase tracking-[0.22em] text-sky-300">Built For High-Score Mastery</div>
            <h2 className="sf-title text-2xl sm:text-3xl font-bold text-white mt-1">Flagship Arcade Systems</h2>
          </div>
          <Link to="/guide" className="text-xs font-semibold text-sky-300 hover:text-white inline-flex items-center gap-1">
            Read Full Pilot Guide <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map(({ icon: Icon, title, desc, tone }) => (
            <div key={title} className="sf-card p-5 space-y-3 hover:border-skyfx/45 transition">
              <div className={`w-10 h-10 rounded-xl bg-deep border border-line flex items-center justify-center ${tone}`}>
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="sf-title text-sm font-bold text-white">{title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4 Parallax Sky Zones */}
      <section className="space-y-6">
        <div>
          <div className="sf-title text-xs uppercase tracking-[0.22em] text-purple-300">Dynamic World Rotation</div>
          <h2 className="sf-title text-2xl sm:text-3xl font-bold text-white mt-1">4 Atmospheric Sky Zones</h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">Every 320m shifts your skyline, lighting, and parallax monoliths into a brand-new sector.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ZONES.map((z, idx) => (
            <div
              key={z.name}
              className="rounded-2xl border border-line overflow-hidden shadow-lg hover:-translate-y-0.5 transition"
              style={{ background: `linear-gradient(160deg, ${z.top} 0%, ${z.mid} 55%, ${z.bot} 100%)` }}
            >
              <div className="p-5 space-y-3 min-h-[148px] flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-deep/65 border border-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-200">
                    Zone 0{idx + 1}
                  </span>
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: z.accent, boxShadow: `0 0 12px ${z.accent}` }} />
                </div>
                <div>
                  <h3 className="sf-title text-base font-bold text-white drop-shadow">{z.name}</h3>
                  <div className="text-[11px] text-slate-200/85 mt-1">Unlocks at {idx * 320}m cycle</div>
                </div>
              </div>
              <div className="h-1.5 w-full" style={{ backgroundColor: z.accent }} />
            </div>
          ))}
        </div>
      </section>

      {/* Boss Spotlight + Ships */}
      <section className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 sf-card border-rose-500/35 p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 border border-rose-400/40 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-rose-200">
              <Crosshair className="w-3.5 h-3.5" /> Encounter Every 420m
            </span>
            <h2 className="sf-title text-2xl font-bold text-white">Sentinel Boss Drones</h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Standard barriers clear when a Sentinel enters your sector. Watch the dashed crimson laser telegraph, weave safely between blasts, and trigger <strong>Hyper-Dash</strong> three times to shatter its core for a massive <strong>+80 Sky Shard</strong> bounty.
            </p>
            <ul className="space-y-1.5 text-xs text-slate-300 pt-1">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> Dash cleanly slices through active boss beams</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> Each shatter counts toward your Daily Boss Mission (+220 Shards)</li>
            </ul>
          </div>
          <div>
            <Link to="/play" className="sf-btn px-6 py-2.5 text-xs sm:text-sm">
              <Play className="w-4 h-4 fill-current" /> Challenge First Boss
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 sf-card p-6 sm:p-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="sf-title text-xl font-bold text-white">Hangar Fleet</h2>
            <Link to="/hangar" className="text-xs font-semibold text-sky-300 hover:text-white">Manage All →</Link>
          </div>
          <div className="space-y-3">
            {SHIPS.map((s) => {
              const owned = (save.unlockedShips || ['valkyrie']).includes(s.id);
              return (
                <div key={s.id} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-deep/75 p-3.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <svg viewBox="-36 -28 74 56" className="w-14 h-11 shrink-0" aria-hidden="true">
                      <polygon points="-22,-4 -4,-22 14,-6" fill={s.wingColor} />
                      <polygon points="-22,4 -4,22 14,6" fill={s.wingColor} />
                      <polygon points="30,0 -10,-12 -26,-7 -26,7 -10,12" fill={s.hullColor} stroke="#FFFFFF" strokeWidth="1.5" />
                      <ellipse cx="6" cy="0" rx="10" ry="5" fill={s.cockpit} />
                    </svg>
                    <div className="min-w-0">
                      <div className="sf-title text-xs sm:text-sm font-bold text-white truncate">{s.name}</div>
                      <div className="text-[11px] text-slate-400 truncate">{s.perk}</div>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold ${owned ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/35' : 'bg-sky-950/70 text-sky-200 border border-skyfx/35'}`}>
                    {owned ? 'Owned' : `◆ ${s.cost}`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="space-y-5">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-solar" />
          <h2 className="sf-title text-2xl font-bold text-white">Frequently Asked Questions</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {FAQS.map((item) => (
            <div key={item.q} className="sf-card p-5 space-y-2">
              <h3 className="text-sm font-semibold text-white">{item.q}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
