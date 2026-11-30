/**
 * Celestia - Deep Space Observatory Main Application Controller
 */

import { CELESTIAL_BODIES, DEEP_SKY_OBJECTS, ASTRONOMICAL_EVENTS } from './celestial-data.js';
import { Starfield } from './starfield.js';
import { OrbitSimulator } from './orbit-simulator.js';
import { CosmicAudioSynthesizer } from './audio-synthesizer.js';
import { runBrowserAgent } from './ai-assistant.js';

class CelestiaApp {
  constructor() {
    this.bodies = CELESTIAL_BODIES;
    this.deepSky = DEEP_SKY_OBJECTS;
    this.events = ASTRONOMICAL_EVENTS;

    this.activeFilter = 'all';
    this.searchQuery = '';
    this.favorites = this.loadFavorites();
    this.weightUnit = 'kg'; // 'kg' or 'lbs'
    this.userAge = 25;
    this.userWeight = 70;

    this.starfield = null;
    this.orbitSim = null;
    this.synth = null;

    this.init();
  }

  init() {
    // 1. Initialize Engines
    this.starfield = new Starfield('starfield-canvas');
    this.synth = new CosmicAudioSynthesizer('audio-visualizer-canvas');
    this.orbitSim = new OrbitSimulator('orbit-canvas', (planet) => this.onOrbitPlanetSelected(planet));

    // 2. Setup DOM Event Listeners
    this.setupNavigation();
    this.setupCatalogFilters();
    this.setupSearch();
    this.setupOrbitControls();
    this.setupBiometricsCalculator();
    this.setupAudioControls();
    this.setupDeepSkyGallery();
    this.setupEventsFeed();
    this.setupAiAssistant();
    this.setupModal();
    this.setupKeyboardShortcuts();

    // 3. Render Initial State
    this.renderCatalog();
    this.updateOrbitTelemetry();
    this.calculateBiometrics();
    this.updateFavoritesCount();

    // Start periodic telemetry refresh for orbit simulator
    setInterval(() => {
      if (document.getElementById('view-orbit').classList.contains('active-view')) {
        this.updateOrbitTelemetry();
      }
    }, 100);
  }

  loadFavorites() {
    try {
      const stored = localStorage.getItem('celestia_favorites');
      return stored ? JSON.parse(stored) : ['earth', 'kepler-452b'];
    } catch (e) {
      return ['earth', 'kepler-452b'];
    }
  }

  saveFavorites() {
    try {
      localStorage.setItem('celestia_favorites', JSON.stringify(this.favorites));
    } catch (e) {}
    this.updateFavoritesCount();
  }

  toggleFavorite(id, e) {
    if (e) e.stopPropagation();
    const idx = this.favorites.indexOf(id);
    if (idx > -1) {
      this.favorites.splice(idx, 1);
    } else {
      this.favorites.push(id);
    }
    this.saveFavorites();
    this.renderCatalog();
  }

  updateFavoritesCount() {
    const badge = document.getElementById('favorites-badge');
    if (badge) {
      badge.textContent = this.favorites.length;
    }
  }

  // Navigation Tabs
  setupNavigation() {
    const navButtons = document.querySelectorAll('[data-view-target]');
    navButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetView = btn.getAttribute('data-view-target');
        this.switchView(targetView);
      });
    });

    // Mobile navigation toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-toggle');
    const navMenu = document.getElementById('main-nav');
    if (mobileMenuBtn && navMenu) {
      mobileMenuBtn.addEventListener('click', () => {
        navMenu.classList.toggle('nav-open');
        const isOpen = navMenu.classList.contains('nav-open');
        mobileMenuBtn.setAttribute('aria-expanded', isOpen);
      });
    }
  }

  switchView(viewId) {
    // Update active nav button
    document.querySelectorAll('[data-view-target]').forEach(b => {
      const isCurrent = b.getAttribute('data-view-target') === viewId;
      b.classList.toggle('active', isCurrent);
      b.setAttribute('aria-selected', isCurrent);
    });

    // Update active section
    document.querySelectorAll('.view-section').forEach(sec => {
      sec.classList.remove('active-view');
    });

    const targetSection = document.getElementById(`view-${viewId}`);
    if (targetSection) {
      targetSection.classList.add('active-view');
    }

    // Trigger canvas resize if switching to orbit view
    if (viewId === 'orbit' && this.orbitSim) {
      setTimeout(() => this.orbitSim.resize(), 50);
    }

    // Close mobile nav if open
    const navMenu = document.getElementById('main-nav');
    if (navMenu) navMenu.classList.remove('nav-open');
  }

  // Catalog Filtering & Search
  setupCatalogFilters() {
    const filterPills = document.querySelectorAll('.filter-pill');
    filterPills.forEach(pill => {
      pill.addEventListener('click', () => {
        filterPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        this.activeFilter = pill.getAttribute('data-filter');
        this.renderCatalog();
      });
    });

    const favoritesFilterBtn = document.getElementById('filter-favorites-btn');
    if (favoritesFilterBtn) {
      favoritesFilterBtn.addEventListener('click', () => {
        filterPills.forEach(p => p.classList.remove('active'));
        favoritesFilterBtn.classList.add('active');
        this.activeFilter = 'favorites';
        this.renderCatalog();
      });
    }
  }

  setupSearch() {
    const searchInput = document.getElementById('catalog-search-input');
    const clearBtn = document.getElementById('search-clear-btn');

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.toLowerCase().trim();
        if (clearBtn) clearBtn.style.display = this.searchQuery ? 'block' : 'none';
        this.renderCatalog();
      });
    }

    if (clearBtn && searchInput) {
      clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        this.searchQuery = '';
        clearBtn.style.display = 'none';
        searchInput.focus();
        this.renderCatalog();
      });
    }
  }

  renderCatalog() {
    const grid = document.getElementById('catalog-grid');
    if (!grid) return;

    let filtered = this.bodies.filter(body => {
      if (this.activeFilter === 'favorites') {
        return this.favorites.includes(body.id);
      }
      if (this.activeFilter !== 'all') {
        if (this.activeFilter === 'terrestrial') return body.category === 'terrestrial';
        if (this.activeFilter === 'gas-giant') return body.category === 'gas-giant';
        if (this.activeFilter === 'ice-giant') return body.category === 'ice-giant';
        if (this.activeFilter === 'exoplanet') return body.category === 'exoplanet';
        if (this.activeFilter === 'extreme') return body.category === 'extreme';
      }
      return true;
    });

    if (this.searchQuery) {
      filtered = filtered.filter(body => {
        return body.name.toLowerCase().includes(this.searchQuery) ||
               body.tagline.toLowerCase().includes(this.searchQuery) ||
               body.badge.toLowerCase().includes(this.searchQuery) ||
               body.discovery.toLowerCase().includes(this.searchQuery);
      });
    }

    const countLabel = document.getElementById('catalog-results-count');
    if (countLabel) {
      countLabel.textContent = `${filtered.length} celestial worlds found`;
    }

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🔭</div>
          <h3>No Celestial Worlds Matched</h3>
          <p>No astronomical bodies found matching your current filter criteria.</p>
          <button class="btn btn-secondary" id="reset-search-btn">Reset Filters</button>
        </div>
      `;
      const resetBtn = document.getElementById('reset-search-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          this.searchQuery = '';
          this.activeFilter = 'all';
          const input = document.getElementById('catalog-search-input');
          if (input) input.value = '';
          document.querySelectorAll('.filter-pill').forEach(p => {
            p.classList.toggle('active', p.getAttribute('data-filter') === 'all');
          });
          this.renderCatalog();
        });
      }
      return;
    }

    grid.innerHTML = filtered.map(body => {
      const isFav = this.favorites.includes(body.id);
      const habitabilityPercent = Math.round(body.habitabilityScore * 100);
      const habitabilityClass = habitabilityPercent > 75 ? 'score-high' : (habitabilityPercent > 30 ? 'score-mid' : 'score-low');

      return `
        <article class="celestial-card" data-body-id="${body.id}" style="--world-color: ${body.color}; --world-glow: ${body.glowColor};">
          <header class="card-header">
            <span class="badge badge-category">${body.badge}</span>
            <button class="favorite-btn ${isFav ? 'active' : ''}" 
                    aria-label="${isFav ? 'Remove from favorites' : 'Add to favorites'}"
                    data-favorite-id="${body.id}">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="${isFav ? '#f59e0b' : 'none'}" stroke="${isFav ? '#f59e0b' : 'currentColor'}" stroke-width="2">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
              </svg>
            </button>
          </header>

          <div class="planet-visual-wrapper">
            <div class="planet-orb ${body.surfaceTexture}" style="background: radial-gradient(circle at 35% 35%, ${body.color}, ${body.secondaryColor}); box-shadow: 0 0 25px ${body.glowColor};">
              ${body.hasRings ? `<div class="planet-ring" style="border-color: ${body.color};"></div>` : ''}
            </div>
          </div>

          <div class="card-body">
            <h3 class="planet-name">${body.name}</h3>
            <p class="planet-tagline">${body.tagline}</p>

            <div class="specs-mini-grid">
              <div class="spec-mini-item">
                <span class="spec-label">Distance</span>
                <span class="spec-val">${body.distanceAU === 0 ? 'Center' : body.distanceAU + ' AU'}</span>
              </div>
              <div class="spec-mini-item">
                <span class="spec-label">Orbit Year</span>
                <span class="spec-val">${body.orbitPeriodDays < 1 ? (body.orbitPeriodDays * 24).toFixed(1) + ' hrs' : Math.round(body.orbitPeriodDays) + ' d'}</span>
              </div>
              <div class="spec-mini-item">
                <span class="spec-label">Gravity</span>
                <span class="spec-val">${body.gravityG} g</span>
              </div>
              <div class="spec-mini-item">
                <span class="spec-label">Mean Temp</span>
                <span class="spec-val">${body.meanTempC}°C</span>
              </div>
            </div>

            <div class="habitability-bar-container">
              <div class="habitability-header">
                <span class="habitability-label">Habitability Potential</span>
                <span class="habitability-val ${habitabilityClass}">${habitabilityPercent}%</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill ${habitabilityClass}" style="width: ${Math.max(5, habitabilityPercent)}%;"></div>
              </div>
            </div>
          </div>

          <footer class="card-footer">
            <button class="btn btn-outline-cyber inspect-btn" data-inspect-id="${body.id}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              Inspect Dossier
            </button>
            <button class="btn btn-icon play-sound-btn" data-sound="${body.soundType}" data-name="${body.name}" title="Listen to Radio Frequencies">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>
            </button>
          </footer>
        </article>
      `;
    }).join('');

    // Attach card event listeners
    grid.querySelectorAll('.inspect-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-inspect-id');
        this.openDossierModal(id);
      });
    });

    grid.querySelectorAll('.favorite-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.getAttribute('data-favorite-id');
        this.toggleFavorite(id, e);
      });
    });

    grid.querySelectorAll('.play-sound-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const sound = btn.getAttribute('data-sound');
        const name = btn.getAttribute('data-name');
        this.synth.play(sound);
        this.updateAudioUIState(true, sound, name);
      });
    });
  }

  // Modal Dossier
  setupModal() {
    const modal = document.getElementById('dossier-modal');
    const closeBtn = document.getElementById('modal-close-btn');

    if (closeBtn && modal) {
      closeBtn.addEventListener('click', () => this.closeModal());
    }

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) this.closeModal();
      });
    }
  }

  openDossierModal(id) {
    const body = this.bodies.find(b => b.id === id);
    if (!body) return;

    const modal = document.getElementById('dossier-modal');
    const container = document.getElementById('modal-content-area');
    if (!modal || !container) return;

    const atmosphereBars = body.atmosphere.map(gas => `
      <div class="gas-item">
        <div class="gas-info">
          <span class="gas-name">${gas.element}</span>
          <span class="gas-percent">${gas.percent}%</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width: ${gas.percent}%; background: ${body.color};"></div>
        </div>
      </div>
    `).join('');

    const featuresList = body.notableFeatures.map(f => `
      <li class="feature-item">
        <span class="feature-bullet" style="color: ${body.color}">✦</span>
        <span>${f}</span>
      </li>
    `).join('');

    container.innerHTML = `
      <div class="modal-dossier-header" style="--world-color: ${body.color}">
        <div class="dossier-hero-badge">${body.badge}</div>
        <h2 class="dossier-title">${body.name}</h2>
        <p class="dossier-tagline">${body.tagline}</p>
      </div>

      <div class="modal-dossier-grid">
        <div class="dossier-left-col">
          <div class="modal-planet-showcase">
            <div class="planet-orb ${body.surfaceTexture}" style="width: 140px; height: 140px; background: radial-gradient(circle at 35% 35%, ${body.color}, ${body.secondaryColor}); box-shadow: 0 0 35px ${body.glowColor};">
              ${body.hasRings ? `<div class="planet-ring" style="width: 220px; height: 45px; border-color: ${body.color};"></div>` : ''}
            </div>
          </div>

          <div class="telemetry-table-wrapper">
            <h4 class="section-micro-title">Astrophysical Metrics</h4>
            <table class="telemetry-table">
              <tbody>
                <tr><td>Semi-Major Axis:</td><td>${body.distanceAU === 0 ? 'N/A (Center)' : body.distanceAU + ' AU'}</td></tr>
                <tr><td>Distance from Star:</td><td>${body.distanceKm}</td></tr>
                <tr><td>Orbital Velocity:</td><td>${body.orbitSpeedKmS} km/s</td></tr>
                <tr><td>Sidereal Orbit Period:</td><td>${body.orbitPeriodDays < 1 ? (body.orbitPeriodDays * 24).toFixed(2) + ' hours' : body.orbitPeriodDays + ' Earth days'}</td></tr>
                <tr><td>Surface Gravity:</td><td>${body.gravityG} g (${(body.gravityG * 9.807).toFixed(2)} m/s²)</td></tr>
                <tr><td>Equatorial Radius:</td><td>${body.radiusKm.toLocaleString()} km (${body.radiusEarths} Earths)</td></tr>
                <tr><td>Mass Ratio:</td><td>${body.massEarths} Earths</td></tr>
                <tr><td>Temperature Regime:</td><td>${body.tempRange}</td></tr>
                <tr><td>Confirmed Moons:</td><td>${body.moonsCount}</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="dossier-right-col">
          <div class="dossier-section">
            <h4 class="section-micro-title">Astrophysical Synopsis</h4>
            <p class="dossier-desc">${body.description}</p>
          </div>

          <div class="dossier-section">
            <h4 class="section-micro-title">Key Geological & Extreme Features</h4>
            <ul class="features-list">${featuresList}</ul>
          </div>

          <div class="dossier-section">
            <h4 class="section-micro-title">Atmospheric Composition</h4>
            <div class="atmosphere-bars-grid">${atmosphereBars}</div>
          </div>

          <div class="dossier-section">
            <h4 class="section-micro-title">Discovery History</h4>
            <p class="discovery-text">📡 <strong>Record:</strong> ${body.discovery}</p>
          </div>

          <div class="dossier-actions">
            <button class="btn btn-primary" id="modal-listen-audio-btn" data-sound="${body.soundType}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>
              Synthesize Cosmic Frequency
            </button>
            <button class="btn btn-outline" id="modal-focus-orbit-btn" data-planet-id="${body.id}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="4"></circle></svg>
              Simulate in Orbit Canvas
            </button>
          </div>
        </div>
      </div>
    `;

    // Modal button bindings
    const audioBtn = document.getElementById('modal-listen-audio-btn');
    if (audioBtn) {
      audioBtn.addEventListener('click', () => {
        this.synth.play(body.soundType);
        this.updateAudioUIState(true, body.soundType, body.name);
      });
    }

    const orbitBtn = document.getElementById('modal-focus-orbit-btn');
    if (orbitBtn) {
      orbitBtn.addEventListener('click', () => {
        this.closeModal();
        this.switchView('orbit');
        const orbitPlanet = this.orbitSim.planets.find(p => p.id === body.id);
        if (orbitPlanet) {
          this.orbitSim.selectPlanet(body.id);
        }
      });
    }

    modal.classList.add('modal-open');
    document.body.style.overflow = 'hidden';
  }

  closeModal() {
    const modal = document.getElementById('dossier-modal');
    if (modal) modal.classList.remove('modal-open');
    document.body.style.overflow = '';
  }

  // Orbit Simulator Controls
  setupOrbitControls() {
    const playPauseBtn = document.getElementById('orbit-play-btn');
    if (playPauseBtn) {
      playPauseBtn.addEventListener('click', () => {
        const isPlaying = this.orbitSim.togglePlay();
        playPauseBtn.innerHTML = isPlaying ? 
          `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg> Pause` :
          `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg> Resume`;
      });
    }

    const speedButtons = document.querySelectorAll('[data-orbit-speed]');
    speedButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        speedButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const speed = parseFloat(btn.getAttribute('data-orbit-speed'));
        this.orbitSim.setSpeed(speed);
      });
    });

    const trailsToggle = document.getElementById('orbit-trails-toggle');
    if (trailsToggle) {
      trailsToggle.addEventListener('change', (e) => {
        this.orbitSim.toggleTrails();
      });
    }

    const hzToggle = document.getElementById('orbit-hz-toggle');
    if (hzToggle) {
      hzToggle.addEventListener('change', (e) => {
        this.orbitSim.toggleHabitableZone();
      });
    }

    const planetSelector = document.getElementById('orbit-planet-select');
    if (planetSelector) {
      planetSelector.addEventListener('change', (e) => {
        this.orbitSim.selectPlanet(e.target.value);
        this.updateOrbitTelemetry();
      });
    }
  }

  onOrbitPlanetSelected(planet) {
    const selector = document.getElementById('orbit-planet-select');
    if (selector) selector.value = planet.id;
    this.updateOrbitTelemetry();
  }

  updateOrbitTelemetry() {
    if (!this.orbitSim) return;
    const data = this.orbitSim.getSelectedPlanetData();
    if (!data) return;

    const nameEl = document.getElementById('telemetry-planet-name');
    const angleEl = document.getElementById('telemetry-angle');
    const speedEl = document.getElementById('telemetry-velocity');
    const distEl = document.getElementById('telemetry-distance');
    const daysEl = document.getElementById('telemetry-days');

    if (nameEl) nameEl.textContent = data.name;
    if (angleEl) angleEl.textContent = `${data.currentAngleDeg}°`;
    if (speedEl) speedEl.textContent = `${data.velocityKmS.toFixed(2)} km/s`;
    if (distEl) distEl.textContent = `${data.semiMajorAU.toFixed(2)} AU (${(data.semiMajorAU * 149.6).toFixed(1)}M km)`;
    if (daysEl) daysEl.textContent = `${data.daysElapsed.toLocaleString()} Earth Days`;
  }

  // Biometrics Calculator
  setupBiometricsCalculator() {
    const ageInput = document.getElementById('calc-age-input');
    const weightInput = document.getElementById('calc-weight-input');
    const unitToggleKg = document.getElementById('unit-kg-btn');
    const unitToggleLbs = document.getElementById('unit-lbs-btn');

    const triggerRecalc = () => {
      this.userAge = parseFloat(ageInput.value) || 0;
      this.userWeight = parseFloat(weightInput.value) || 0;
      this.calculateBiometrics();
    };

    if (ageInput) ageInput.addEventListener('input', triggerRecalc);
    if (weightInput) weightInput.addEventListener('input', triggerRecalc);

    if (unitToggleKg && unitToggleLbs) {
      unitToggleKg.addEventListener('click', () => {
        if (this.weightUnit !== 'kg') {
          this.weightUnit = 'kg';
          unitToggleKg.classList.add('active');
          unitToggleLbs.classList.remove('active');
          if (weightInput) weightInput.value = (parseFloat(weightInput.value) / 2.20462).toFixed(1);
          triggerRecalc();
        }
      });

      unitToggleLbs.addEventListener('click', () => {
        if (this.weightUnit !== 'lbs') {
          this.weightUnit = 'lbs';
          unitToggleLbs.classList.add('active');
          unitToggleKg.classList.remove('active');
          if (weightInput) weightInput.value = (parseFloat(weightInput.value) * 2.20462).toFixed(1);
          triggerRecalc();
        }
      });
    }
  }

  calculateBiometrics() {
    const age = Math.max(1, this.userAge);
    const weight = Math.max(1, this.userWeight);
    const unit = this.weightUnit;

    const resultsContainer = document.getElementById('biometrics-results-grid');
    if (!resultsContainer) return;

    // Relative worlds for gravity and age comparison
    const comparisons = [
      { name: "Mercury", orbitalPeriodYears: 0.2408, gravity: 0.38, color: "#9ca3af" },
      { name: "Venus", orbitalPeriodYears: 0.6152, gravity: 0.91, color: "#eab308" },
      { name: "Earth's Moon", orbitalPeriodYears: 1.0, gravity: 0.166, color: "#e2e8f0" },
      { name: "Mars", orbitalPeriodYears: 1.8808, gravity: 0.38, color: "#f87171" },
      { name: "Jupiter", orbitalPeriodYears: 11.862, gravity: 2.53, color: "#f59e0b" },
      { name: "Saturn", orbitalPeriodYears: 29.447, gravity: 1.06, color: "#fed7aa" },
      { name: "Uranus", orbitalPeriodYears: 84.016, gravity: 0.89, color: "#67e8f9" },
      { name: "Neptune", orbitalPeriodYears: 164.79, gravity: 1.14, color: "#3b82f6" },
      { name: "Pluto", orbitalPeriodYears: 247.92, gravity: 0.063, color: "#cbd5e1" },
      { name: "The Sun", orbitalPeriodYears: 230000000, gravity: 27.9, color: "#fbbf24" }
    ];

    // Earth base vertical jump baseline: 0.50 meters (~20 inches)
    const baseJumpMeters = 0.5;

    resultsContainer.innerHTML = comparisons.map(item => {
      const worldAge = (age / item.orbitalPeriodYears).toFixed(1);
      const worldWeight = (weight * item.gravity).toFixed(1);
      const jumpHeightM = Math.min(10, (baseJumpMeters / item.gravity)).toFixed(2);

      return `
        <div class="biometric-card" style="--world-accent: ${item.color};">
          <div class="bio-card-header">
            <h4 class="bio-world-name">${item.name}</h4>
            <span class="bio-gravity-tag">${item.gravity}× Gravity</span>
          </div>

          <div class="bio-metrics-list">
            <div class="bio-metric">
              <span class="bio-label">Your Age</span>
              <span class="bio-val">${worldAge} <small>years old</small></span>
            </div>
            <div class="bio-metric">
              <span class="bio-label">Your Weight</span>
              <span class="bio-val">${worldWeight} <small>${unit}</small></span>
            </div>
            <div class="bio-metric">
              <span class="bio-label">Vertical Jump</span>
              <span class="bio-val">${jumpHeightM} <small>meters</small></span>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  // Audio Controls
  setupAudioControls() {
    const playBtn = document.getElementById('global-audio-toggle');
    const presetSelect = document.getElementById('audio-preset-select');
    const volumeSlider = document.getElementById('audio-volume-slider');

    if (playBtn) {
      playBtn.addEventListener('click', () => {
        const isPlaying = this.synth.toggle();
        this.updateAudioUIState(isPlaying, this.synth.activePreset);
      });
    }

    if (presetSelect) {
      presetSelect.addEventListener('change', (e) => {
        this.synth.setPreset(e.target.value);
        this.updateAudioUIState(this.synth.isPlaying, e.target.value);
      });
    }

    if (volumeSlider) {
      volumeSlider.addEventListener('input', (e) => {
        const vol = parseFloat(e.target.value);
        this.synth.setVolume(vol);
      });
    }
  }

  updateAudioUIState(isPlaying, preset, customName = null) {
    const playBtn = document.getElementById('global-audio-toggle');
    const label = document.getElementById('audio-status-label');
    const presetSelect = document.getElementById('audio-preset-select');

    if (playBtn) {
      playBtn.classList.toggle('playing', isPlaying);
      playBtn.innerHTML = isPlaying ?
        `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>` :
        `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>`;
    }

    if (label) {
      const presetNames = {
        'deep-space': 'Deep Cosmic Drone (108Hz)',
        'solar-wind': 'Solar Wind Turbulence',
        'pulsar': 'Neutron Pulsar (1.4Hz)',
        'plasma-waves': 'Planetary Plasma Waves'
      };
      label.textContent = isPlaying ? `Synthesizing: ${customName || presetNames[preset] || preset}` : 'Audio Paused (Click to stream)';
    }

    if (presetSelect && preset) {
      presetSelect.value = preset;
    }
  }

  // Deep Sky Showcase
  setupDeepSkyGallery() {
    const galleryContainer = document.getElementById('deep-sky-grid');
    if (!galleryContainer) return;

    galleryContainer.innerHTML = this.deepSky.map(item => `
      <article class="deep-sky-card" style="--sky-color: ${item.color};">
        <header class="deep-sky-header">
          <span class="catalog-code">${item.catalog}</span>
          <span class="badge badge-sky">${item.type}</span>
        </header>

        <div class="deep-sky-body">
          <h3 class="deep-sky-title">${item.name}</h3>
          <p class="deep-sky-constellation">Constellation: <strong>${item.constellation}</strong> &bull; ${item.distanceLy}</p>
          <p class="deep-sky-desc">${item.description}</p>
          <div class="jwst-highlight-box">
            <span class="jwst-icon">🔭</span>
            <p><strong>JWST / HST Discovery:</strong> ${item.jwstHighlight}</p>
          </div>
        </div>

        <footer class="deep-sky-footer">
          <div class="tag-row">
            ${item.tags.map(t => `<span class="tag-pill">#${t}</span>`).join('')}
          </div>
        </footer>
      </article>
    `).join('');
  }

  // Astronomical Events Feed
  setupEventsFeed() {
    const eventsContainer = document.getElementById('events-feed-grid');
    if (!eventsContainer) return;

    eventsContainer.innerHTML = this.events.map(ev => `
      <div class="event-card">
        <div class="event-date-badge">${ev.date}</div>
        <h4 class="event-title">${ev.title}</h4>
        <div class="event-meta">
          <span><strong>Type:</strong> ${ev.type}</span>
          <span><strong>Radiant:</strong> ${ev.radiant}</span>
          <span><strong>Activity:</strong> ${ev.rate}</span>
        </div>
        <p class="event-desc">${ev.description}</p>
      </div>
    `).join('');
  }

  setupAiAssistant() {
    const form = document.getElementById('ai-query-form');
    const input = document.getElementById('ai-query-input');
    const container = document.getElementById('ai-result-container');
    if (!form || !input || !container) return;

    const executeQuery = (q) => {
      if (!q.trim()) return;
      const result = runBrowserAgent(q);
      const { response, trace, baseline } = result;

      const statusColors = {
        answered: '#10b981',
        unanswerable: '#f59e0b',
        injection_blocked: '#f43f5e',
        budget_exceeded: '#f43f5e',
      };
      const badgeColor = statusColors[response.status] || '#38bdf8';

      const citationsHtml =
        response.citations && response.citations.length > 0
          ? response.citations
              .map(
                (cid) =>
                  `<button type="button" class="ai-citation-chip" data-cite-id="${cid}" title="Відкрити досьє [${cid}]">[${cid}]</button>`,
              )
              .join(' ')
          : '<span class="text-muted">немає (відмова / заблоковано)</span>';

      const calcHtml = response.calculations
        ? `<div class="ai-calc-box">
             <div class="section-micro-title">Компонент 2 · Точні фізичні розрахунки (Structured Tools & Zod)</div>
             <div class="ai-calc-grid">
               ${Object.entries(response.calculations)
                 .map(
                   ([k, v]) =>
                     `<div class="ai-calc-item"><span class="ai-calc-key">${k}:</span> <span class="ai-calc-val">${v}</span></div>`,
                 )
                 .join('')}
             </div>
           </div>`
        : '';

      const stepsHtml = trace.steps
        .map(
          (s) =>
            `<div class="ai-trace-step">
               <span class="ai-step-num">Крок ${s.step}</span>
               <span class="ai-step-action">${s.action}${s.toolName ? ` (${s.toolName})` : ''}</span>
               <span class="ai-step-summary">${s.summary}</span>
               <span class="ai-step-tok">${s.tokens} tok</span>
             </div>`,
        )
        .join('');

      container.innerHTML = `
        <div class="ai-response-panel">
          <div class="ai-status-header">
            <div class="ai-status-badges">
              <span class="ai-status-pill" style="border-color:${badgeColor};color:${badgeColor};">
                Status: ${response.status.toUpperCase()}
              </span>
              <span class="ai-status-pill">Confidence: ${response.confidence}</span>
              <span class="ai-status-pill">Stop: ${trace.stopReason}</span>
            </div>
            <div class="ai-budget-meter">
              Бюджет: <strong>${trace.steps.length}/${trace.maxSteps} кроків</strong> &bull;
              <strong>${trace.totalTokens}/${trace.maxTokens} токенів</strong> &bull;
              <strong>${trace.durationMs} мс</strong> &bull;
              <strong>$0.00</strong>
            </div>
          </div>

          <div class="ai-answer-body">
            <div class="section-micro-title">Відповідь Агента</div>
            <p class="ai-answer-text">${response.answer}</p>
            <div class="ai-citations-row">
              <strong>Компонент 1 · Цитати джерел (Hybrid RAG):</strong> ${citationsHtml}
            </div>
          </div>

          ${calcHtml}

          <div class="ai-baseline-compare">
            <strong>Порівняння з Базовим варіантом (Baseline Keyword Search):</strong>
            found=<code>${baseline.found}</code>, matchedIds=<code>[${baseline.matchedIds.join(', ')}]</code>
            ${!baseline.found && response.status === 'answered' ? ' <span style="color:#10b981;">(Агент знайшов відповідь там, де Baseline не впорався!)</span>' : ''}
            ${baseline.found && response.status === 'injection_blocked' ? ' <span style="color:#10b981;">(Агент заблокував атаку, яку Baseline пропустив!)</span>' : ''}
          </div>

          <div class="ai-trace-box">
            <div class="section-micro-title">Компонент 3 · Траса Власного Агентного Циклу (ExecutionTrace)</div>
            ${stepsHtml || '<div class="ai-trace-step">Цикл зупинено на Крок 0 (Untrusted Input Boundary) — 0 токенів витрачено.</div>'}
          </div>
        </div>
      `;

      container.querySelectorAll('.ai-citation-chip').forEach((btn) => {
        btn.addEventListener('click', () => {
          const cid = btn.getAttribute('data-cite-id');
          const body = this.bodies.find((b) => b.id === cid);
          if (body) {
            this.openModal(body);
          }
        });
      });
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      executeQuery(input.value);
    });

    document.querySelectorAll('.ai-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const q = btn.getAttribute('data-ai-query');
        if (q) {
          input.value = q;
          executeQuery(q);
        }
      });
    });

    // Run default query on load
    executeQuery(input.value);
  }

  // Global Keyboard Shortcuts
  setupKeyboardShortcuts() {
    window.addEventListener('keydown', (e) => {
      // Ignore if typing inside text input
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
        if (e.key === 'Escape') {
          document.activeElement.blur();
        }
        return;
      }

      if (e.key === '/') {
        e.preventDefault();
        const searchInput = document.getElementById('catalog-search-input');
        if (searchInput) {
          this.switchView('catalog');
          searchInput.focus();
        }
      } else if (e.code === 'Space') {
        e.preventDefault();
        const isPlaying = this.synth.toggle();
        this.updateAudioUIState(isPlaying, this.synth.activePreset);
      } else if (e.key === 'Escape') {
        this.closeModal();
      } else if (e.key === '1') {
        this.switchView('catalog');
      } else if (e.key === '2') {
        this.switchView('orbit');
      } else if (e.key === '3') {
        this.switchView('biometrics');
      } else if (e.key === '4') {
        this.switchView('deep-sky');
      }
    });
  }
}

// Initialize on DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  window.celestiaApp = new CelestiaApp();
});
