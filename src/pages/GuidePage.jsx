import React from 'react';
import { Link } from 'react-router-dom';
import { Play, Keyboard, Smartphone, Crosshair, Zap, Shield, TrendingUp, Wrench } from 'lucide-react';
import { ZONES } from '../lib/gameData';

export function GuidePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12 space-y-10">
      <div className="sf-card p-6 sm:p-8 border-skyfx/40 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="sf-title text-[11px] uppercase tracking-[0.22em] text-sky-300">Flight Academy & Strategy</div>
          <h1 className="sf-title text-3xl sm:text-4xl font-extrabold sf-grad">Pilot Guide</h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Master vertical feathering, Hyper-Dash boss timing, and optimal Hangar upgrade sequencing to push past 2,000m across all 4 Sky Zones.
          </p>
        </div>
        <Link to="/play" className="sf-btn px-7 py-3 text-sm">
          <Play className="w-4 h-4 fill-current" /> Launch Now
        </Link>
      </div>

      {/* Controls */}
      <section className="grid md:grid-cols-2 gap-5">
        <div className="sf-card p-6 space-y-3">
          <h2 className="sf-title text-base font-bold text-white flex items-center gap-2">
            <Keyboard className="w-5 h-5 text-sky-300" /> Desktop Controls
          </h2>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
            <li><kbd className="rounded bg-deep border border-line px-2 py-0.5 text-sky-200 font-mono">Space</kbd> / <kbd className="rounded bg-deep border border-line px-2 py-0.5 text-sky-200 font-mono">W</kbd> / <kbd className="rounded bg-deep border border-line px-2 py-0.5 text-sky-200 font-mono">↑</kbd> / Hold Click — Engage upward thrusters</li>
            <li><kbd className="rounded bg-deep border border-line px-2 py-0.5 text-sky-200 font-mono">Shift</kbd> / <kbd className="rounded bg-deep border border-line px-2 py-0.5 text-sky-200 font-mono">E</kbd> — Trigger invincible <strong>Hyper-Dash</strong></li>
            <li><kbd className="rounded bg-deep border border-line px-2 py-0.5 text-sky-200 font-mono">P</kbd> — Pause or resume flight</li>
          </ul>
        </div>
        <div className="sf-card p-6 space-y-3">
          <h2 className="sf-title text-base font-bold text-white flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-purple-300" /> Mobile & Tablet Controls
          </h2>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
            <li><strong>Touch & hold</strong> anywhere on the sky canvas to climb smoothly.</li>
            <li><strong>Release</strong> to glide downward under controlled gravity.</li>
            <li>Tap the glowing <strong>DASH READY</strong> button in the bottom-right corner to shatter barriers or hit a Boss Drone.</li>
          </ul>
        </div>
      </section>

      {/* Boss Strategy */}
      <section className="sf-card border-rose-500/35 p-6 sm:p-7 space-y-4">
        <h2 className="sf-title text-xl font-bold text-white flex items-center gap-2">
          <Crosshair className="w-5 h-5 text-rose-400" /> Sentinel Boss Encounter Breakdown
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          Your first Sentinel Boss Drone arrives at <strong>420m</strong> (and every <strong>450m</strong> after). Regular plasma barriers pause spawning so you can focus strictly on the boss duel.
        </p>
        <div className="grid sm:grid-cols-3 gap-4 text-xs">
          <div className="rounded-xl border border-line bg-deep/80 p-4 space-y-1.5">
            <div className="sf-title text-rose-300 font-bold">1. Read the Telegraph</div>
            <p className="text-slate-400">A dashed crimson line predicts each laser bolt 0.55s before firing. Shift smoothly above or below it.</p>
          </div>
          <div className="rounded-xl border border-line bg-deep/80 p-4 space-y-1.5">
            <div className="sf-title text-sky-300 font-bold">2. Fire Hyper-Dash</div>
            <p className="text-slate-400">Press Shift/E or DASH when ready—your lance automatically strikes the Sentinel for 1 damage and clears nearby beams.</p>
          </div>
          <div className="rounded-xl border border-line bg-deep/80 p-4 space-y-1.5">
            <div className="sf-title text-solar font-bold">3. Claim the Bounty</div>
            <p className="text-slate-400">3 Dash hits shatter the Sentinel for <strong>+80 Sky Shards</strong> plus instant progress toward your Daily Boss Mission.</p>
          </div>
        </div>
      </section>

      {/* Upgrade Order */}
      <section className="sf-card p-6 sm:p-7 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="sf-title text-xl font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-300" /> Recommended Upgrade Priority
          </h2>
          <Link to="/hangar" className="text-xs font-semibold text-sky-300 hover:text-white inline-flex items-center gap-1">
            <Wrench className="w-3.5 h-3.5" /> Open Hangar
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 text-xs sm:text-sm">
          <div className="rounded-xl border border-line bg-deep/75 p-4 space-y-1">
            <div className="font-bold text-white flex items-center gap-1.5"><Zap className="w-4 h-4 text-sky-300" /> 1st: Flux Magnet → LV 3</div>
            <p className="text-slate-400 text-xs">Expands passive crystal pull so you vacuum entire arcs without risking dangerous dives near the floor or ceiling.</p>
          </div>
          <div className="rounded-xl border border-line bg-deep/75 p-4 space-y-1">
            <div className="font-bold text-white flex items-center gap-1.5"><TrendingUp className="w-4 h-4 text-solar" /> 2nd: Shard Amplifier → LV 3+</div>
            <p className="text-slate-400 text-xs">Adds +20% Sky Shards per level on every completed run, accelerating ship unlocks dramatically.</p>
          </div>
          <div className="rounded-xl border border-line bg-deep/75 p-4 space-y-1">
            <div className="font-bold text-white flex items-center gap-1.5"><Shield className="w-4 h-4 text-emerald-300" /> 3rd: Aegis Shield → LV 3 & LV 5</div>
            <p className="text-slate-400 text-xs">Grants extra starting barrier charges at Ranks 3 and 5, turning fatal grazing hits into recoverable shield breaks.</p>
          </div>
          <div className="rounded-xl border border-line bg-deep/75 p-4 space-y-1">
            <div className="font-bold text-white flex items-center gap-1.5"><Crosshair className="w-4 h-4 text-purple-300" /> 4th: Tempest or Aether Phoenix</div>
            <p className="text-slate-400 text-xs">Tempest (-22% Dash CD) excels at boss farming; Aether Phoenix starts with a bonus shield for long leaderboard climbs.</p>
          </div>
        </div>
      </section>

      {/* Sky Zone Cycle */}
      <section className="space-y-3">
        <h2 className="sf-title text-xl font-bold text-white">Sky Zone Cycle</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {ZONES.map((z, idx) => (
            <div key={z.name} className="rounded-xl border border-line bg-hull/85 p-4 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{idx * 320}m – {(idx + 1) * 320}m</div>
              <div className="sf-title text-sm font-bold text-white">{z.name}</div>
              <div className="h-1 w-12 rounded-full mt-2" style={{ backgroundColor: z.accent }} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
