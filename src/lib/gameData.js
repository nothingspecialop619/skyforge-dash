export const ZONES = [
  { name: 'Neon Dusk Spire', top: '#0B0F2E', mid: '#1E1B4B', bot: '#4A1D6B', far: '#11163A', near: '#080C22', accent: '#38BDF8' },
  { name: 'Solar Foundry', top: '#1A0B14', mid: '#4C1D24', bot: '#9A3412', far: '#2C1219', near: '#16080D', accent: '#FBBF24' },
  { name: 'Frost Stratosphere', top: '#071426', mid: '#0C2D4F', bot: '#155E75', far: '#0B233D', near: '#061526', accent: '#67E8F9' },
  { name: 'Starlight Void', top: '#05030D', mid: '#170B3B', bot: '#3B0764', far: '#120729', near: '#080314', accent: '#E879F9' },
];

export const SHIPS = [
  {
    id: 'valkyrie',
    name: 'Valkyrie Mk.I',
    cost: 0,
    hullColor: '#38BDF8',
    wingColor: '#0284C7',
    cockpit: '#E0F2FE',
    perk: 'Balanced Starter Interceptor',
    bonusShield: 0,
    bonusSpeed: 0,
    dashCdMult: 1,
  },
  {
    id: 'tempest',
    name: 'Tempest Interceptor',
    cost: 280,
    hullColor: '#34D399',
    wingColor: '#059669',
    cockpit: '#ECFDF5',
    perk: '-22% Hyper-Dash Cooldown',
    bonusShield: 0,
    bonusSpeed: 28,
    dashCdMult: 0.78,
  },
  {
    id: 'phoenix',
    name: 'Aether Phoenix',
    cost: 650,
    hullColor: '#FBBF24',
    wingColor: '#E11D48',
    cockpit: '#FFFBEB',
    perk: 'Starts with Extra Plasma Shield',
    bonusShield: 1,
    bonusSpeed: 20,
    dashCdMult: 0.85,
  },
];

export const TRAILS = [
  { id: 'ion_cyan', name: 'Ion Cyan', cost: 0, a: '#E0F2FE', b: '#38BDF8' },
  { id: 'solar_gold', name: 'Solar Gold', cost: 140, a: '#FEF9C3', b: '#F59E0B' },
  { id: 'emerald_arc', name: 'Emerald Plasma', cost: 180, a: '#D1FAE5', b: '#10B981' },
  { id: 'void_violet', name: 'Void Amethyst', cost: 240, a: '#F3E8FF', b: '#A855F7' },
  { id: 'crimson_nova', name: 'Crimson Nova', cost: 320, a: '#FFE4E6', b: '#F43F5E' },
  { id: 'starlight', name: 'Starlight Prism', cost: 480, a: '#67E8F9', b: '#E879F9' },
];

export const UPGRADES = [
  { id: 'shield', name: 'Aegis Shield', desc: 'Extra starting barrier charge at high ranks', max: 5, baseCost: 90 },
  { id: 'magnet', name: 'Flux Magnet', desc: 'Wider passive & pickup Shard pull radius', max: 5, baseCost: 75 },
  { id: 'dash', name: 'Hyper-Dash Core', desc: 'Longer invincible shatter dash duration', max: 5, baseCost: 95 },
  { id: 'value', name: 'Shard Amplifier', desc: '+20% bonus Sky Shards per level', max: 5, baseCost: 110 },
];

export const DAILY_MISSIONS = [
  { id: 'fly_500', label: 'Fly 500m in total today', metric: 'dailyDist', target: 500, reward: 120 },
  { id: 'shards_60', label: 'Collect 60 Sky Shards today', metric: 'dailyShards', target: 60, reward: 150 },
  { id: 'boss_1', label: 'Shatter 1 Sentinel Boss Drone', metric: 'dailyBosses', target: 1, reward: 220 },
];
