// Orbit Guard — all drawing. One job: turn the world state into pixels,
// including the HUD, title screen and game-over panel.
const Render = {
  draw(ctx) {
    ctx.save();
    if (World.shake > 0) ctx.translate((Math.random() - 0.5) * World.shake, (Math.random() - 0.5) * World.shake);
    this.drawBackground(ctx);
    if (World.screen === 'title') {
      this.drawOrbitRing(ctx);
      this.drawPlanet(ctx);
      this.drawTurret(ctx);
      this.drawTitle(ctx);
    } else {
      this.drawOrbitRing(ctx);
      this.drawRepairs(ctx);
      this.drawMeteors(ctx);
      this.drawBullets(ctx);
      this.drawPlanet(ctx);
      if (World.screen !== 'over') this.drawTurret(ctx);
      this.drawParticles(ctx);
      this.drawFloats(ctx);
      this.drawHUD(ctx);
      if (World.screen === 'over') this.drawGameOver(ctx);
      if (World.screen === 'paused') this.drawPaused(ctx);
    }
    if (World.flash > 0) {
      ctx.fillStyle = 'rgba(255, 77, 94, ' + (World.flash * 0.5).toFixed(3) + ')';
      ctx.fillRect(0, 0, CFG.width, CFG.height);
    }
    ctx.restore();
  },

  drawBackground(ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, CFG.height);
    g.addColorStop(0, PALETTE.bgTop);
    g.addColorStop(1, PALETTE.bgBottom);
    ctx.fillStyle = g;
    ctx.fillRect(-20, -20, CFG.width + 40, CFG.height + 40);
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = '#7a2bff';
    ctx.beginPath(); ctx.ellipse(150, 120, 220, 90, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0e7a8a';
    ctx.beginPath(); ctx.ellipse(830, 540, 240, 100, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    for (const s of World.stars) {
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(World.time * 1.4 + s.tw));
      ctx.fillStyle = '#cfe8ff';
      ctx.fillRect(s.x, s.y, s.r, s.r);
    }
    ctx.globalAlpha = 1;
  },

  drawOrbitRing(ctx) {
    ctx.strokeStyle = PALETTE.ring;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 10]);
    ctx.beginPath(); ctx.arc(CFG.planetX, CFG.planetY, CFG.planetRadius + 52, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    for (const o of World.orbiters) {
      const x = CFG.planetX + Math.cos(o.angle) * o.radius;
      const y = CFG.planetY + Math.sin(o.angle) * o.radius;
      ctx.fillStyle = '#cfe8ff';
      ctx.beginPath(); ctx.arc(x, y, o.size, 0, Math.PI * 2); ctx.fill();
    }
  },

  drawPlanet(ctx) {
    const px = CFG.planetX, py = CFG.planetY, r = CFG.planetRadius;
    ctx.save();
    // Atmosphere glow.
    const glow = ctx.createRadialGradient(px, py, r * 0.8, px, py, r * 1.35);
    glow.addColorStop(0, 'rgba(45, 226, 255, 0.25)');
    glow.addColorStop(1, 'rgba(45, 226, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(px, py, r * 1.35, 0, Math.PI * 2); ctx.fill();
    // Body.
    ctx.fillStyle = PALETTE.planet;
    ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
    // Continents.
    ctx.fillStyle = PALETTE.planetDark;
    ctx.beginPath(); ctx.ellipse(px - 26, py - 18, 26, 14, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(px + 22, py + 22, 20, 12, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(px + 8, py - 34, 14, 8, 0.2, 0, Math.PI * 2); ctx.fill();
    // Oceans.
    ctx.fillStyle = PALETTE.planetWater;
    ctx.beginPath(); ctx.ellipse(px + 18, py - 12, 18, 9, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(px - 14, py + 26, 16, 8, 0.4, 0, Math.PI * 2); ctx.fill();
    // Polar cap.
    ctx.fillStyle = '#eafcff';
    ctx.beginPath(); ctx.ellipse(px, py - r + 8, 22, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },

  drawTurret(ctx) {
    const px = CFG.planetX, py = CFG.planetY;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(World.aim);
    // Barrel.
    ctx.fillStyle = PALETTE.turretDark;
    ctx.fillRect(CFG.planetRadius - 6, -6, CFG.turretLength + 10, 12);
    ctx.fillStyle = PALETTE.turret;
    ctx.fillRect(CFG.planetRadius - 6, -4, CFG.turretLength + 10, 8);
    // Base.
    ctx.fillStyle = PALETTE.turret;
    ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a0e02';
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Aim reticle at the mouse.
    ctx.strokeStyle = 'rgba(255, 210, 63, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(Input.mouseX, Input.mouseY, 12, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(Input.mouseX - 18, Input.mouseY); ctx.lineTo(Input.mouseX - 8, Input.mouseY);
    ctx.moveTo(Input.mouseX + 8, Input.mouseY); ctx.lineTo(Input.mouseX + 18, Input.mouseY);
    ctx.moveTo(Input.mouseX, Input.mouseY - 18); ctx.lineTo(Input.mouseX, Input.mouseY - 8);
    ctx.moveTo(Input.mouseX, Input.mouseY + 8); ctx.lineTo(Input.mouseX, Input.mouseY + 18);
    ctx.stroke();
  },

  drawMeteors(ctx) {
    for (const m of World.meteors) {
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(m.rot);
      ctx.fillStyle = m.big ? PALETTE.meteor : PALETTE.small;
      ctx.beginPath();
      m.verts.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = PALETTE.meteorDark;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = PALETTE.meteorDark;
      ctx.beginPath(); ctx.arc(-m.radius * 0.25, -m.radius * 0.1, m.radius * 0.18, 0, Math.PI * 2); ctx.fill();
      if (m.hp > 1) {
        ctx.fillStyle = PALETTE.danger;
        ctx.font = 'bold 13px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(String(m.hp), 0, 5);
      }
      ctx.restore();
    }
  },

  drawBullets(ctx) {
    for (const b of World.bullets) {
      ctx.fillStyle = PALETTE.bullet;
      ctx.beginPath(); ctx.arc(b.x, b.y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(b.x, b.y, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  },

  drawRepairs(ctx) {
    for (const rp of World.repairs) {
      ctx.save();
      ctx.translate(rp.x, rp.y);
      ctx.rotate(Math.sin(rp.spin) * 0.3);
      ctx.fillStyle = PALETTE.repair;
      ctx.beginPath();
      ctx.roundRect(-11, -11, 22, 22, 5);
      ctx.fill();
      ctx.fillStyle = '#062b16';
      ctx.fillRect(-2.5, -8, 5, 16);
      ctx.fillRect(-8, -2.5, 16, 5);
      ctx.restore();
    }
  },

  drawParticles(ctx) {
    for (const pt of World.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.max);
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  },

  drawFloats(ctx) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 18px "Courier New", monospace';
    for (const f of World.floats) {
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  },

  drawShieldIcon(ctx, x, y) {
    ctx.fillStyle = PALETTE.planet;
    ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.planetWater;
    ctx.beginPath(); ctx.arc(x - 2, y - 2, 3.5, 0, Math.PI * 2); ctx.fill();
  },

  drawHUD(ctx) {
    ctx.fillStyle = 'rgba(2, 16, 28, 0.72)';
    ctx.fillRect(0, 0, CFG.width, 46);
    ctx.fillStyle = '#2de2ff';
    ctx.fillRect(0, 46, CFG.width, 2);
    ctx.textAlign = 'left';
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillStyle = PALETTE.hudDim;
    ctx.fillText('SHIELDS', 16, 20);
    for (let i = 0; i < Math.max(0, World.shields); i++) this.drawShieldIcon(ctx, 96 + i * 26, 15);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.hudDim;
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillText('SCORE', CFG.width / 2, 16);
    ctx.fillStyle = PALETTE.hud;
    ctx.font = 'bold 24px "Courier New", monospace';
    ctx.fillText(String(World.score).padStart(6, '0'), CFG.width / 2, 40);
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.hudDim;
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillText('WAVE', CFG.width - 16, 16);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 24px "Courier New", monospace';
    ctx.fillText(String(World.wave), CFG.width - 16, 40);
    if (World.combo > 1) {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ff5da2';
      ctx.font = 'bold 17px "Courier New", monospace';
      ctx.fillText('CHAIN x' + World.combo, CFG.width / 2, 72);
    }
  },

  drawTitle(ctx) {
    ctx.fillStyle = 'rgba(2, 16, 28, 0.5)';
    ctx.fillRect(0, 0, CFG.width, CFG.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#2de2ff';
    ctx.font = 'bold 62px "Courier New", monospace';
    ctx.fillText('ORBIT GUARD', CFG.width / 2, 200);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillText('— ONE PLANET • ONE TURRET • NO MERCY —', CFG.width / 2, 238);
    ctx.fillStyle = PALETTE.hud;
    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillText('MOUSE aims the turret  •  CLICK or SPACE shoots', CFG.width / 2, 520);
    ctx.fillStyle = PALETTE.hudDim;
    ctx.font = '16px "Courier New", monospace';
    ctx.fillText('Big meteors split in two when smashed. Chain kills fast for a multiplier.', CFG.width / 2, 552);
    ctx.fillText('Shoot a green repair kit to restore a shield. Three shields — then it is over.', CFG.width / 2, 576);
    ctx.fillStyle = Math.floor(World.time * 2) % 2 === 0 ? PALETTE.gold : PALETTE.hud;
    ctx.font = 'bold 22px "Courier New", monospace';
    ctx.fillText('PRESS ENTER TO DEFEND', CFG.width / 2, 620 - 30);
  },

  drawGameOver(ctx) {
    ctx.fillStyle = 'rgba(2, 16, 28, 0.75)';
    ctx.fillRect(0, 0, CFG.width, CFG.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.danger;
    ctx.font = 'bold 58px "Courier New", monospace';
    ctx.fillText('GAME OVER', CFG.width / 2, 220);
    ctx.fillStyle = PALETTE.hudDim;
    ctx.font = 'bold 16px "Courier New", monospace';
    ctx.fillText('THE PLANET HAS FALLEN', CFG.width / 2, 254);
    ctx.fillStyle = PALETTE.hud;
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText('FINAL SCORE', CFG.width / 2, 320);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 52px "Courier New", monospace';
    ctx.fillText(String(World.score), CFG.width / 2, 378);
    ctx.fillStyle = PALETTE.hudDim;
    ctx.font = 'bold 17px "Courier New", monospace';
    ctx.fillText('WAVE REACHED: ' + World.wave, CFG.width / 2, 424);
    ctx.fillStyle = Math.floor(World.time * 2) % 2 === 0 ? PALETTE.gold : PALETTE.hud;
    ctx.font = 'bold 21px "Courier New", monospace';
    ctx.fillText('PRESS R TO DEFEND AGAIN', CFG.width / 2, 500);
  },

  drawPaused(ctx) {
    ctx.fillStyle = 'rgba(2, 16, 28, 0.6)';
    ctx.fillRect(0, 0, CFG.width, CFG.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.hud;
    ctx.font = 'bold 44px "Courier New", monospace';
    ctx.fillText('PAUSED', CFG.width / 2, CFG.height / 2);
    ctx.fillStyle = PALETTE.hudDim;
    ctx.font = '17px "Courier New", monospace';
    ctx.fillText('Press P to resume', CFG.width / 2, CFG.height / 2 + 36);
  },
};
