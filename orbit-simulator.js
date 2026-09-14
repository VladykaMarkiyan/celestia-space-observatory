/**
 * Celestia - Interactive Keplerian Orbit & Planetary Physics Simulator
 * Renders celestial dynamics, habitable zones, and orbital telemetry.
 */

export class OrbitSimulator {
  constructor(canvasId, onSelectCallback) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.onSelect = onSelectCallback || (() => {});

    this.isPlaying = true;
    this.speedMultiplier = 1.0;
    this.showTrails = true;
    this.showHabitableZone = true;
    this.selectedPlanetId = "earth";
    this.hoveredPlanetId = null;

    // Relative scaled orbital layout for visual clarity and astronomical proportionality
    this.planets = [
      { id: "mercury", name: "Mercury", semiMajorAU: 0.39, displayRadius: 55, bodyRadius: 3.5, color: "#9ca3af", speedCoeff: 4.15, angle: Math.random() * Math.PI * 2, velocityKmS: 47.36 },
      { id: "venus", name: "Venus", semiMajorAU: 0.72, displayRadius: 90, bodyRadius: 5.5, color: "#eab308", speedCoeff: 1.62, angle: Math.random() * Math.PI * 2, velocityKmS: 35.02 },
      { id: "earth", name: "Earth", semiMajorAU: 1.00, displayRadius: 130, bodyRadius: 6.0, color: "#38bdf8", speedCoeff: 1.00, angle: Math.random() * Math.PI * 2, velocityKmS: 29.78 },
      { id: "mars", name: "Mars", semiMajorAU: 1.52, displayRadius: 175, bodyRadius: 4.2, color: "#f87171", speedCoeff: 0.53, angle: Math.random() * Math.PI * 2, velocityKmS: 24.07 },
      { id: "jupiter", name: "Jupiter", semiMajorAU: 5.20, displayRadius: 235, bodyRadius: 11.0, color: "#f59e0b", speedCoeff: 0.084, angle: Math.random() * Math.PI * 2, velocityKmS: 13.07 },
      { id: "saturn", name: "Saturn", semiMajorAU: 9.58, displayRadius: 300, bodyRadius: 9.0, color: "#fed7aa", speedCoeff: 0.034, angle: Math.random() * Math.PI * 2, velocityKmS: 9.69, hasRings: true },
      { id: "uranus", name: "Uranus", semiMajorAU: 19.20, displayRadius: 360, bodyRadius: 7.0, color: "#67e8f9", speedCoeff: 0.012, angle: Math.random() * Math.PI * 2, velocityKmS: 6.81 },
      { id: "neptune", name: "Neptune", semiMajorAU: 30.05, displayRadius: 415, bodyRadius: 6.8, color: "#3b82f6", speedCoeff: 0.006, angle: Math.random() * Math.PI * 2, velocityKmS: 5.43 }
    ];

    // Trails history buffer
    this.trails = new Map();
    this.planets.forEach(p => this.trails.set(p.id, []));

    this.simDaysElapsed = 0;
    this.lastFrameTime = performance.now();
    this.animId = null;

    this.init();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize(), { passive: true });

    // Click to select planet
    this.canvas.addEventListener('click', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      this.handleClick(clickX, clickY);
    });

    // Hover detection for interactive cursor
    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      this.handleHover(mx, my);
    });

    this.animate();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    this.width = rect.width || 800;
    this.height = rect.height || 540;
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.ctx.resetTransform();
    this.ctx.scale(dpr, dpr);

    this.centerX = this.width / 2;
    this.centerY = this.height / 2;
    this.scaleFactor = Math.min(this.width, this.height) / 900;
  }

  handleClick(x, y) {
    const hitRadius = 18;
    for (const p of this.planets) {
      const currentRadius = p.displayRadius * this.scaleFactor;
      const px = this.centerX + Math.cos(p.angle) * currentRadius;
      const py = this.centerY + Math.sin(p.angle) * currentRadius;
      const dist = Math.hypot(x - px, y - py);
      if (dist <= hitRadius + p.bodyRadius) {
        this.selectPlanet(p.id);
        return;
      }
    }
  }

  handleHover(x, y) {
    const hitRadius = 18;
    let found = false;
    for (const p of this.planets) {
      const currentRadius = p.displayRadius * this.scaleFactor;
      const px = this.centerX + Math.cos(p.angle) * currentRadius;
      const py = this.centerY + Math.sin(p.angle) * currentRadius;
      const dist = Math.hypot(x - px, y - py);
      if (dist <= hitRadius + p.bodyRadius) {
        this.canvas.style.cursor = 'pointer';
        this.hoveredPlanetId = p.id;
        found = true;
        break;
      }
    }
    if (!found) {
      this.canvas.style.cursor = 'default';
      this.hoveredPlanetId = null;
    }
  }

  selectPlanet(id) {
    this.selectedPlanetId = id;
    const p = this.planets.find(item => item.id === id);
    if (p) {
      this.onSelect(p);
    }
  }

  setSpeed(multiplier) {
    this.speedMultiplier = multiplier;
  }

  togglePlay() {
    this.isPlaying = !this.isPlaying;
    return this.isPlaying;
  }

  toggleTrails() {
    this.showTrails = !this.showTrails;
    if (!this.showTrails) {
      this.trails.forEach(t => t.length = 0);
    }
    return this.showTrails;
  }

  toggleHabitableZone() {
    this.showHabitableZone = !this.showHabitableZone;
    return this.showHabitableZone;
  }

  animate() {
    const now = performance.now();
    const dt = (now - this.lastFrameTime) / 1000;
    this.lastFrameTime = now;

    if (this.isPlaying) {
      // 1 real second = 15 Earth days at 1.0x
      const daysPerSec = 15 * this.speedMultiplier;
      this.simDaysElapsed += daysPerSec * dt;

      for (const p of this.planets) {
        // Orbital angular velocity: 2PI / (365.25 / speedCoeff)
        const angularSpeed = (Math.PI * 2 / (365.25 / p.speedCoeff)) * daysPerSec * dt;
        p.angle = (p.angle + angularSpeed) % (Math.PI * 2);

        if (this.showTrails) {
          const currentRadius = p.displayRadius * this.scaleFactor;
          const px = this.centerX + Math.cos(p.angle) * currentRadius;
          const py = this.centerY + Math.sin(p.angle) * currentRadius;
          const trail = this.trails.get(p.id);
          trail.push({ x: px, y: py });
          if (trail.length > 50) trail.shift();
        }
      }
    }

    this.render();
    this.animId = requestAnimationFrame(() => this.animate());
  }

  render() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    // Habitable Zone (Goldilocks zone between 0.95 AU and 1.45 AU)
    if (this.showHabitableZone) {
      const hzInner = 120 * this.scaleFactor;
      const hzOuter = 168 * this.scaleFactor;
      const hzGrad = this.ctx.createRadialGradient(
        this.centerX, this.centerY, hzInner,
        this.centerX, this.centerY, hzOuter
      );
      hzGrad.addColorStop(0, 'rgba(16, 185, 129, 0.02)');
      hzGrad.addColorStop(0.5, 'rgba(16, 185, 129, 0.08)');
      hzGrad.addColorStop(1, 'rgba(16, 185, 129, 0.0)');

      this.ctx.save();
      this.ctx.fillStyle = hzGrad;
      this.ctx.beginPath();
      this.ctx.arc(this.centerX, this.centerY, hzOuter, 0, Math.PI * 2);
      this.ctx.arc(this.centerX, this.centerY, hzInner, 0, Math.PI * 2, true);
      this.ctx.fill();

      // Habitable zone boundary rings
      this.ctx.strokeStyle = 'rgba(16, 185, 129, 0.2)';
      this.ctx.setLineDash([4, 6]);
      this.ctx.beginPath();
      this.ctx.arc(this.centerX, this.centerY, (hzInner + hzOuter) / 2, 0, Math.PI * 2);
      this.ctx.stroke();

      this.ctx.fillStyle = 'rgba(16, 185, 129, 0.6)';
      this.ctx.font = '10px "JetBrains Mono", monospace';
      this.ctx.fillText("CIRCUMSTELLAR HABITABLE ZONE (0.95 - 1.45 AU)", this.centerX + 15, this.centerY - hzInner - 6);
      this.ctx.restore();
    }

    // Draw Orbit Guideline Circles
    for (const p of this.planets) {
      const r = p.displayRadius * this.scaleFactor;
      this.ctx.save();
      this.ctx.strokeStyle = p.id === this.selectedPlanetId ? 'rgba(56, 189, 248, 0.4)' : 'rgba(255, 255, 255, 0.07)';
      this.ctx.lineWidth = p.id === this.selectedPlanetId ? 1.5 : 1;
      this.ctx.beginPath();
      this.ctx.arc(this.centerX, this.centerY, r, 0, Math.PI * 2);
      this.ctx.stroke();
      this.ctx.restore();
    }

    // Draw Planetary Fading Trails
    if (this.showTrails) {
      this.trails.forEach((trailPoints, id) => {
        if (trailPoints.length < 2) return;
        const planet = this.planets.find(p => p.id === id);
        this.ctx.save();
        for (let i = 1; i < trailPoints.length; i++) {
          const alpha = (i / trailPoints.length) * 0.4;
          this.ctx.strokeStyle = planet.color;
          this.ctx.globalAlpha = alpha;
          this.ctx.lineWidth = 1.5;
          this.ctx.beginPath();
          this.ctx.moveTo(trailPoints[i - 1].x, trailPoints[i - 1].y);
          this.ctx.lineTo(trailPoints[i].x, trailPoints[i].y);
          this.ctx.stroke();
        }
        this.ctx.restore();
      });
    }

    // Draw Sun at Center
    this.ctx.save();
    const sunRadius = 16 * this.scaleFactor;
    const sunGlow = this.ctx.createRadialGradient(
      this.centerX, this.centerY, sunRadius * 0.5,
      this.centerX, this.centerY, sunRadius * 3.5
    );
    sunGlow.addColorStop(0, '#fef08a');
    sunGlow.addColorStop(0.3, 'rgba(245, 158, 11, 0.8)');
    sunGlow.addColorStop(0.7, 'rgba(239, 68, 68, 0.25)');
    sunGlow.addColorStop(1, 'rgba(239, 68, 68, 0)');

    this.ctx.fillStyle = sunGlow;
    this.ctx.beginPath();
    this.ctx.arc(this.centerX, this.centerY, sunRadius * 3.5, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = '#fef08a';
    this.ctx.shadowColor = '#f59e0b';
    this.ctx.shadowBlur = 15;
    this.ctx.beginPath();
    this.ctx.arc(this.centerX, this.centerY, sunRadius, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();

    // Draw Planets
    for (const p of this.planets) {
      const currentRadius = p.displayRadius * this.scaleFactor;
      const px = this.centerX + Math.cos(p.angle) * currentRadius;
      const py = this.centerY + Math.sin(p.angle) * currentRadius;
      const isSelected = p.id === this.selectedPlanetId;
      const isHovered = p.id === this.hoveredPlanetId;

      this.ctx.save();

      // Saturn Rings
      if (p.hasRings) {
        this.ctx.save();
        this.ctx.translate(px, py);
        this.ctx.rotate(Math.PI / 6);
        this.ctx.strokeStyle = 'rgba(254, 215, 170, 0.5)';
        this.ctx.lineWidth = 2.5;
        this.ctx.beginPath();
        this.ctx.ellipse(0, 0, p.bodyRadius * 2.2, p.bodyRadius * 0.8, 0, 0, Math.PI * 2);
        this.ctx.stroke();
        this.ctx.restore();
      }

      // Planet Body
      this.ctx.fillStyle = p.color;
      this.ctx.shadowColor = p.color;
      this.ctx.shadowBlur = isSelected ? 16 : (isHovered ? 10 : 4);
      this.ctx.beginPath();
      this.ctx.arc(px, py, p.bodyRadius, 0, Math.PI * 2);
      this.ctx.fill();

      // Selection Radar Reticle
      if (isSelected) {
        this.ctx.strokeStyle = '#38bdf8';
        this.ctx.lineWidth = 1.5;
        this.ctx.setLineDash([3, 3]);
        this.ctx.beginPath();
        this.ctx.arc(px, py, p.bodyRadius + 8, 0, Math.PI * 2);
        this.ctx.stroke();

        // Planet Label
        this.ctx.setLineDash([]);
        this.ctx.fillStyle = '#38bdf8';
        this.ctx.font = 'bold 11px "Plus Jakarta Sans", sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(p.name.toUpperCase(), px, py - p.bodyRadius - 12);
      } else if (isHovered) {
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '10px "Plus Jakarta Sans", sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(p.name, px, py - p.bodyRadius - 8);
      }

      this.ctx.restore();
    }
  }

  getSelectedPlanetData() {
    const p = this.planets.find(item => item.id === this.selectedPlanetId);
    if (!p) return null;

    const angleDeg = Math.round((p.angle * (180 / Math.PI)) % 360);
    return {
      id: p.id,
      name: p.name,
      semiMajorAU: p.semiMajorAU,
      velocityKmS: p.velocityKmS,
      currentAngleDeg: angleDeg,
      daysElapsed: Math.round(this.simDaysElapsed)
    };
  }

  destroy() {
    if (this.animId) cancelAnimationFrame(this.animId);
  }
}
