// Orbit Guard — tuning, palette and small helpers.
// One job: every number the game balances on, in one place.
const CFG = {
  width: 960,
  height: 640,
  planetX: 480,
  planetY: 340,
  planetRadius: 74,
  turretLength: 34,
  bulletSpeed: 640,
  fireCooldown: 0.14,
  startShields: 3,
  meteorBaseSpeed: 46,
  meteorSpeedPerWave: 6,
  spawnIntervalBase: 1.15,
  spawnIntervalMin: 0.38,
  meteorScore: 100,
  smallScore: 60,
  chainWindow: 1.2,
  waveQuota: 12,
  waveClearBonus: 300,
  repairChance: 0.12,
};

const PALETTE = {
  bgTop: '#03263e',
  bgBottom: '#02101c',
  planet: '#2fae6e',
  planetDark: '#1d7a4a',
  planetWater: '#2de2ff',
  turret: '#ffd23f',
  turretDark: '#c78d12',
  bullet: '#ffe066',
  meteor: '#9a7b52',
  meteorDark: '#6b543a',
  small: '#c98f4e',
  repair: '#7ee787',
  gold: '#ffd23f',
  hud: '#eafcff',
  hudDim: '#8fb8c8',
  danger: '#ff4d5e',
  ring: 'rgba(45, 226, 255, 0.35)',
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(value, min, max) {
  return value < min ? min : value > max ? value : value;
}

function dist2(ax, ay, bx, by) {
  const dx = ax - bx, dy = ay - by;
  return dx * dx + dy * dy;
}
