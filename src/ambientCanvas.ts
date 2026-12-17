interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  alpha: number;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  tilt: number;
  vTilt: number;
  hueType: number;
}

interface DataMote {
  x: number;
  y: number;
  vy: number;
  size: number;
  isAmber: boolean;
  alpha: number;
  streak: number;
}

interface CircuitPulse {
  lane: number;
  t: number;
  speed: number;
  isAmber: boolean;
}

export class DualRealmAmbience {
  private readonly spCanvas: HTMLCanvasElement;
  private readonly noCanvas: HTMLCanvasElement;
  private readonly spCtx: CanvasRenderingContext2D;
  private readonly noCtx: CanvasRenderingContext2D;

  private spW = 600;
  private spH = 650;
  private noW = 600;
  private noH = 650;

  private spHoverTarget = 0;
  private noHoverTarget = 0;
  private spHover = 0;
  private noHover = 0;

  private readonly embers: Ember[] = [];
  private readonly petals: Petal[] = [];
  private readonly motes: DataMote[] = [];
  private readonly pulses: CircuitPulse[] = [];

  private rafId: number | null = null;
  private lastTs = 0;
  private elapsed = 1.85; // Start pre-warmed so frame 0 already looks rich & composed!
  private resizeObs: ResizeObserver | null = null;

  constructor(spCanvas: HTMLCanvasElement, noCanvas: HTMLCanvasElement) {
    this.spCanvas = spCanvas;
    this.noCanvas = noCanvas;
    const sCtx = spCanvas.getContext('2d');
    const nCtx = noCanvas.getContext('2d');
    if (!sCtx || !nCtx) {
      throw new Error('2D Canvas context unavailable');
    }
    this.spCtx = sCtx;
    this.noCtx = nCtx;

    this.seedPools();
    this.measureAll();

    this.resizeObs = new ResizeObserver(() => {
      this.measureAll();
      this.renderFrame(0);
    });
    this.resizeObs.observe(this.spCanvas);
    this.resizeObs.observe(this.noCanvas);

    document.addEventListener('visibilitychange', this.onVisibility);
  }

  setFocus(realm: 'spirit' | 'neon' | 'none'): void {
    this.spHoverTarget = realm === 'spirit' ? 1 : 0;
    this.noHoverTarget = realm === 'neon' ? 1 : 0;
  }

  start(): void {
    this.renderFrame(0);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    this.lastTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - this.lastTs) / 1000, 0.05);
      this.lastTs = now;
      this.renderFrame(dt);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.resizeObs?.disconnect();
    document.removeEventListener('visibilitychange', this.onVisibility);
  }

  private readonly onVisibility = (): void => {
    if (document.hidden) {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    } else if (this.rafId === null) {
      this.lastTs = performance.now();
      this.start();
    }
  };

  private seedPools(): void {
    // Deterministic PRNG so initial composition is balanced and repeatable
    let seed = 0x51a72026;
    const rand = (): number => {
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      return ((seed >>> 0) % 10000) / 10000;
    };

    for (let i = 0; i < 30; i++) {
      this.embers.push({
        x: rand(),
        y: rand(),
        vx: (rand() - 0.5) * 0.022,
        vy: -(0.028 + rand() * 0.048),
        r: 1.5 + rand() * 2.8,
        phase: rand() * Math.PI * 2,
        alpha: 0.42 + rand() * 0.48,
      });
    }

    for (let i = 0; i < 22; i++) {
      this.petals.push({
        x: rand(),
        y: rand(),
        vx: -0.024 - rand() * 0.036,
        vy: 0.026 + rand() * 0.04,
        size: 5.5 + rand() * 5.2,
        rot: rand() * Math.PI * 2,
        vRot: (rand() - 0.5) * 1.6,
        tilt: rand() * Math.PI * 2,
        vTilt: 1.4 + rand() * 1.8,
        hueType: i % 3,
      });
    }

    for (let i = 0; i < 34; i++) {
      this.motes.push({
        x: rand(),
        y: rand(),
        vy: -(0.04 + rand() * 0.075),
        size: 1.8 + rand() * 2.6,
        isAmber: i % 4 === 0,
        alpha: 0.35 + rand() * 0.55,
        streak: 10 + rand() * 24,
      });
    }

    for (let i = 0; i < 9; i++) {
      this.pulses.push({
        lane: (i - 4) * 0.24,
        t: rand(),
        speed: 0.22 + rand() * 0.26,
        isAmber: i % 3 === 0,
      });
    }
  }

  private measureAll(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const sRect = this.spCanvas.getBoundingClientRect();
    this.spW = Math.max(300, Math.round(sRect.width));
    this.spH = Math.max(300, Math.round(sRect.height));
    this.spCanvas.width = Math.round(this.spW * dpr);
    this.spCanvas.height = Math.round(this.spH * dpr);
    this.spCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const nRect = this.noCanvas.getBoundingClientRect();
    this.noW = Math.max(300, Math.round(nRect.width));
    this.noH = Math.max(300, Math.round(nRect.height));
    this.noCanvas.width = Math.round(this.noW * dpr);
    this.noCanvas.height = Math.round(this.noH * dpr);
    this.noCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private renderFrame(dt: number): void {
    this.elapsed += dt;
    const lerpRate = Math.min(1, dt * 6.5 || 1);
    this.spHover += (this.spHoverTarget - this.spHover) * (dt > 0 ? lerpRate : 1);
    this.noHover += (this.noHoverTarget - this.noHover) * (dt > 0 ? lerpRate : 1);

    this.drawSpiritRealm(dt);
    this.drawNeonRealm(dt);
  }

  private drawSpiritRealm(dt: number): void {
    const ctx = this.spCtx;
    const w = this.spW;
    const h = this.spH;
    const boost = 1 + this.spHover * 0.85;

    ctx.clearRect(0, 0, w, h);

    // 1. Warm shrine lantern radial ambience
    const lanternGlow = ctx.createRadialGradient(
      w * 0.36,
      h * 0.44,
      12,
      w * 0.38,
      h * 0.46,
      Math.max(w, h) * 0.68
    );
    lanternGlow.addColorStop(0, `rgba(216, 150, 62, ${0.16 + this.spHover * 0.1})`);
    lanternGlow.addColorStop(0.48, `rgba(185, 52, 42, ${0.09 + this.spHover * 0.06})`);
    lanternGlow.addColorStop(1, 'rgba(13, 7, 14, 0)');
    ctx.fillStyle = lanternGlow;
    ctx.fillRect(0, 0, w, h);

    // 2. Subtle Shoji diamond lattice & sacred Torii watermark
    ctx.save();
    const wmAlpha = 0.075 + this.spHover * 0.055;
    ctx.strokeStyle = `rgba(216, 171, 84, ${wmAlpha})`;
    ctx.lineWidth = 1;

    // Shoji lattice lines in upper-right quadrant
    const step = 44;
    ctx.beginPath();
    for (let gx = w * 0.52; gx < w - 16; gx += step) {
      ctx.moveTo(gx, 18);
      ctx.lineTo(gx, h * 0.36);
    }
    for (let gy = 26; gy < h * 0.36; gy += step) {
      ctx.moveTo(w * 0.52, gy);
      ctx.lineTo(w - 18, gy);
    }
    ctx.stroke();

    // Sacred Torii Gate geometric watermark behind Trio stage
    const tx = w * 0.32;
    const ty = h * 0.25;
    const tw = Math.min(w * 0.46, 260);
    const th = Math.min(h * 0.38, 220);
    ctx.strokeStyle = `rgba(216, 171, 84, ${wmAlpha * 1.35})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    // Kasagi curved top lintel
    ctx.moveTo(tx - tw * 0.56, ty - 6);
    ctx.quadraticCurveTo(tx, ty + 8, tx + tw * 0.56, ty - 6);
    ctx.moveTo(tx - tw * 0.52, ty + 3);
    ctx.quadraticCurveTo(tx, ty + 14, tx + tw * 0.52, ty + 3);
    // Nuki secondary tie-beam
    ctx.moveTo(tx - tw * 0.44, ty + 32);
    ctx.lineTo(tx + tw * 0.44, ty + 32);
    // Two pillars + center gakuzuka strut
    ctx.moveTo(tx - tw * 0.33, ty + 6);
    ctx.lineTo(tx - tw * 0.36, ty + th);
    ctx.moveTo(tx + tw * 0.33, ty + 6);
    ctx.lineTo(tx + tw * 0.36, ty + th);
    ctx.moveTo(tx, ty + 10);
    ctx.lineTo(tx, ty + 32);
    ctx.stroke();

    // Slowly rotating mystical pact seal circle
    const sealR = tw * 0.42;
    ctx.translate(tx, ty + th * 0.54);
    ctx.rotate(this.elapsed * 0.08 * boost);
    ctx.strokeStyle = `rgba(201, 56, 46, ${0.11 + this.spHover * 0.08})`;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, sealR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 3. Drifting warm golden shrine lantern embers
    for (let i = 0; i < this.embers.length; i++) {
      const e = this.embers[i];
      if (dt > 0) {
        e.y += e.vy * dt * boost;
        e.x += (e.vx + Math.sin(this.elapsed * 1.5 + e.phase) * 0.012) * dt * boost;
        if (e.y < -0.05) {
          e.y = 1.05;
          e.x = (e.x + 0.37) % 1;
        }
        if (e.x < -0.05) e.x += 1.1;
        if (e.x > 1.05) e.x -= 1.1;
      }

      const px = e.x * w;
      const py = e.y * h;
      const pulse = 0.65 + 0.35 * Math.sin(this.elapsed * 2.6 + e.phase);
      const a = e.alpha * pulse * (0.78 + this.spHover * 0.32);

      const g = ctx.createRadialGradient(px, py, 0, px, py, e.r * 3.4);
      g.addColorStop(0, `rgba(255, 224, 150, ${a})`);
      g.addColorStop(0.45, `rgba(216, 145, 58, ${a * 0.55})`);
      g.addColorStop(1, 'rgba(201, 56, 46, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, e.r * 3.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Fluttering crimson & sakura petals
    const petalLimit = Math.round(14 + this.spHover * 8);
    for (let i = 0; i < petalLimit; i++) {
      const p = this.petals[i];
      if (dt > 0) {
        p.x += (p.vx + Math.sin(this.elapsed * 1.3 + i) * 0.014) * dt * boost;
        p.y += p.vy * dt * boost;
        p.rot += p.vRot * dt * boost;
        p.tilt += p.vTilt * dt * boost;
        if (p.y > 1.06 || p.x < -0.06) {
          p.y = -0.04;
          p.x = 0.15 + ((i * 0.19 + this.elapsed * 0.07) % 0.9);
        }
      }

      const px = p.x * w;
      const py = p.y * h;
      const flip = Math.max(0.24, Math.abs(Math.cos(p.tilt)));
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(p.rot);
      ctx.scale(1, flip);

      if (p.hueType === 0) {
        ctx.fillStyle = `rgba(218, 62, 74, ${0.52 + this.spHover * 0.24})`;
      } else if (p.hueType === 1) {
        ctx.fillStyle = `rgba(242, 138, 152, ${0.46 + this.spHover * 0.22})`;
      } else {
        ctx.fillStyle = `rgba(216, 171, 84, ${0.38 + this.spHover * 0.22})`;
      }

      const s = p.size;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.85, -s * 0.55, s * 0.72, s * 0.65, 0, s);
      ctx.bezierCurveTo(-s * 0.72, s * 0.65, -s * 0.85, -s * 0.55, 0, -s * 0.62);
      ctx.lineTo(0, -s);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawNeonRealm(dt: number): void {
    const ctx = this.noCtx;
    const w = this.noW;
    const h = this.noH;
    const boost = 1 + this.noHover * 1.15;

    ctx.clearRect(0, 0, w, h);

    // 1. Cyber reactor ambient glow
    const coreGlow = ctx.createRadialGradient(
      w * 0.34,
      h * 0.45,
      10,
      w * 0.38,
      h * 0.48,
      Math.max(w, h) * 0.66
    );
    coreGlow.addColorStop(0, `rgba(0, 240, 255, ${0.14 + this.noHover * 0.1})`);
    coreGlow.addColorStop(0.55, `rgba(18, 82, 148, ${0.09 + this.noHover * 0.05})`);
    coreGlow.addColorStop(1, 'rgba(4, 7, 16, 0)');
    ctx.fillStyle = coreGlow;
    ctx.fillRect(0, 0, w, h);

    // 2. Hex-circuit matrix watermark in upper zone
    ctx.save();
    const hexR = 22;
    const hexW = hexR * Math.sqrt(3);
    const hexH = hexR * 1.5;
    const hexAlpha = 0.065 + this.noHover * 0.055;
    ctx.strokeStyle = `rgba(0, 240, 255, ${hexAlpha})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let row = 0; row < 6; row++) {
      const cy = 36 + row * hexH;
      if (cy > h * 0.48) break;
      for (let col = 0; col < 8; col++) {
        const cx = w * 0.46 + col * hexW + (row % 2 ? hexW * 0.5 : 0);
        if (cx > w - 16) continue;
        for (let k = 0; k < 6; k++) {
          const ang = (Math.PI / 3) * k - Math.PI / 6;
          const vx = cx + Math.cos(ang) * (hexR - 2);
          const vy = cy + Math.sin(ang) * (hexR - 2);
          if (k === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
      }
    }
    ctx.stroke();
    ctx.restore();

    // 3. Perspective cyber floor grid + racing energy pulses
    const horizonY = h * 0.53;
    const bottomY = h + 8;
    const vanishX = w * 0.42;
    const gridAlpha = 0.12 + this.noHover * 0.09;

    ctx.save();
    ctx.strokeStyle = `rgba(0, 240, 255, ${gridAlpha})`;
    ctx.lineWidth = 1;
    ctx.beginPath();

    // Converging perspective rails
    for (let i = -6; i <= 6; i++) {
      const topX = vanishX + i * 24;
      const botX = vanishX + i * 112;
      ctx.moveTo(topX, horizonY);
      ctx.lineTo(botX, bottomY);
    }

    // Scrolling perspective depth cross-bars
    const scrollPhase = (this.elapsed * 0.28 * boost) % 1;
    for (let j = 0; j < 8; j++) {
      const norm = (j + scrollPhase) / 8;
      const depthY = horizonY + Math.pow(norm, 1.85) * (bottomY - horizonY);
      ctx.moveTo(0, depthY);
      ctx.lineTo(w, depthY);
    }
    ctx.stroke();

    // Horizon glow divider
    const hGrad = ctx.createLinearGradient(0, horizonY, w, horizonY);
    hGrad.addColorStop(0, 'rgba(0, 240, 255, 0)');
    hGrad.addColorStop(0.42, `rgba(0, 240, 255, ${0.26 + this.noHover * 0.16})`);
    hGrad.addColorStop(0.75, `rgba(255, 176, 46, ${0.18 + this.noHover * 0.12})`);
    hGrad.addColorStop(1, 'rgba(0, 240, 255, 0)');
    ctx.strokeStyle = hGrad;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(w, horizonY);
    ctx.stroke();

    // Racing circuit light packets along perspective lanes
    for (let i = 0; i < this.pulses.length; i++) {
      const p = this.pulses[i];
      if (dt > 0) {
        p.t = (p.t + p.speed * dt * boost) % 1;
      }
      const ease = Math.pow(p.t, 1.75);
      const y0 = horizonY + ease * (bottomY - horizonY);
      const easeTail = Math.pow(Math.max(0, p.t - 0.08), 1.75);
      const y1 = horizonY + easeTail * (bottomY - horizonY);

      const x0 = vanishX + p.lane * (96 + ease * 360);
      const x1 = vanishX + p.lane * (96 + easeTail * 360);

      ctx.strokeStyle = p.isAmber
        ? `rgba(255, 176, 46, ${0.62 + this.noHover * 0.25})`
        : `rgba(0, 240, 255, ${0.68 + this.noHover * 0.25})`;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x0, y0);
      ctx.stroke();
    }
    ctx.restore();

    // 4. Tactical horizontal scanning sweep line
    const sweepNorm = (this.elapsed * 0.18 * boost) % 1;
    const sweepY = sweepNorm * h;
    const sweepGrad = ctx.createLinearGradient(0, sweepY - 34, 0, sweepY + 4);
    sweepGrad.addColorStop(0, 'rgba(0, 240, 255, 0)');
    sweepGrad.addColorStop(0.85, `rgba(0, 240, 255, ${0.07 + this.noHover * 0.06})`);
    sweepGrad.addColorStop(1, `rgba(0, 240, 255, ${0.22 + this.noHover * 0.14})`);
    ctx.fillStyle = sweepGrad;
    ctx.fillRect(0, sweepY - 34, w, 38);

    // 5. Rising neon cyan / amber data-motes
    for (let i = 0; i < this.motes.length; i++) {
      const m = this.motes[i];
      if (dt > 0) {
        m.y += m.vy * dt * boost;
        if (m.y < -0.06) {
          m.y = 1.05;
          m.x = (m.x + 0.29) % 1;
        }
      }

      const px = m.x * w;
      const py = m.y * h;
      const a = m.alpha * (0.72 + this.noHover * 0.28);
      const rgb = m.isAmber ? '255, 176, 46' : '0, 240, 255';

      // Vertical telemetry tail streak
      const tailLen = m.streak * (0.8 + this.noHover * 0.7);
      const tGrad = ctx.createLinearGradient(px, py, px, py + tailLen);
      tGrad.addColorStop(0, `rgba(${rgb}, ${a * 0.65})`);
      tGrad.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.strokeStyle = tGrad;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px, py + tailLen);
      ctx.stroke();

      // Crisp chamfered diamond mote head
      ctx.fillStyle = `rgba(${rgb}, ${a})`;
      const r = m.size;
      ctx.beginPath();
      ctx.moveTo(px, py - r);
      ctx.lineTo(px + r, py);
      ctx.lineTo(px, py + r);
      ctx.lineTo(px - r, py);
      ctx.closePath();
      ctx.fill();
    }
  }
}
