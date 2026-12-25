import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Wrench, Check, Lock, Sparkles, Shield, Zap, Magnet, TrendingUp, Target } from 'lucide-react';
import { SHIPS, TRAILS, UPGRADES, DAILY_MISSIONS } from '../lib/gameData';
import { loadSave, writeSave, upgradeCost } from '../lib/storage';
import { playSfx } from '../lib/sound';

const UP_ICON = { shield: Shield, magnet: Magnet, dash: Zap, value: TrendingUp };

export function HangarPage() {
  const [save, setSave] = useState(() => loadSave());
  const [toast, setToast] = useState('');

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 2200);
  };

  const persist = (next) => {
    writeSave(next);
    setSave(next);
  };

  const buyUpgrade = (up) => {
    const level = save.upgrades?.[up.id] || 1;
    if (level >= up.max) return;
    const cost = upgradeCost(up.baseCost, level);
    if (save.shards < cost) {
      flash(`Need ${cost - save.shards} more Sky Shards`);
      return;
    }
    persist({
      ...save,
      shards: save.shards - cost,
      upgrades: { ...save.upgrades, [up.id]: level + 1 },
    });
    playSfx('dash', true);
    flash(`${up.name} upgraded to Rank ${level + 1}!`);
  };

  const handleShip = (ship) => {
    const owned = (save.unlockedShips || ['valkyrie']).includes(ship.id);
    if (owned) {
      persist({ ...save, selectedShip: ship.id });
      playSfx('shard', true, 3);
      flash(`${ship.name} equipped!`);
      return;
    }
    if (save.shards < ship.cost) {
      flash(`Need ${ship.cost - save.shards} more Shards to unlock ${ship.name}`);
      return;
    }
    persist({
      ...save,
      shards: save.shards - ship.cost,
      unlockedShips: [...(save.unlockedShips || ['valkyrie']), ship.id],
      selectedShip: ship.id,
    });
    playSfx('shatter', true);
    flash(`${ship.name} unlocked & equipped!`);
  };

  const handleTrail = (trail) => {
    const owned = (save.unlockedTrails || ['ion_cyan']).includes(trail.id);
    if (owned) {
      persist({ ...save, selectedTrail: trail.id });
      playSfx('shard', true, 2);
      flash(`${trail.name} trail equipped!`);
      return;
    }
    if (save.shards < trail.cost) {
      flash(`Need ${trail.cost - save.shards} more Shards for ${trail.name}`);
      return;
    }
    persist({
      ...save,
      shards: save.shards - trail.cost,
      unlockedTrails: [...(save.unlockedTrails || ['ion_cyan']), trail.id],
      selectedTrail: trail.id,
    });
    playSfx('dash', true);
    flash(`${trail.name} trail unlocked!`);
  };

  const claimMission = (m) => {
    if ((save.claimedMissions || []).includes(m.id)) return;
    if ((save[m.metric] || 0) < m.target) return;
    persist({
      ...save,
      shards: save.shards + m.reward,
      claimedMissions: [...(save.claimedMissions || []), m.id],
    });
    playSfx('shatter', true);
    flash(`Claimed +${m.reward} Sky Shards!`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-10">
      {/* Header Bar */}
      <div className="sf-card p-6 flex flex-wrap items-center justify-between gap-4 border-skyfx/40">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-sky-300">
            <Wrench className="w-3.5 h-3.5" /> Free Progression Lab
          </div>
          <h1 className="sf-title text-2xl sm:text-3xl font-extrabold sf-grad mt-1">Hangar & Upgrades</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            All upgrades, interceptors, and jet plumes are unlocked 100% free with Sky Shards earned in-game.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-skyfx/45 bg-sky-950/60 px-4 py-2.5 text-center">
            <div className="text-[10px] uppercase tracking-wider text-sky-300">Available Shards</div>
            <div className="sf-title text-xl font-extrabold text-white">◆ {save.shards}</div>
          </div>
          <Link to="/play" className="sf-btn px-6 py-3 text-sm">
            <Play className="w-4 h-4 fill-current" /> Test Flight
          </Link>
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 rounded-full border border-skyfx/60 bg-deep/95 px-5 py-2.5 text-xs font-bold text-sky-100 shadow-2xl">
          {toast}
        </div>
      )}

      {/* Daily Missions */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="sf-title text-xl font-bold text-white flex items-center gap-2">
            <Target className="w-5 h-5 text-solar" /> Daily Flight Missions
          </h2>
          <span className="text-[11px] text-slate-400">Resets automatically each day (UTC)</span>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {DAILY_MISSIONS.map((m) => {
            const prog = Math.min(m.target, save[m.metric] || 0);
            const pct = Math.round((prog / m.target) * 100);
            const claimed = (save.claimedMissions || []).includes(m.id);
            const ready = prog >= m.target && !claimed;

            return (
              <div key={m.id} className={`sf-card p-5 space-y-3 ${ready ? 'border-solar/60' : ''}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="text-sm font-semibold text-white">{m.label}</div>
                  <span className="shrink-0 rounded-lg bg-amber-950/70 border border-solar/40 px-2 py-0.5 text-[11px] font-bold text-solar">
                    +◆{m.reward}
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="h-2 rounded-full bg-deep border border-line overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-skyfx to-purple-500 transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>{prog} / {m.target}</span>
                    <span>{pct}%</span>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!ready}
                  onClick={() => claimMission(m)}
                  className={`w-full rounded-xl py-2 text-xs font-bold transition ${
                    claimed
                      ? 'bg-emerald-500/15 border border-emerald-400/35 text-emerald-300'
                      : ready
                        ? 'sf-btn'
                        : 'bg-deep border border-line text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {claimed ? '✓ Claimed Today' : ready ? 'Claim Reward' : 'In Progress'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Upgrade Lab */}
      <section className="space-y-4">
        <h2 className="sf-title text-xl font-bold text-white flex items-center gap-2">
          <Zap className="w-5 h-5 text-sky-300" /> Aircraft Upgrade Lab
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {UPGRADES.map((up) => {
            const Icon = UP_ICON[up.id] || Zap;
            const lvl = save.upgrades?.[up.id] || 1;
            const maxed = lvl >= up.max;
            const cost = upgradeCost(up.baseCost, lvl);
            const canBuy = !maxed && save.shards >= cost;

            return (
              <div key={up.id} className="sf-card p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-deep border border-line flex items-center justify-center text-sky-300">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="sf-title text-xs font-bold text-sky-200">
                      LV {lvl}/{up.max}
                    </span>
                  </div>
                  <h3 className="sf-title text-sm font-bold text-white">{up.name}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{up.desc}</p>
                  <div className="flex gap-1 pt-1">
                    {Array.from({ length: up.max }).map((_, i) => (
                      <div key={i} className={`h-1.5 flex-1 rounded-full ${i < lvl ? 'bg-skyfx' : 'bg-deep border border-line'}`} />
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={maxed || !canBuy}
                  onClick={() => buyUpgrade(up)}
                  className={`w-full rounded-xl py-2.5 text-xs font-bold transition ${
                    maxed
                      ? 'bg-emerald-500/15 border border-emerald-400/35 text-emerald-300'
                      : canBuy
                        ? 'sf-btn'
                        : 'bg-deep border border-line text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {maxed ? 'MAX RANK' : `Upgrade • ◆ ${cost}`}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Ships */}
      <section className="space-y-4">
        <h2 className="sf-title text-xl font-bold text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-300" /> Interceptor Fleet
        </h2>
        <div className="grid md:grid-cols-3 gap-5">
          {SHIPS.map((s) => {
            const owned = (save.unlockedShips || ['valkyrie']).includes(s.id);
            const active = save.selectedShip === s.id;
            const canBuy = save.shards >= s.cost;
            return (
              <div key={s.id} className={`sf-card p-5 space-y-4 ${active ? 'border-skyfx shadow-skyfx/20' : ''}`}>
                <div className="rounded-xl border border-line bg-deep/90 h-32 flex items-center justify-center relative">
                  {active && (
                    <span className="absolute top-2.5 right-2.5 rounded-full bg-skyfx/20 border border-skyfx/50 px-2.5 py-0.5 text-[10px] font-bold text-sky-200">
                      EQUIPPED
                    </span>
                  )}
                  <svg viewBox="-44 -32 92 64" className="w-36 h-24" aria-label={s.name}>
                    <polygon points="-22,-4 -4,-22 14,-6" fill={s.wingColor} />
                    <polygon points="-22,4 -4,22 14,6" fill={s.wingColor} />
                    <polygon points="30,0 -10,-12 -26,-7 -26,7 -10,12" fill={s.hullColor} stroke="#FFFFFF" strokeWidth="1.6" />
                    <ellipse cx="6" cy="0" rx="10" ry="5" fill={s.cockpit} />
                    <polygon points="-27,-5 -42,0 -27,5" fill={s.hullColor} opacity="0.7" />
                  </svg>
                </div>

                <div>
                  <h3 className="sf-title text-base font-bold text-white">{s.name}</h3>
                  <p className="text-xs text-sky-300 mt-1">{s.perk}</p>
                  <div className="flex flex-wrap gap-2 text-[11px] text-slate-400 mt-2">
                    <span className="rounded-md bg-deep px-2 py-0.5 border border-line">Speed +{s.bonusSpeed}</span>
                    <span className="rounded-md bg-deep px-2 py-0.5 border border-line">Dash CD {Math.round(s.dashCdMult * 100)}%</span>
                    {s.bonusShield > 0 && <span className="rounded-md bg-emerald-950/70 px-2 py-0.5 border border-emerald-500/35 text-emerald-300">+{s.bonusShield} Shield</span>}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={active || (!owned && !canBuy)}
                  onClick={() => handleShip(s)}
                  className={`w-full rounded-xl py-2.5 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
                    active
                      ? 'bg-emerald-500/15 border border-emerald-400/35 text-emerald-300'
                      : owned
                        ? 'sf-ghost'
                        : canBuy
                          ? 'sf-btn'
                          : 'bg-deep border border-line text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {active ? <><Check className="w-3.5 h-3.5" /> Equipped</> : owned ? 'Equip Ship' : <><Lock className="w-3.5 h-3.5" /> Unlock • ◆ {s.cost}</>}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Exhaust Trails */}
      <section className="space-y-4">
        <h2 className="sf-title text-xl font-bold text-white">Exhaust Plume Trails</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TRAILS.map((t) => {
            const owned = (save.unlockedTrails || ['ion_cyan']).includes(t.id);
            const active = save.selectedTrail === t.id;
            const canBuy = save.shards >= t.cost;
            return (
              <div key={t.id} className={`sf-card p-4 flex items-center justify-between gap-3 ${active ? 'border-skyfx' : ''}`}>
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-10 w-16 rounded-xl shrink-0 border border-white/15" style={{ background: `linear-gradient(90deg, ${t.b}, ${t.a})` }} />
                  <div className="min-w-0">
                    <div className="sf-title text-xs font-bold text-white truncate">{t.name}</div>
                    <div className="text-[11px] text-slate-400">{owned ? (active ? 'Active' : 'Unlocked') : `◆ ${t.cost}`}</div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={active || (!owned && !canBuy)}
                  onClick={() => handleTrail(t)}
                  className={`shrink-0 rounded-lg px-3 py-1.5 text-[11px] font-bold ${
                    active
                      ? 'bg-emerald-500/15 border border-emerald-400/35 text-emerald-300'
                      : owned
                        ? 'sf-ghost py-1.5 px-3 text-[11px]'
                        : canBuy
                          ? 'sf-btn py-1.5 px-3 text-[11px]'
                          : 'bg-deep border border-line text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {active ? 'Equipped' : owned ? 'Equip' : 'Unlock'}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
