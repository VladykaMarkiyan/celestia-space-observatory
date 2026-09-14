/**
 * Celestia - Procedural Deep Space Starfield & Cosmic Dust Engine
 * Multi-layer parallax, stellar spectral classifications, and meteors.
 */

export class Starfield {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.stars = [];
    this.meteors = [];
    this.mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    this.animId = null;
    this.lastMeteorTime = 0;
    this.isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Stellar spectral colors: O (deep blue), B (light blue), A (white), F (yellow-white), G (yellow), K (orange), M (red)
    this.spectralColors = [
      '#93c5fd', // O/B class blue
      '#bfdbfe', // B class
      '#f8fafc', // A class pure white
      '#fef08a', // F/G class yellow
      '#fed7aa', // K class orange
      '#fca5a5'  // M class soft red
    ];

    this.init();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize(), { passive: true });

    window.addEventListener('mousemove', (e) => {
      // Normalize mouse offset between -1 and 1
      this.mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      this.mouse.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    this.generateStars(380);
    this.animate();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.scale(dpr, dpr);

    if (this.stars.length > 0) {
      this.repositionStars();
    }
  }

  generateStars(count) {
    this.stars = [];
    for (let i = 0; i < count; i++) {
      const layer = Math.random(); // 0 (far) to 1 (near)
      const color = this.spectralColors[Math.floor(Math.random() * this.spectralColors.length)];
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        baseRadius: layer * 1.5 + 0.4,
        layer: layer, // Parallax depth factor
        color: color,
        alpha: Math.random() * 0.7 + 0.3,
        twinkleSpeed: Math.random() * 0.03 + 0.005,
        twinklePhase: Math.random() * Math.PI * 2
      });
    }
  }

  repositionStars() {
    for (const star of this.stars) {
      if (star.x > this.width) star.x = Math.random() * this.width;
      if (star.y > this.height) star.y = Math.random() * this.height;
    }
  }

  spawnMeteor() {
    const startX = Math.random() * this.width * 1.2;
    const startY = Math.random() * (this.height * 0.3);
    const length = Math.random() * 120 + 80;
    const speed = Math.random() * 12 + 10;
    const angle = (Math.PI / 4) + (Math.random() * 0.2 - 0.1); // ~45 degrees diagonal

    this.meteors.push({
      x: startX,
      y: startY,
      dx: Math.cos(angle) * speed,
      dy: Math.sin(angle) * speed,
      length: length,
      alpha: 1.0,
      life: 1.0,
      decay: Math.random() * 0.02 + 0.015,
      color: Math.random() > 0.3 ? '#38bdf8' : '#34d399' // Cyan or emerald plasma streak
    });
  }

  animate(now = 0) {
    // Parallax damping
    this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.05;
    this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.05;

    this.ctx.clearRect(0, 0, this.width, this.height);

    // Random meteor trigger every 4 to 8 seconds
    if (!this.isReducedMotion && now - this.lastMeteorTime > (4000 + Math.random() * 4000)) {
      this.spawnMeteor();
      this.lastMeteorTime = now;
    }

    // Draw Stars
    for (const star of this.stars) {
      star.twinklePhase += star.twinkleSpeed;
      const twinkle = Math.sin(star.twinklePhase) * 0.3 + 0.7;
      const currentAlpha = Math.max(0.1, Math.min(1, star.alpha * twinkle));

      // Parallax shift based on depth layer
      const offsetX = this.isReducedMotion ? 0 : this.mouse.x * (star.layer * 25);
      const offsetY = this.isReducedMotion ? 0 : this.mouse.y * (star.layer * 25);

      const px = (star.x + offsetX + this.width) % this.width;
      const py = (star.y + offsetY + this.height) % this.height;

      this.ctx.save();
      this.ctx.globalAlpha = currentAlpha;
      this.ctx.fillStyle = star.color;

      if (star.layer > 0.8) {
        // Subtle starlight bloom for prominent foreground stars
        this.ctx.shadowBlur = 6;
        this.ctx.shadowColor = star.color;
      }

      this.ctx.beginPath();
      this.ctx.arc(px, py, star.baseRadius, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    }

    // Draw Meteors
    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i];
      m.x += m.dx;
      m.y += m.dy;
      m.life -= m.decay;

      if (m.life <= 0 || m.x < -100 || m.x > this.width + 100 || m.y > this.height + 100) {
        this.meteors.splice(i, 1);
        continue;
      }

      const grad = this.ctx.createLinearGradient(
        m.x, m.y,
        m.x - (m.dx / 12) * m.length,
        m.y - (m.dy / 12) * m.length
      );
      grad.addColorStop(0, `rgba(255, 255, 255, ${m.life})`);
      grad.addColorStop(0.2, m.color);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      this.ctx.save();
      this.ctx.strokeStyle = grad;
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.moveTo(m.x, m.y);
      this.ctx.lineTo(
        m.x - (m.dx / 12) * m.length,
        m.y - (m.dy / 12) * m.length
      );
      this.ctx.stroke();
      this.ctx.restore();
    }

    this.animId = requestAnimationFrame((t) => this.animate(t));
  }

  destroy() {
    if (this.animId) cancelAnimationFrame(this.animId);
  }
}
