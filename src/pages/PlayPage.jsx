import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Play, RotateCcw, Volume2, VolumeX, Pause, Zap, Trophy, Sparkles, Shield, Wrench, Maximize2, Minimize2 } from 'lucide-react';
import { ZONES, SHIPS, TRAILS } from '../lib/gameData';
import { loadSave, writeSave } from '../lib/storage';
import { playSfx } from '../lib/sound';

const W = 1040;
const H = 540;
const CEIL = 34;
const FLOOR = H - 48;

function makeRun(save) {
  const ship = SHIPS.find((s) => s.id === save.selectedShip) || SHIPS[0];
  const trail = TRAILS.find((t) => t.id === save.selectedTrail) || TRAILS[0];
  const up = save.upgrades || { shield: 1, magnet: 1, dash: 1, value: 1 };
  const startShield = 1 + (ship.bonusShield || 0) + (up.shield >= 3 ? 1 : 0) + (up.shield >= 5 ? 1 : 0);

  return {
    running: false,
    paused: false,
    over: false,
    time: 0,
    distance: 0,
    shards: 0,
    bossesBeaten: 0,
    combo: 1,
    comboTimer: 0,
    speed: 245 + (ship.bonusSpeed || 0) * 0.6,
    shake: 0,
    hitstop: 0,
    invuln: 0.7,
    shields: startShield,
    magnetTimer: 0,
    baseMagnet: 42 + (up.magnet - 1) * 26,
    dashDuration: 0.55 + (up.dash - 1) * 0.14,
    dashCdMax: 4.4 * (ship.dashCdMult || 1),
    dashCd: 0,
    dashActive: 0,
    empCdMax: 9.5,
    empCd: 0,
    empRing: 0,
    shardMult: 1 + (up.value - 1) * 0.2,
    ship,
    trail,
    player: { x: 190, y: H / 2, vy: 0, thrust: false },
    obstacles: [],
    shardItems: [],
    powerups: [],
    boss: null,
    nextBossDist: 420,
    particles: [],
    floaters: [],
    spawnObs: 1.4,
    spawnShard: 0.6,
    spawnPow: 9.5,
    stars: Array.from({ length: 58 }, (_, i) => ({
      x: (i * 113) % W,
      y: (i * 71) % (FLOOR - 40),
      r: 0.8 + (i % 3) * 0.7,
      p: i * 0.9,
    })),
    speedLines: Array.from({ length: 16 }, (_, i) => ({
      x: (i * 97) % W,
      y: 45 + (i * 31) % (FLOOR - 70),
      len: 70 + (i % 4) * 35,
    })),
  };
}

function segDist(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const l = dx * dx + dy * dy;
  if (!l) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

export function PlayPage() {
  const canvasRef = useRef(null);
  const shellRef = useRef(null);
  const saveRef = useRef(loadSave());
  const stateRef = useRef(makeRun(saveRef.current));
  const soundRef = useRef(true);
  const rafRef = useRef(null);
  const lastRef = useRef(0);

  const [soundOn, setSoundOn] = useState(true);
  const [isFs, setIsFs] = useState(false);
  const [phase, setPhase] = useState('idle'); // 'idle' | 'playing' | 'paused' | 'over'
  const [hud, setHud] = useState({ dist: 0, shards: 0, combo: 1, shields: 0, dashPct: 100, empPct: 100, zone: ZONES[0].name, bossHp: 0, bossMax: 0, magnet: 0, fever: false });
  const [summary, setSummary] = useState(null);

  soundRef.current = soundOn;

  const enterFs = useCallback(() => {
    setIsFs(true);
    try {
      const el = shellRef.current;
      if (el && !document.fullscreenElement && el.requestFullscreen) {
        el.requestFullscreen().catch(() => {});
      }
    } catch {}
  }, []);

  const toggleFs = useCallback(() => {
    setIsFs((prev) => {
      const next = !prev;
      try {
        if (next && shellRef.current && !document.fullscreenElement && shellRef.current.requestFullscreen) {
          shellRef.current.requestFullscreen().catch(() => {});
        } else if (!next && document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
      } catch {}
      return next;
    });
  }, []);

  useEffect(() => {
    document.body.style.overflow = isFs ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isFs]);

  useEffect(() => {
    const onEsc = (e) => { if (e.code === 'Escape') setIsFs(false); };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, []);

  const startRun = useCallback(() => {
    enterFs();
    saveRef.current = loadSave();
    const r = makeRun(saveRef.current);
    r.running = true;
    stateRef.current = r;
    setSummary(null);
    setPhase('playing');
    playSfx('dash', soundRef.current);
  }, [enterFs]);

  const triggerDash = useCallback(() => {
    const s = stateRef.current;
    if (!s.running || s.paused || s.dashCd > 0) return;
    s.dashActive = s.dashDuration;
    s.dashCd = s.dashCdMax;
    s.invuln = Math.max(s.invuln, s.dashDuration + 0.35);
    s.shake = 7;
    playSfx('dash', soundRef.current);
    s.floaters.push({ x: s.player.x + 25, y: s.player.y - 26, text: 'HYPER-DASH!', color: '#7DD3FC', life: 0.7 });
  }, []);

  const triggerEmp = useCallback(() => {
    const s = stateRef.current;
    if (!s.running || s.paused || s.empCd > 0) return;
    s.empCd = s.empCdMax;
    s.empRing = 0.55;
    s.shake = 14;
    let cleared = 0;
    for (const o of s.obstacles) {
      if (o.alive) { o.alive = false; cleared += 1; }
    }
    if (s.boss) {
      s.boss.beams = [];
      s.boss.hp = Math.max(0, s.boss.hp - 1);
      s.floaters.push({ x: s.boss.x, y: s.boss.y - 45, text: 'EMP STUN -1!', color: '#C084FC', life: 1 });
    }
    const bonus = cleared * 6;
    s.shards += bonus;
    playSfx('shatter', soundRef.current);
    s.floaters.push({ x: s.player.x + 40, y: s.player.y - 36, text: cleared > 0 ? `EMP PULSE! +${bonus}` : 'EMP PULSE!', color: '#E879F9', life: 0.95 });
  }, []);

  const togglePause = useCallback(() => {
    const s = stateRef.current;
    if (!s.running) return;
    s.paused = !s.paused;
    setPhase(s.paused ? 'paused' : 'playing');
  }, []);

  const finishRun = useCallback(() => {
    const s = stateRef.current;
    if (s.over) return;
    s.running = false;
    s.over = true;
    playSfx('crash', soundRef.current);

    const dist = Math.floor(s.distance);
    const earned = Math.round(s.shards * s.shardMult) + Math.floor(dist / 25) + s.bossesBeaten * 80;
    const prev = loadSave();
    const isBest = dist > prev.bestDistance;
    const next = writeSave({
      ...prev,
      shards: prev.shards + earned,
      bestDistance: Math.max(prev.bestDistance, dist),
      totalRuns: prev.totalRuns + 1,
      totalBosses: prev.totalBosses + s.bossesBeaten,
      dailyDist: prev.dailyDist + dist,
      dailyShards: prev.dailyShards + s.shards,
      dailyBosses: prev.dailyBosses + s.bossesBeaten,
    });
    saveRef.current = next;
    setSummary({ dist, shards: s.shards, earned, bosses: s.bossesBeaten, isBest, totalShards: next.shards, best: next.bestDistance });
    setPhase('over');
  }, []);

  useEffect(() => {
    const kd = (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      if (['Space', 'ArrowUp'].includes(e.code)) {
        if (phase === 'idle') startRun();
        else stateRef.current.player.thrust = true;
      } else if (['KeyS', 'KeyQ'].includes(e.code)) {
        triggerEmp();
      } else if (['KeyW', 'KeyA', 'KeyD', 'ShiftLeft', 'ShiftRight', 'KeyE'].includes(e.code)) {
        triggerDash();
      } else if (e.code === 'KeyF') {
        toggleFs();
      } else if (e.code === 'KeyP') {
        togglePause();
      }
    };
    const ku = (e) => {
      if (['Space', 'ArrowUp'].includes(e.code)) stateRef.current.player.thrust = false;
    };
    window.addEventListener('keydown', kd, { passive: false });
    window.addEventListener('keyup', ku);
    return () => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); };
  }, [phase, startRun, triggerDash, triggerEmp, togglePause, toggleFs]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let hudTimer = 0;

    const burst = (s, x, y, c1, c2, cnt = 14, maxSpd = 210) => {
      for (let i = 0; i < cnt; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 40 + Math.random() * maxSpd;
        s.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.35 + Math.random() * 0.25, max: 0.6, r: 2.5 + Math.random() * 4, color: i % 2 ? c1 : c2 });
      }
    };

    const damagePlayer = (s) => {
      if (s.invuln > 0) return;
      if (s.shields > 0) {
        s.shields -= 1;
        s.invuln = 2.1;
        s.combo = 1;
        s.shake = 12;
        burst(s, s.player.x, s.player.y, '#67E8F9', '#FFFFFF', 22, 260);
        s.floaters.push({ x: s.player.x, y: s.player.y - 28, text: 'SHIELD BREAK', color: '#67E8F9', life: 0.85 });
        playSfx('shatter', soundRef.current);
      } else {
        s.shake = 18;
        burst(s, s.player.x, s.player.y, '#F43F5E', '#FDE047', 30, 310);
        finishRun();
      }
    };

    const update = (dt) => {
      const s = stateRef.current;
      if (s.paused) return;
      s.time += dt;
      if (s.hitstop > 0) { s.hitstop -= dt; return; }
      if (s.shake > 0) s.shake = Math.max(0, s.shake - dt * 32);

      if (!s.running) {
        s.player.y = H / 2 + Math.sin(s.time * 2.4) * 18;
        return;
      }

      const dashBoost = s.dashActive > 0 ? 410 : 0;
      s.speed = Math.min(540, 245 + (s.ship.bonusSpeed || 0) * 0.6 + s.distance * 0.11);
      const scroll = s.speed + dashBoost;
      s.distance += (scroll * dt) / 14;

      if (s.dashActive > 0) s.dashActive = Math.max(0, s.dashActive - dt);
      if (s.dashCd > 0) s.dashCd = Math.max(0, s.dashCd - dt);
      if (s.empCd > 0) s.empCd = Math.max(0, s.empCd - dt);
      if (s.empRing > 0) s.empRing = Math.max(0, s.empRing - dt);
      if (s.invuln > 0) s.invuln = Math.max(0, s.invuln - dt);
      if (s.magnetTimer > 0) s.magnetTimer = Math.max(0, s.magnetTimer - dt);
      if (s.comboTimer > 0) {
        s.comboTimer -= dt;
        if (s.comboTimer <= 0) s.combo = 1;
      }

      // Aircraft vertical physics
      const p = s.player;
      const g = 1220;
      const thr = -2420;
      p.vy = Math.max(-560, Math.min(590, p.vy + (p.thrust ? g + thr : g) * dt));
      p.y = Math.max(CEIL + 20, Math.min(FLOOR - 22, p.y + p.vy * dt));
      if (p.y === CEIL + 20 && p.vy < 0) p.vy = 0;
      if (p.y === FLOOR - 22 && p.vy > 0) p.vy = 0;

      // Exhaust trail particles
      const emitCnt = s.dashActive > 0 ? 4 : p.thrust ? 2 : 1;
      for (let i = 0; i < emitCnt; i++) {
        s.particles.push({
          x: p.x - 26,
          y: p.y + (Math.random() - 0.5) * (s.dashActive > 0 ? 14 : 6),
          vx: -190 - Math.random() * 140 - dashBoost * 0.4,
          vy: (Math.random() - 0.5) * 45 + (p.thrust ? 55 : 0),
          life: 0.24 + Math.random() * 0.18,
          max: 0.42,
          r: s.dashActive > 0 ? 6 : 4,
          color: i % 2 === 0 ? s.trail.a : s.trail.b,
        });
      }

      // Boss spawn every ~420m
      if (!s.boss && s.distance >= s.nextBossDist) {
        s.boss = {
          x: W + 90,
          targetX: W - 155,
          y: H / 2,
          hp: 3,
          maxHp: 3,
          fireTimer: 1.9,
          beamWarn: 0,
          beamY: H / 2,
          life: 16,
          beams: [],
        };
        s.nextBossDist += 450;
        playSfx('boss', soundRef.current);
        s.floaters.push({ x: W / 2, y: 120, text: '⚠ SENTINEL BOSS — DASH TO SHATTER!', color: '#F43F5E', life: 1.8 });
      }

      if (s.boss) {
        const b = s.boss;
        b.life -= dt;
        b.x += (b.targetX - b.x) * Math.min(1, dt * 3);
        b.y = H / 2 + Math.sin(s.time * 2.1) * 125;
        b.fireTimer -= dt;
        if (b.fireTimer <= 0) {
          b.fireTimer = 2.05;
          b.beams.push({ x: b.x - 42, y: b.y, vx: 560 + s.distance * 0.1, warn: 0.55 });
        }
        for (const bm of b.beams) {
          if (bm.warn > 0) bm.warn -= dt;
          else {
            bm.x -= bm.vx * dt;
            if (Math.hypot(p.x - bm.x, p.y - bm.y) < 22) {
              if (s.dashActive > 0) {
                burst(s, bm.x, bm.y, '#7DD3FC', '#FBBF24', 12, 180);
                bm.x = -200;
              } else {
                bm.x = -200;
                damagePlayer(s);
              }
            }
          }
        }
        b.beams = b.beams.filter((bm) => bm.x > -80);

        // Dash ramming OR close-range plasma hits damage Boss!
        if (s.dashActive > 0 && s.dashActive > s.dashDuration - 0.5 && b.hp > 0) {
          // Using Hyper-Dash automatically fires a long-range plasma lance into the Boss!
          if (!b.hitThisDash) {
            b.hitThisDash = true;
            b.hp -= 1;
            s.hitstop = 0.05;
            s.shake = 12;
            burst(s, b.x, b.y, '#FBBF24', '#F43F5E', 24, 260);
            s.floaters.push({ x: b.x - 20, y: b.y - 45, text: 'BOSS HIT -1!', color: '#FDE047', life: 0.8 });
            playSfx('shatter', soundRef.current);
          }
        } else {
          b.hitThisDash = false;
        }

        if (b.hp <= 0) {
          s.bossesBeaten += 1;
          s.shards += 80;
          s.shake = 16;
          burst(s, b.x, b.y, '#FBBF24', '#A855F7', 38, 340);
          s.floaters.push({ x: b.x - 40, y: b.y, text: 'BOSS SHATTERED! +80', color: '#FDE047', life: 1.4 });
          playSfx('shatter', soundRef.current);
          s.boss = null;
        } else if (b.life <= 0) {
          s.boss = null;
        }
      }

      // Plasma Barriers (no heavy spam during Boss!)
      s.spawnObs -= dt;
      if (s.spawnObs <= 0 && !s.boss) {
        const bx = W + 60;
        const my = 75 + Math.random() * (FLOOR - 175);
        const len = 95 + Math.random() * 65;
        const k = Math.random();
        let x2 = bx, y2 = my + len;
        if (k < 0.35) { x2 = bx + len + 25; y2 = my; }
        else if (k > 0.7) { x2 = bx + len * 0.78; y2 = Math.max(CEIL + 24, Math.min(FLOOR - 24, my + (Math.random() < 0.5 ? len * 0.7 : -len * 0.7))); }
        s.obstacles.push({ x1: bx, y1: my, x2, y2, alive: true });
        s.spawnObs = Math.max(0.9, 1.65 - s.distance * 0.0004) + Math.random() * 0.4;
      }

      for (const o of s.obstacles) {
        o.x1 -= scroll * dt; o.x2 -= scroll * dt;
        if (o.alive && segDist(p.x, p.y, o.x1, o.y1, o.x2, o.y2) < 23) {
          if (s.dashActive > 0) {
            o.alive = false;
            s.shards += 8;
            s.shake = 8;
            burst(s, (o.x1 + o.x2) / 2, (o.y1 + o.y2) / 2, '#7DD3FC', '#F43F5E', 18, 220);
            s.floaters.push({ x: p.x + 15, y: p.y - 25, text: 'SHATTER +8', color: '#7DD3FC', life: 0.65 });
            playSfx('shatter', soundRef.current);
          } else {
            damagePlayer(s);
          }
        }
      }
      s.obstacles = s.obstacles.filter((o) => o.alive && Math.max(o.x1, o.x2) > -60);

      // Sky Shard arcs
      s.spawnShard -= dt;
      if (s.spawnShard <= 0) {
        const bx = W + 40;
        const cy = 95 + Math.random() * (FLOOR - 190);
        for (let i = 0; i < 6; i++) s.shardItems.push({ x: bx + i * 38, y: cy + Math.sin(i * 0.75) * 34, taken: false });
        s.spawnShard = 1.75 + Math.random() * 0.9;
      }

      const magR = s.magnetTimer > 0 ? 270 : s.baseMagnet;
      for (const sh of s.shardItems) {
        if (sh.taken) continue;
        sh.x -= scroll * dt;
        const d = Math.hypot(p.x - sh.x, p.y - sh.y);
        if (d < magR) {
          sh.x += ((p.x - sh.x) / (d || 1)) * 680 * dt;
          sh.y += ((p.y - sh.y) / (d || 1)) * 680 * dt;
        }
        if (d < 28) {
          sh.taken = true;
          s.shards += s.combo >= 5 ? 2 : 1;
          s.comboTimer = 2.0;
          s.combo = Math.min(5, 1 + Math.floor(s.shards / 15));
          burst(s, sh.x, sh.y, '#7DD3FC', '#FBBF24', 5, 90);
          playSfx('shard', soundRef.current, s.combo);
        }
      }
      s.shardItems = s.shardItems.filter((sh) => !sh.taken && sh.x > -40);

      // Power-ups
      s.spawnPow -= dt;
      if (s.spawnPow <= 0) {
        s.powerups.push({ x: W + 40, y: 110 + Math.random() * (FLOOR - 220), type: Math.random() < 0.5 ? 'shield' : 'magnet' });
        s.spawnPow = 10 + Math.random() * 5;
      }
      for (const pw of s.powerups) {
        pw.x -= scroll * dt;
        if (Math.hypot(p.x - pw.x, p.y - pw.y) < 34) {
          if (pw.type === 'shield') s.shields = Math.min(3, s.shields + 1);
          else s.magnetTimer = 8;
          burst(s, pw.x, pw.y, pw.type === 'shield' ? '#34D399' : '#E879F9', '#FFFFFF', 18, 190);
          s.floaters.push({ x: pw.x, y: pw.y - 20, text: pw.type === 'shield' ? '+1 SHIELD' : 'MEGA MAGNET', color: '#E0F2FE', life: 0.9 });
          playSfx('dash', soundRef.current);
          pw.x = -200;
        }
      }
      s.powerups = s.powerups.filter((pw) => pw.x > -50);

      for (const pt of s.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt; }
      s.particles = s.particles.filter((pt) => pt.life > 0);
      for (const f of s.floaters) { f.y -= 36 * dt; f.life -= dt; }
      s.floaters = s.floaters.filter((f) => f.life > 0);

      hudTimer += dt;
      if (hudTimer > 0.09) {
        hudTimer = 0;
        const zi = Math.floor(s.distance / 320) % ZONES.length;
        setHud({
          dist: Math.floor(s.distance),
          shards: s.shards,
          combo: s.combo,
          shields: s.shields,
          dashPct: Math.round((1 - s.dashCd / s.dashCdMax) * 100),
          empPct: Math.round((1 - s.empCd / s.empCdMax) * 100),
          zone: ZONES[zi].name,
          bossHp: s.boss?.hp || 0,
          bossMax: s.boss?.maxHp || 0,
          magnet: Math.ceil(s.magnetTimer),
          fever: s.combo >= 5,
        });
      }
    };

    const draw = () => {
      const s = stateRef.current;
      const z = ZONES[Math.floor(s.distance / 320) % ZONES.length];
      ctx.save();
      if (s.shake > 0) ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);

      // Sky gradient
      const sg = ctx.createLinearGradient(0, 0, 0, FLOOR);
      sg.addColorStop(0, z.top); sg.addColorStop(0.55, z.mid); sg.addColorStop(1, z.bot);
      ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);

      // Twinkling stars
      for (const st of s.stars) {
        const sx = ((st.x - s.time * 22) % W + W) % W;
        ctx.fillStyle = `rgba(255,255,255,${0.3 + Math.sin(s.time * 3 + st.p) * 0.35})`;
        ctx.beginPath(); ctx.arc(sx, st.y, st.r, 0, Math.PI * 2); ctx.fill();
      }

      // Far parallax floating monoliths
      const farOff = (s.time * (s.running ? s.speed * 0.14 : 18)) % 260;
      ctx.fillStyle = z.far;
      for (let x = -260; x < W + 260; x += 260) {
        ctx.fillRect(x - farOff, FLOOR - 180, 72, 180);
        ctx.fillRect(x - farOff + 110, FLOOR - 125, 110, 125);
      }
      // Near parallax skyline
      const nearOff = (s.time * (s.running ? s.speed * 0.32 : 34)) % 200;
      ctx.fillStyle = z.near;
      for (let x = -200; x < W + 200; x += 200) {
        ctx.fillRect(x - nearOff, FLOOR - 85, 140, 85);
        ctx.fillStyle = z.accent;
        ctx.globalAlpha = 0.3;
        ctx.fillRect(x - nearOff + 18, FLOOR - 70, 8, 52);
        ctx.fillRect(x - nearOff + 42, FLOOR - 50, 8, 32);
        ctx.globalAlpha = 1;
        ctx.fillStyle = z.near;
      }

      // Hyper-dash speed lines
      if (s.dashActive > 0) {
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
        ctx.lineWidth = 2;
        for (const sl of s.speedLines) {
          const lx = ((sl.x - s.time * 1600) % W + W) % W;
          ctx.beginPath(); ctx.moveTo(lx, sl.y); ctx.lineTo(lx + sl.len, sl.y); ctx.stroke();
        }
      }

      // Rails
      ctx.fillStyle = '#070B19'; ctx.fillRect(0, 0, W, CEIL); ctx.fillRect(0, FLOOR, W, H - FLOOR);
      ctx.fillStyle = z.accent; ctx.fillRect(0, CEIL - 3, W, 3); ctx.fillRect(0, FLOOR, W, 3);

      // Sky Shards (diamond crystals)
      for (const sh of s.shardItems) {
        ctx.save();
        ctx.translate(sh.x, sh.y + Math.sin(s.time * 7 + sh.x * 0.05) * 3);
        ctx.shadowColor = '#38BDF8'; ctx.shadowBlur = 10;
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(9, 0); ctx.lineTo(0, 11); ctx.lineTo(-9, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#E0F2FE';
        ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(4, 0); ctx.lineTo(0, 6); ctx.lineTo(-4, 0); ctx.closePath(); ctx.fill();
        ctx.restore();
      }

      // Power-ups
      for (const pw of s.powerups) {
        ctx.save();
        ctx.translate(pw.x, pw.y);
        ctx.fillStyle = pw.type === 'shield' ? '#10B981' : '#A855F7';
        ctx.strokeStyle = '#FFF'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFF'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(pw.type === 'shield' ? 'S' : 'M', 0, 1);
        ctx.restore();
      }

      // Plasma Barriers
      for (const o of s.obstacles) {
        ctx.save();
        ctx.shadowColor = '#F43F5E'; ctx.shadowBlur = 18;
        ctx.strokeStyle = '#F43F5E'; ctx.lineWidth = 10; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(o.x1, o.y1); ctx.lineTo(o.x2, o.y2); ctx.stroke();
        ctx.strokeStyle = '#FFF1F2'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(o.x1, o.y1); ctx.lineTo(o.x2, o.y2); ctx.stroke();
        ctx.restore();
      }

      // Sentinel Boss Drone
      if (s.boss) {
        const b = s.boss;
        for (const bm of b.beams) {
          if (bm.warn > 0) {
            ctx.strokeStyle = 'rgba(244, 63, 94, 0.45)'; ctx.setLineDash([8, 6]); ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(0, bm.y); ctx.lineTo(b.x, bm.y); ctx.stroke();
            ctx.setLineDash([]);
          } else {
            ctx.save(); ctx.shadowColor = '#F43F5E'; ctx.shadowBlur = 14;
            ctx.fillStyle = '#FB7185'; ctx.fillRect(bm.x - 22, bm.y - 6, 44, 12);
            ctx.fillStyle = '#FFF'; ctx.fillRect(bm.x - 16, bm.y - 2.5, 32, 5);
            ctx.restore();
          }
        }
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.shadowColor = '#F43F5E'; ctx.shadowBlur = 24;
        // Rotating armor ring
        ctx.save();
        ctx.rotate(s.time * 1.4);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)'; ctx.lineWidth = 3; ctx.setLineDash([14, 12]);
        ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        ctx.fillStyle = '#1E1B4B'; ctx.strokeStyle = '#F43F5E'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#F43F5E';
        ctx.beginPath(); ctx.arc(-10, 0, 14, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFF';
        ctx.beginPath(); ctx.arc(-12, -3, 5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Particles
      for (const pt of s.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.max);
        ctx.fillStyle = pt.color;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // EMP shockwave ring VFX
      if (s.empRing > 0) {
        ctx.save();
        const prog = 1 - s.empRing / 0.55;
        ctx.globalAlpha = 1 - prog;
        ctx.strokeStyle = '#E879F9';
        ctx.lineWidth = 8 * (1 - prog * 0.6);
        ctx.beginPath(); ctx.arc(s.player.x, s.player.y, 40 + prog * 680, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      // Plasma lance visual when Hyper-Dashing against a Boss
      if (s.dashActive > 0 && s.boss) {
        ctx.save();
        ctx.shadowColor = '#7DD3FC'; ctx.shadowBlur = 18;
        ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(s.player.x + 28, s.player.y); ctx.lineTo(s.boss.x - 18, s.boss.y); ctx.stroke();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(s.player.x + 28, s.player.y); ctx.lineTo(s.boss.x - 18, s.boss.y); ctx.stroke();
        ctx.restore();
      }

      // Detailed Vector Aircraft Rig
      const p = s.player;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(Math.max(-0.26, Math.min(0.28, p.vy * 0.00045)));
      if (s.invuln > 0 && s.dashActive <= 0 && Math.floor(s.time * 16) % 2 === 0) ctx.globalAlpha = 0.55;
      // Wings
      ctx.fillStyle = s.ship.wingColor;
      ctx.beginPath(); ctx.moveTo(-22, -4); ctx.lineTo(-4, -22); ctx.lineTo(14, -6); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-22, 4); ctx.lineTo(-4, 22); ctx.lineTo(14, 6); ctx.closePath(); ctx.fill();
      // Main Hull
      ctx.fillStyle = s.ship.hullColor;
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(-10, -12); ctx.lineTo(-26, -7); ctx.lineTo(-26, 7); ctx.lineTo(-10, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Glowing Cockpit
      ctx.fillStyle = s.ship.cockpit;
      ctx.beginPath(); ctx.ellipse(6, 0, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
      // Shield / Hyper-Dash Aura
      if (s.dashActive > 0) {
        ctx.strokeStyle = '#7DD3FC'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(2, 0, 38, -Math.PI * 0.55, Math.PI * 0.55); ctx.stroke();
      } else if (s.shields > 0) {
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.78)'; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();

      // Floating callouts
      for (const f of s.floaters) {
        ctx.globalAlpha = Math.max(0, f.life);
        ctx.font = 'bold 14px Orbitron, sans-serif'; ctx.textAlign = 'center';
        ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    };

    const tick = (now) => {
      if (!lastRef.current) lastRef.current = now;
      const dt = Math.min(0.035, (now - lastRef.current) / 1000);
      lastRef.current = now;
      update(dt);
      draw();
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [finishRun]);

  return (
    <div
      ref={shellRef}
      className={
        isFs
          ? 'fixed inset-0 z-50 bg-deep flex flex-col p-2 sm:p-3 gap-2 overflow-hidden'
          : 'mx-auto max-w-[1360px] px-3 sm:px-4 py-4 space-y-3'
      }
    >
      {/* HUD */}
      <div className="flex flex-wrap items-center justify-between gap-2 sf-card px-4 py-2 shrink-0">
        <div className="flex items-center gap-3">
          <div className="sf-title text-sm font-bold sf-grad">{hud.zone}</div>
          <span className="text-[10px] text-slate-400 hidden sm:inline">↑/Space Fly • WASD Hyper-Dash • F Fullscreen</span>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="rounded-lg bg-deep border border-line px-2.5 py-1 text-white">{hud.dist}m</span>
          <span className="rounded-lg bg-sky-950/70 border border-skyfx/40 px-2.5 py-1 text-sky-200">◆ {hud.shards}</span>
          {hud.combo > 1 && <span className="rounded-lg bg-amber-950/70 border border-solar/40 px-2 py-1 text-solar">{hud.combo}×</span>}
          {hud.shields > 0 && <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-950/70 border border-emerald-400/40 px-2 py-1 text-emerald-200"><Shield className="w-3 h-3" /> {hud.shields}</span>}
          <button type="button" onClick={toggleFs} className="rounded-lg border border-line bg-deep p-1.5 text-sky-200" aria-label="Fullscreen">{isFs ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}</button>
          <button type="button" onClick={togglePause} className="rounded-lg border border-line bg-deep p-1.5 text-sky-200" aria-label="Pause"><Pause className="w-4 h-4" /></button>
          <button type="button" onClick={() => setSoundOn((v) => !v)} className="rounded-lg border border-line bg-deep p-1.5 text-sky-200" aria-label="Sound">{soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-500" />}</button>
        </div>
      </div>

      {/* Main Arena + Side Action Panel */}
      <div className={isFs ? 'flex-1 min-h-0 flex flex-col lg:flex-row gap-2' : 'flex flex-col lg:flex-row gap-3 items-stretch'}>
        <div
          className={`relative rounded-2xl border-2 border-skyfx/45 overflow-hidden shadow-2xl bg-deep select-none touch-none flex-1 min-w-0 flex items-center justify-center ${isFs ? 'min-h-0' : ''}`}
          onMouseDown={() => { if (phase === 'playing') stateRef.current.player.thrust = true; }}
          onMouseUp={() => { stateRef.current.player.thrust = false; }}
          onMouseLeave={() => { stateRef.current.player.thrust = false; }}
          onTouchStart={(e) => { if (phase === 'playing') { e.preventDefault(); stateRef.current.player.thrust = true; } }}
          onTouchEnd={() => { stateRef.current.player.thrust = false; }}
        >
          <canvas ref={canvasRef} width={W} height={H} className={isFs ? 'max-w-full max-h-full w-auto h-auto object-contain block' : 'w-full h-auto block'} />

          {/* Boss HP bar */}
          {phase === 'playing' && hud.bossMax > 0 && (
            <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 w-64 max-w-[70%] space-y-1 text-center">
              <div className="sf-title text-[10px] font-bold text-rose-300 tracking-widest">SENTINEL BOSS — PRESS DASH TO HIT!</div>
              <div className="h-2.5 rounded-full bg-deep/90 border border-rose-400/60 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-rose-500 to-amber-400 transition-all" style={{ width: `${(hud.bossHp / hud.bossMax) * 100}%` }} />
              </div>
            </div>
          )}

          {phase === 'idle' && (
            <div className="absolute inset-0 bg-deep/65 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 text-center space-y-4">
              <span className="rounded-full border border-skyfx/40 bg-skyfx/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-sky-200">
                Fullscreen • 4 Sky Zones • Sentinel Bosses
              </span>
              <h1 className="sf-title text-3xl sm:text-5xl font-extrabold sf-grad">Skyforge Dash</h1>
              <p className="max-w-md text-xs sm:text-sm text-slate-200">
                Hold <strong>↑ / Space / Click</strong> to climb. Press <strong>W / A / S / D</strong> to trigger Hyper-Dash!
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <button type="button" onClick={startRun} className="sf-btn px-9 py-3.5 text-base"><Play className="w-5 h-5 fill-current" /> Play Fullscreen</button>
                <Link to="/hangar" className="sf-ghost px-5 py-3.5 text-sm"><Wrench className="w-4 h-4" /> Hangar Upgrades</Link>
              </div>
            </div>
          )}

          {phase === 'paused' && (
            <div className="absolute inset-0 bg-deep/75 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
              <div className="sf-title text-3xl font-bold sf-grad">Paused</div>
              <button type="button" onClick={togglePause} className="sf-btn px-8 py-3 text-sm">Resume Flight</button>
            </div>
          )}

          {phase === 'over' && summary && (
            <div className="absolute inset-0 bg-deep/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="sf-card max-w-md w-full p-6 text-center space-y-4 border-skyfx/45">
                <Trophy className={`w-11 h-11 mx-auto ${summary.isBest ? 'text-solar' : 'text-slate-400'}`} />
                <div>
                  <h2 className="sf-title text-2xl font-bold sf-grad">{summary.isBest ? 'New Distance Record!' : 'Run Complete'}</h2>
                  <p className="text-xs text-slate-300 mt-1">{summary.dist}m flown • {summary.bosses} Bosses shattered • Best: {summary.best}m</p>
                </div>
                <div className="inline-flex items-center gap-2 rounded-full border border-skyfx/40 bg-skyfx/10 px-4 py-1.5 text-xs font-bold text-sky-200">
                  <Sparkles className="w-4 h-4 text-solar" /> +{summary.earned} Sky Shards Earned ({summary.totalShards} total)
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  <button type="button" onClick={startRun} className="sf-btn px-6 py-2.5 text-xs"><RotateCcw className="w-4 h-4" /> Fly Again</button>
                  <Link to="/hangar" className="sf-ghost px-4 py-2.5 text-xs"><Wrench className="w-4 h-4" /> Upgrade Ship</Link>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Side Controls Panel (outside canvas!) */}
        <aside className="sf-card p-3 lg:w-48 shrink-0 flex flex-row lg:flex-col justify-between gap-2.5">
          <div className="flex flex-row lg:flex-col gap-2 w-full">
            <div className="hidden lg:block text-[10px] font-bold uppercase tracking-widest text-sky-300 px-1">Skills</div>
            <button
              type="button"
              onMouseDown={(e) => { e.stopPropagation(); triggerDash(); }}
              onTouchStart={(e) => { e.stopPropagation(); triggerDash(); }}
              disabled={phase !== 'playing' || hud.dashPct < 100}
              className={`rounded-xl border px-3 py-2.5 text-left transition flex-1 lg:flex-none ${
                phase === 'playing' && hud.dashPct >= 100
                  ? 'border-skyfx bg-skyfx/25 text-white shadow-lg'
                  : 'border-line bg-deep text-slate-400'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-sky-300">[W/A/D]</span>
                <Zap className="w-4 h-4" />
              </div>
              <div className="text-xs font-bold mt-1">{hud.dashPct >= 100 ? 'HYPER-DASH' : `${hud.dashPct}%`}</div>
              <div className="text-[9px] text-slate-300 hidden lg:block">Shatter lasers &amp; Bosses</div>
            </button>

            <button
              type="button"
              onMouseDown={(e) => { e.stopPropagation(); triggerEmp(); }}
              onTouchStart={(e) => { e.stopPropagation(); triggerEmp(); }}
              disabled={phase !== 'playing' || hud.empPct < 100}
              className={`rounded-xl border px-3 py-2.5 text-left transition flex-1 lg:flex-none ${
                phase === 'playing' && hud.empPct >= 100
                  ? 'border-purple-400 bg-purple-500/25 text-white shadow-lg'
                  : 'border-line bg-deep text-slate-400'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-purple-300">[S / Q]</span>
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="text-xs font-bold mt-1">{hud.empPct >= 100 ? 'EMP PULSE' : `${hud.empPct}%`}</div>
              <div className="text-[9px] text-slate-300 hidden lg:block">Clear screen &amp; stun boss</div>
            </button>

            {hud.fever && (
              <div className="rounded-xl border border-amber-400/60 bg-amber-500/20 px-2.5 py-1.5 text-center text-[10px] font-extrabold text-amber-200 animate-pulse">
                🔥 FEVER 2× SHARDS!
              </div>
            )}
          </div>

          <div className="hidden lg:block border-t border-line/70 pt-2.5 space-y-1 text-[10px] text-slate-400">
            <div className="font-bold uppercase tracking-widest text-slate-300">Controls</div>
            <div><strong className="text-white">↑ / Space</strong> Thrust Up</div>
            <div><strong className="text-white">W/A/D</strong> Hyper-Dash</div>
            <div><strong className="text-white">S / Q</strong> EMP Pulse</div>
            <div><strong className="text-white">F</strong> Fullscreen • <strong className="text-white">P</strong> Pause</div>
          </div>
        </aside>
      </div>
    </div>
  );
}
