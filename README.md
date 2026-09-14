# 🌌 Celestia — Interactive Deep Space & Planetary Observatory

> A modern, responsive astronomical observatory and interactive physics laboratory exploring celestial worlds, Keplerian orbital dynamics, exoplanetary habitability, and procedural cosmic radio synthesis.

---

## 🚀 Live Demo & Repository

- **Live Deployment:** [https://vladykamarkiyan.github.io/celestia-space-observatory/](https://vladykamarkiyan.github.io/celestia-space-observatory/)
- **GitHub Repository:** [https://github.com/VladykaMarkiyan/celestia-space-observatory](https://github.com/VladykaMarkiyan/celestia-space-observatory)

---

## ✨ Architectural Features

### 1. 🪐 Planetary & Exoplanet Catalog
- **16 Meticulously Modeled Worlds:**
  - *The Sun (Sol)* — G2V yellow dwarf thermonuclear core.
  - *Inner Terrestrial Worlds* — Mercury, Venus (runaway greenhouse), Earth, Mars.
  - *Gas & Ice Giants* — Jupiter (Great Red Spot), Saturn (282,000 km rings), Uranus (98° axial tilt), Neptune (supersonic 2,100 km/h winds).
  - *Kuiper Belt Outposts* — Pluto (Sputnik Planitia nitrogen glaciers).
  - *Habitable Exoplanets & Extreme Worlds* — Proxima Centauri b (4.24 ly), TRAPPIST-1e (ocean world candidate), Kepler-452b (Earth's older cousin), 55 Cancri e (molten diamond super-Earth), WASP-76b (where it rains liquid iron), TOI-700 d (NASA TESS discovery).
- **Interactive Multi-Factor Filtering & Instant Search:** Filter by terrestrial, gas giant, ice giant, exoplanet, extreme world, or user favorites.
- **Deep Analytical Dossiers:** Modal view detailing semi-major axis, orbital period, escape velocity, surface gravity in $g$ and $\text{m/s}^2$, atmospheric composition breakdown, and historical discovery citations.

### 2. ⚡ Keplerian Orbital Dynamics Simulator
- **Real-Time 2D Canvas Physics:** Accurately models relative planetary speeds governed by Kepler's Third Law ($T^2 \propto a^3$).
- **Circumstellar Habitable Zone (Goldilocks Zone):** Soft luminous emerald band dynamically demarcating liquid water potential (0.95 AU to 1.45 AU).
- **Interactive Telemetry:** Click any planet or use the selector to inspect real-time true anomaly angle ($\theta$), orbital velocity in km/s, and simulated elapsed Earth days.
- **Controls:** Play/Pause, speed multipliers ($0.2\times$, $1\times$, $5\times$, $20\times$), and orbital trails toggle.

### 3. 🧬 Alien World Biometrics Calculator
- Compute your personal biological age and weight across alien gravitational fields:
  - Weight and gravity comparisons on Mercury, Venus, Moon, Mars, Jupiter ($2.53\times$), Saturn, Uranus, Neptune, Pluto, and the Sun ($27.9\times$).
  - **Vertical Leap Simulator:** Calculates how high you could jump on different planetary surfaces based on localized gravitational acceleration ($h = h_{\text{earth}} \times \frac{1}{g}$).
  - Full toggle between Metric (kg) and Imperial (lbs) units.

### 4. 📻 Procedural Cosmic Audio Synthesizer (Web Audio API)
- 100% in-browser algorithmic sound generation (no external audio assets required):
  - **Deep Space Drone:** 3-oscillator harmonic chord (108Hz fundamental + binaural beat frequencies).
  - **Solar Wind Turbulence:** Resonant bandpass-filtered pink noise sweeping with low-frequency modulation.
  - **Neutron Pulsar:** 1.4 Hz periodic electromagnetic pulse generator.
  - **Plasma Waves:** Frequency-modulated (FM) sine sweeps inspired by Voyager & Cassini magnetospheric telemetry.
- Real-time 64-bin dynamic audio oscilloscope / frequency visualizer canvas.

### 5. 🔭 Deep-Sky Objects & Astronomical Almanac
- Showcases deep space marvels: Carina Nebula (*Cosmic Cliffs*), Pillars of Creation (M16), Andromeda Galaxy (M31), Crab Nebula Pulsar Remnant (M1).
- Astronomical calendar highlighting annual meteor showers (Perseids, Geminids), planetary oppositions, and total lunar eclipses.

### 6. 🎨 Starfield Background & Accessibility
- Procedural multi-layer parallax starfield with realistic stellar spectral classes (O, B, A, F, G, K, M).
- Sporadic shooting stars / meteor plasma trails.
- Fully responsive design from mobile screens (< 640px) to ultra-wide 4K monitors.
- Full keyboard navigation:
  - <kbd>/</kbd> Focus search input
  - <kbd>Space</kbd> Toggle cosmic audio soundscape
  - <kbd>1</kbd> - <kbd>4</kbd> Switch between view sections
  - <kbd>Esc</kbd> Dismiss modal dossiers

---

## 🛠️ Tech Stack

- **Frontend:** Semantic HTML5, Vanilla JavaScript (ES Modules), Canvas 2D API, Web Audio API
- **Styling:** Modern CSS3 Custom Properties, CSS Grid, Flexbox, Glassmorphic Backdrop Filters
- **Fonts:** Google Fonts (*Outfit*, *Plus Jakarta Sans*, *JetBrains Mono*)
- **Tooling:** Vite, GitHub Actions

---

## 💻 Local Development

1. Clone the repository:
```bash
git clone https://github.com/VladykaMarkiyan/celestia-space-observatory.git
cd celestia-space-observatory
```

2. Start a local server:
```bash
# Using Node & npx
npx serve .

# Or using Python
python -m http.server 3000
```

3. Open `http://localhost:3000` in your browser.

---

## 📄 License

MIT License &copy; 2026 Markiyan Vladyka. All rights reserved.
