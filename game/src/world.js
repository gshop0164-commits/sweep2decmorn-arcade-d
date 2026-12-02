// Orbit Guard — world state and rules. One job: the planet, the turret,
// meteors, chains and scoring; it never draws a pixel.
const World = {
  screen: 'title', // 'title' | 'play' | 'paused' | 'over'
  score: 0,
  shields: CFG.startShields,
  wave: 1,
  combo: 1,
  chainTimer: 0,
  killsThisWave: 0,
  time: 0,
  shake: 0,
  flash: 0,
  aim: 0,
  cooldown: 0,
  spawnTimer: 0.8,
  meteors: [],
  bullets: [],
  repairs: [],
  particles: [],
  floats: [],
  stars: [],
  orbiters: [],

  reset() {
    this.score = 0;
    this.shields = CFG.startShields;
    this.wave = 1;
    this.combo = 1;
    this.chainTimer = 0;
    this.killsThisWave = 0;
    this.time = 0;
    this.shake = 0;
    this.flash = 0;
    this.aim = -Math.PI / 2;
    this.cooldown = 0;
    this.spawnTimer = 0.8;
    this.meteors = [];
    this.bullets = [];
    this.repairs = [];
    this.particles = [];
    this.floats = [];
    this.buildStars();
    this.orbiters = [];
    const rnd = mulberry32(2024);
    for (let i = 0; i < 3; i++) {
      this.orbiters.push({ angle: rnd() * 6.28, radius: CFG.planetRadius + 26 + rnd() * 40, speed: 0.25 + rnd() * 0.4, size: 3 + rnd() * 4 });
    }
  },

  buildStars() {
    this.stars = [];
    const rnd = mulberry32(808);
    for (let i = 0; i < 120; i++) {
      this.stars.push({ x: rnd() * CFG.width, y: rnd() * CFG.height, r: 0.6 + rnd() * 1.6, tw: rnd() * 6.28 });
    }
  },

  startGame() {
    this.reset();
    this.screen = 'play';
  },

  meteorSpeed() {
    return CFG.meteorBaseSpeed + (this.wave - 1) * CFG.meteorSpeedPerWave;
  },

  spawnInterval() {
    return Math.max(CFG.spawnIntervalMin, CFG.spawnIntervalBase - (this.wave - 1) * 0.08);
  },

  spawnMeteor(rnd) {
    const r = rnd || Math.random;
    // Spawn on a random edge point, aimed at the planet with some spread.
    const angle = r() * Math.PI * 2;
    const dist = 560;
    const x = CFG.planetX + Math.cos(angle) * dist;
    const y = CFG.planetY + Math.sin(angle) * dist;
    const big = r() < 0.3;
    const radius = big ? 26 + r() * 10 : 13 + r() * 9;
    const speed = this.meteorSpeed() * (0.75 + r() * 0.5) * (big ? 0.8 : 1.15);
    const aim = Math.atan2(CFG.planetY - y, CFG.planetX - x) + (r() - 0.5) * 0.35;
    this.meteors.push({
      x, y, vx: Math.cos(aim) * speed, vy: Math.sin(aim) * speed,
      radius, rot: r() * 6.28, rotSpeed: (r() - 0.5) * 2.2,
      hp: big ? 3 : 1, big,
      verts: this.makeRockShape(r, radius),
    });
  },

  makeRockShape(rnd, radius) {
    const pts = [];
    const n = 9;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const rr = radius * (0.72 + rnd() * 0.45);
      pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
    }
    return pts;
  },

  burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.3 + Math.random() * 0.7);
      this.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.45 + Math.random() * 0.4, max: 0.85, color, r: 1.5 + Math.random() * 2.5 });
    }
  },

  addFloat(x, y, text, color) {
    this.floats.push({ x, y, text, color: color || PALETTE.gold, life: 1.0 });
  },

  fire() {
    const px = CFG.planetX, py = CFG.planetY;
    const bx = px + Math.cos(this.aim) * (CFG.planetRadius + CFG.turretLength);
    const by = py + Math.sin(this.aim) * (CFG.planetRadius + CFG.turretLength);
    this.bullets.push({ x: bx, y: by, vx: Math.cos(this.aim) * CFG.bulletSpeed, vy: Math.sin(this.aim) * CFG.bulletSpeed });
    AudioFX.shoot();
  },

  destroyMeteor(m, index) {
    const gain = (m.big ? CFG.meteorScore : CFG.smallScore) * this.combo;
    this.score += gain;
    this.addFloat(m.x, m.y, '+' + gain, PALETTE.gold);
    this.burst(m.x, m.y, PALETTE.meteor, m.big ? 22 : 12, 220);
    AudioFX.explosion();
    this.combo = Math.min(8, this.combo + 1);
    this.chainTimer = CFG.chainWindow;
    this.killsThisWave += 1;
    if (m.big) {
      // Splitters break into two fast small rocks.
      for (const off of [-0.5, 0.5]) {
        const a = Math.atan2(m.vy, m.vx) + off;
        const s = this.meteorSpeed() * 1.4;
        this.meteors.push({
          x: m.x, y: m.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
          radius: 11, rot: 0, rotSpeed: 2, hp: 1, big: false,
          verts: this.makeRockShape(Math.random, 11),
        });
      }
    } else if (Math.random() < CFG.repairChance) {
      // Repair kits drift toward the planet, so a sharp-eyed guard can let
      // one sail home instead of shooting it.
      const a = Math.atan2(CFG.planetY - m.y, CFG.planetX - m.x);
      this.repairs.push({ x: m.x, y: m.y, vx: Math.cos(a) * 34, vy: Math.sin(a) * 34, r: 11, spin: 0 });
    }
    this.meteors.splice(index, 1);
    if (this.killsThisWave >= CFG.waveQuota) this.nextWave();
  },

  nextWave() {
    this.wave += 1;
    this.killsThisWave = 0;
    this.score += CFG.waveClearBonus;
    this.addFloat(CFG.planetX, CFG.planetY - CFG.planetRadius - 46, 'WAVE ' + this.wave + '  +' + CFG.waveClearBonus, PALETTE.gold);
    AudioFX.waveClear();
  },

  hitPlanet(m) {
    this.shields -= 1;
    this.shake = 14;
    this.flash = 0.35;
    this.combo = 1;
    this.burst(m.x, m.y, PALETTE.danger, 22, 260);
    AudioFX.alarm();
    if (this.shields <= 0) {
      this.screen = 'over';
      AudioFX.gameOver();
      this.burst(CFG.planetX, CFG.planetY, PALETTE.planet, 50, 320);
    }
  },

  update(dt) {
    this.time += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 30);
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 1.6);
    for (const o of this.orbiters) o.angle += o.speed * dt;
    if (this.chainTimer > 0) { this.chainTimer -= dt; if (this.chainTimer <= 0) this.combo = 1; }
    if (this.screen !== 'play') { this.updateParticles(dt); return; }

    // Aim the turret at the mouse.
    this.aim = Math.atan2(Input.mouseY - CFG.planetY, Input.mouseX - CFG.planetX);
    this.cooldown -= dt;
    if (Input.firing() && this.cooldown <= 0) {
      this.cooldown = CFG.fireCooldown;
      this.fire();
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = this.spawnInterval();
      this.spawnMeteor();
    }

    // Bullets.
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.x < -20 || b.x > CFG.width + 20 || b.y < 30 || b.y > CFG.height + 20) { this.bullets.splice(i, 1); continue; }
      for (let j = this.meteors.length - 1; j >= 0; j--) {
        const m = this.meteors[j];
        const rr = m.radius + 5;
        if (dist2(b.x, b.y, m.x, m.y) < rr * rr) {
          this.bullets.splice(i, 1);
          m.hp -= 1;
          this.burst(b.x, b.y, PALETTE.bullet, 4, 130);
          if (m.hp <= 0) this.destroyMeteor(m, j);
          break;
        }
      }
    }

    // Meteors drift toward the planet.
    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i];
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.rot += m.rotSpeed * dt;
      const d = Math.hypot(m.x - CFG.planetX, m.y - CFG.planetY);
      if (d < CFG.planetRadius + m.radius * 0.4) {
        this.meteors.splice(i, 1);
        this.hitPlanet(m);
      }
    }

    // Repair kits drift down slowly; catch one with a bullet, or let it sail
    // home to the planet, to restore a shield.
    for (let i = this.repairs.length - 1; i >= 0; i--) {
      const rp = this.repairs[i];
      rp.x += rp.vx * dt;
      rp.y += rp.vy * dt;
      rp.spin += dt * 3;
      if (Math.hypot(rp.x - CFG.planetX, rp.y - CFG.planetY) < CFG.planetRadius + 8) {
        this.shields = Math.min(CFG.startShields, this.shields + 1);
        this.addFloat(rp.x, rp.y - 14, '+1 SHIELD', PALETTE.repair);
        this.burst(rp.x, rp.y, PALETTE.repair, 10, 150);
        AudioFX.repair();
        this.repairs.splice(i, 1);
        continue;
      }
      if (rp.y > CFG.height + 16 || rp.x < -20 || rp.x > CFG.width + 20) { this.repairs.splice(i, 1); continue; }
      for (let j = this.bullets.length - 1; j >= 0; j--) {
        const b = this.bullets[j];
        if (dist2(b.x, b.y, rp.x, rp.y) < 20 * 20) {
          this.bullets.splice(j, 1);
          this.shields = Math.min(CFG.startShields, this.shields + 1);
          this.addFloat(rp.x, rp.y - 14, '+1 SHIELD', PALETTE.repair);
          this.burst(rp.x, rp.y, PALETTE.repair, 10, 150);
          AudioFX.repair();
          this.repairs.splice(i, 1);
          break;
        }
      }
    }

    this.updateParticles(dt);
  },

  updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.98;
      pt.vy *= 0.98;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i];
      f.y -= 30 * dt;
      f.life -= dt;
      if (f.life <= 0) this.floats.splice(i, 1);
    }
  },

  // Deterministic staged scene for screenshots: ?shot=play|title|over&wave=&score=
  setupShot(kind, wave, score) {
    this.buildStars();
    this.screen = kind === 'over' ? 'over' : kind === 'title' ? 'title' : 'play';
    this.score = score || 0;
    this.wave = wave || 3;
    this.shields = kind === 'over' ? 0 : 2;
    this.combo = 3;
    this.chainTimer = 1;
    this.meteors = [];
    this.bullets = [];
    this.repairs = [];
    this.particles = [];
    this.floats = [];
    this.orbiters = [];
    const rnd = mulberry32(6060 + this.wave);
    for (let i = 0; i < 3; i++) this.orbiters.push({ angle: rnd() * 6.28, radius: CFG.planetRadius + 26 + rnd() * 40, speed: 0, size: 3 + rnd() * 4 });
    this.aim = -0.9;
    if (kind === 'play') {
      const spots = [
        [200, 150, 30, true], [760, 130, 22, false], [850, 300, 28, true],
        [150, 420, 20, false], [820, 500, 24, false], [330, 560, 18, false], [620, 560, 30, true],
      ];
      for (const [x, y, r, big] of spots) {
        this.meteors.push({ x, y, vx: 10, vy: 12, radius: r, rot: rnd() * 6, rotSpeed: 0.5, hp: big ? 3 : 1, big, verts: this.makeRockShape(rnd, r) });
      }
      const bx = CFG.planetX + Math.cos(this.aim) * (CFG.planetRadius + CFG.turretLength);
      const by = CFG.planetY + Math.sin(this.aim) * (CFG.planetRadius + CFG.turretLength);
      this.bullets.push({ x: bx + Math.cos(this.aim) * 60, y: by + Math.sin(this.aim) * 60, vx: 0, vy: 0 });
      this.bullets.push({ x: bx + Math.cos(this.aim) * 130, y: by + Math.sin(this.aim) * 130, vx: 0, vy: 0 });
      this.repairs.push({ x: 350, y: 200, vx: 0, vy: 0, r: 11, spin: 0.7 });
      this.floats.push({ x: 760, y: 110, text: '+300', color: PALETTE.gold, life: 1 });
    }
  },
};
