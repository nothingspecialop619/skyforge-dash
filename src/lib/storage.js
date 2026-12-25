const KEY = 'skyforge_save_v1';

function todayStr() { return new Date().toISOString().slice(0, 10); }

const DEFAULT_SAVE = {
  shards: 100,
  bestDistance: 0,
  totalRuns: 0,
  totalBosses: 0,
  selectedShip: 'valkyrie',
  unlockedShips: ['valkyrie'],
  selectedTrail: 'ion_cyan',
  unlockedTrails: ['ion_cyan'],
  upgrades: { shield: 1, magnet: 1, dash: 1, value: 1 },
  dailyDate: todayStr(),
  dailyDist: 0,
  dailyShards: 0,
  dailyBosses: 0,
  claimedMissions: [],
};

export function loadSave() {
  try {
    const raw = { ...DEFAULT_SAVE, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
    if (raw.dailyDate !== todayStr()) {
      raw.dailyDate = todayStr();
      raw.dailyDist = 0;
      raw.dailyShards = 0;
      raw.dailyBosses = 0;
      raw.claimedMissions = [];
    }
    return raw;
  } catch {
    return DEFAULT_SAVE;
  }
}

export function writeSave(next) {
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  return next;
}

export function upgradeCost(base, level) {
  return Math.round(base * Math.pow(1.65, level - 1));
}
