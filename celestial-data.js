/**
 * Celestia Deep Space Observatory - Astronomical Database
 * Real-world astrophysical telemetry, metrics, and spectral data
 */

export const CELESTIAL_BODIES = [
  {
    id: "sun",
    name: "The Sun (Sol)",
    tagline: "G2V Main-Sequence Yellow Dwarf Star",
    category: "star",
    badge: "Parent Star",
    color: "#fbbf24",
    secondaryColor: "#f97316",
    glowColor: "rgba(251, 191, 36, 0.4)",
    distanceAU: 0,
    distanceKm: "0 km (Center)",
    orbitPeriodDays: 0,
    orbitSpeedKmS: 0,
    radiusKm: 696340,
    radiusEarths: 109.2,
    massEarths: 333000,
    gravityG: 27.9,
    meanTempC: 5505,
    tempRange: "5,505°C (surface) / 15,000,000°C (core)",
    atmosphere: [
      { element: "Hydrogen (H₂)", percent: 73.46 },
      { element: "Helium (He)", percent: 24.85 },
      { element: "Oxygen & Carbon", percent: 1.2 },
      { element: "Iron & Neon", percent: 0.49 }
    ],
    habitabilityScore: 0.0,
    discovery: "Prehistoric (Known since antiquity)",
    description: "The gravitational anchor and thermonuclear powerhouse of our solar system. The Sun fuses 600 million metric tons of hydrogen into helium every second, generating solar wind and coronal mass ejections that shape the heliosphere across 120 astronomical units.",
    notableFeatures: [
      "Powers 99.86% of total Solar System mass",
      "Thermonuclear core fusion creates solar wind aurorae",
      "11-year magnetic solar cycle and sunspot polarity reversal"
    ],
    surfaceTexture: "sun-corona",
    hasRings: false,
    moonsCount: 8, // Major planets
    soundType: "solar-wind"
  },
  {
    id: "mercury",
    name: "Mercury",
    tagline: "The Sun-Scorched Metallic Messenger",
    category: "terrestrial",
    badge: "Inner Terrestrial",
    color: "#9ca3af",
    secondaryColor: "#6b7280",
    glowColor: "rgba(156, 163, 175, 0.3)",
    distanceAU: 0.387,
    distanceKm: "57.9 million km",
    orbitPeriodDays: 87.97,
    orbitSpeedKmS: 47.36,
    radiusKm: 2439.7,
    radiusEarths: 0.383,
    massEarths: 0.055,
    gravityG: 0.38,
    meanTempC: 167,
    tempRange: "-180°C (Night) to +430°C (Day)",
    atmosphere: [
      { element: "Oxygen (Trace)", percent: 42.0 },
      { element: "Sodium (Exosphere)", percent: 29.0 },
      { element: "Hydrogen", percent: 22.0 },
      { element: "Helium & Potassium", percent: 7.0 }
    ],
    habitabilityScore: 0.02,
    discovery: "Recorded by Sumerians (~3,000 BCE)",
    description: "The closest planet to the Sun and smallest major world in the solar system. Mercury possesses an enormous iron core comprising 70% of its radius, creating a global magnetic field despite its diminutive size.",
    notableFeatures: [
      "Caloris Basin: 1,550 km wide impact crater",
      "Extreme temperature swings of over 600°C between day and night",
      "Permanent water ice confirmed in shadowed polar craters by MESSENGER"
    ],
    surfaceTexture: "rocky-cratered",
    hasRings: false,
    moonsCount: 0,
    soundType: "pulsar"
  },
  {
    id: "venus",
    name: "Venus",
    tagline: "Runaway Greenhouse & Acid Clouds",
    category: "terrestrial",
    badge: "Inner Terrestrial",
    color: "#eab308",
    secondaryColor: "#ca8a04",
    glowColor: "rgba(234, 179, 8, 0.35)",
    distanceAU: 0.723,
    distanceKm: "108.2 million km",
    orbitPeriodDays: 224.7,
    orbitSpeedKmS: 35.02,
    radiusKm: 6051.8,
    radiusEarths: 0.949,
    massEarths: 0.815,
    gravityG: 0.91,
    meanTempC: 464,
    tempRange: "464°C uniform day & night",
    atmosphere: [
      { element: "Carbon Dioxide (CO₂)", percent: 96.5 },
      { element: "Nitrogen (N₂)", percent: 3.5 },
      { element: "Sulfur Dioxide (SO₂)", percent: 0.015 },
      { element: "Water Vapor", percent: 0.002 }
    ],
    habitabilityScore: 0.05,
    discovery: "Babylonian text Venus Tablet of Ammisaduqa (1581 BCE)",
    description: "Earth's catastrophic twin. Trapped beneath suffocating opaque clouds of sulfuric acid with surface atmospheric pressures exceeding 92 atmospheres (equivalent to 900 meters deep in Earth's ocean). It rotates backward relative to most planets.",
    notableFeatures: [
      "Super-rotating atmosphere circles the planet every 4 Earth days",
      "Surface hot enough to melt lead due to hyper-greenhouse effect",
      "Retrograde rotation: Sun rises in the west and sets in the east"
    ],
    surfaceTexture: "volcanic-sulfur",
    hasRings: false,
    moonsCount: 0,
    soundType: "solar-wind"
  },
  {
    id: "earth",
    name: "Earth (Terra)",
    tagline: "The Living Blue Marble of the Cosmos",
    category: "terrestrial",
    badge: "Habitable Cradle",
    color: "#38bdf8",
    secondaryColor: "#10b981",
    glowColor: "rgba(56, 189, 248, 0.4)",
    distanceAU: 1.000,
    distanceKm: "149.6 million km",
    orbitPeriodDays: 365.25,
    orbitSpeedKmS: 29.78,
    radiusKm: 6371.0,
    radiusEarths: 1.000,
    massEarths: 1.000,
    gravityG: 1.00,
    meanTempC: 15,
    tempRange: "-89.2°C (Antarctica) to +56.7°C (Death Valley)",
    atmosphere: [
      { element: "Nitrogen (N₂)", percent: 78.08 },
      { element: "Oxygen (O₂)", percent: 20.95 },
      { element: "Argon (Ar)", percent: 0.93 },
      { element: "Carbon Dioxide & Trace", percent: 0.04 }
    ],
    habitabilityScore: 1.00,
    discovery: "The birthplace of humanity",
    description: "The only known haven for life in the observable universe. Blessed with active plate tectonics, a protective magnetosphere powered by a liquid outer iron core, and abundant liquid oceans covering 70.8% of the planetary crust.",
    notableFeatures: [
      "Active geodynamo magnetosphere shields against cosmic radiation",
      "Hydrological cycle with dynamic liquid surface water",
      "Rich biodiversity with millions of eukaryotic and prokaryotic species"
    ],
    surfaceTexture: "blue-marble",
    hasRings: false,
    moonsCount: 1, // Luna
    soundType: "deep-space"
  },
  {
    id: "mars",
    name: "Mars",
    tagline: "The Oxidized Red Frontier",
    category: "terrestrial",
    badge: "Outer Terrestrial",
    color: "#f87171",
    secondaryColor: "#dc2626",
    glowColor: "rgba(248, 113, 113, 0.35)",
    distanceAU: 1.524,
    distanceKm: "227.9 million km",
    orbitPeriodDays: 686.98,
    orbitSpeedKmS: 24.07,
    radiusKm: 3389.5,
    radiusEarths: 0.532,
    massEarths: 0.107,
    gravityG: 0.38,
    meanTempC: -63,
    tempRange: "-140°C (Polar winter) to +20°C (Equatorial summer)",
    atmosphere: [
      { element: "Carbon Dioxide (CO₂)", percent: 95.32 },
      { element: "Nitrogen (N₂)", percent: 2.6 },
      { element: "Argon (Ar)", percent: 1.9 },
      { element: "Oxygen & Water", percent: 0.18 }
    ],
    habitabilityScore: 0.64,
    discovery: "Egyptian astronomers (~1534 BCE)",
    description: "A rust-coated desert world bearing the geologic scars of an ancient, warmer, wetter past with dried river deltas and massive paleolakes. Target of humankind's next monumental leap in planetary exploration.",
    notableFeatures: [
      "Olympus Mons: Tallest volcano in the solar system (21.9 km high)",
      "Valles Marineris: Grand canyon 4,000 km long and up to 7 km deep",
      "Polar ice caps of water ice and seasonal frozen carbon dioxide"
    ],
    surfaceTexture: "iron-oxide",
    hasRings: false,
    moonsCount: 2, // Phobos & Deimos
    soundType: "pulsar"
  },
  {
    id: "jupiter",
    name: "Jupiter",
    tagline: "Colossus of the Solar System",
    category: "gas-giant",
    badge: "Gas Giant",
    color: "#f59e0b",
    secondaryColor: "#d97706",
    glowColor: "rgba(245, 158, 11, 0.4)",
    distanceAU: 5.204,
    distanceKm: "778.5 million km",
    orbitPeriodDays: 4332.59, // 11.86 yrs
    orbitSpeedKmS: 13.07,
    radiusKm: 69911.0,
    radiusEarths: 10.97,
    massEarths: 317.8,
    gravityG: 2.53,
    meanTempC: -110,
    tempRange: "-110°C (Cloud tops) to +24,000°C (Core)",
    atmosphere: [
      { element: "Hydrogen (H₂)", percent: 89.8 },
      { element: "Helium (He)", percent: 10.2 },
      { element: "Methane & Ammonia", percent: 0.3 },
      { element: "Water Vapor & Ethane", percent: 0.05 }
    ],
    habitabilityScore: 0.08,
    discovery: "Galileo Galilei discovered 4 moons (1610)",
    description: "More massive than all other solar system planets combined. Possessing a roaring magnetosphere spanning millions of kilometers and an inner mantle of liquid metallic hydrogen conducting unimaginable electrical currents.",
    notableFeatures: [
      "The Great Red Spot: An anticyclonic storm larger than Earth raging 350+ years",
      "Liquid metallic hydrogen mantle generating titanic magnetic dynamo",
      "Galilean moons harboring subsurface oceans (Europa, Ganymede, Callisto)"
    ],
    surfaceTexture: "jupiter-bands",
    hasRings: true,
    moonsCount: 95,
    soundType: "deep-space"
  },
  {
    id: "saturn",
    name: "Saturn",
    tagline: "The Crowned Jewel of Ice & Rings",
    category: "gas-giant",
    badge: "Gas Giant",
    color: "#fed7aa",
    secondaryColor: "#f59e0b",
    glowColor: "rgba(254, 215, 170, 0.35)",
    distanceAU: 9.582,
    distanceKm: "1.434 billion km",
    orbitPeriodDays: 10759.22, // 29.45 yrs
    orbitSpeedKmS: 9.69,
    radiusKm: 58232.0,
    radiusEarths: 9.14,
    massEarths: 95.2,
    gravityG: 1.06,
    meanTempC: -140,
    tempRange: "-140°C (1 bar level) to +11,700°C (Core)",
    atmosphere: [
      { element: "Hydrogen (H₂)", percent: 96.3 },
      { element: "Helium (He)", percent: 3.25 },
      { element: "Methane (CH₄)", percent: 0.45 },
      { element: "Ammonia & Hydrogen Deuteride", percent: 0.02 }
    ],
    habitabilityScore: 0.10,
    discovery: "Christiaan Huygens deduced true ring nature (1655)",
    description: "The least dense planet in the solar system (less dense than liquid water). Surrounded by an ethereal, razor-thin disc of billions of water-ice boulders and dust particles extending 282,000 km into the void.",
    notableFeatures: [
      "Spectacular ring system 282,000 km wide but only ~10 meters thick",
      "Hexagonal jet stream vortex orbiting Saturn's North Pole",
      "Ocean moon Enceladus spewing cryovolcanic geysers into the E-ring"
    ],
    surfaceTexture: "saturn-haze",
    hasRings: true,
    moonsCount: 146,
    soundType: "plasma-waves"
  },
  {
    id: "uranus",
    name: "Uranus",
    tagline: "The Sideways Tilted Ice Giant",
    category: "ice-giant",
    badge: "Ice Giant",
    color: "#67e8f9",
    secondaryColor: "#06b6d4",
    glowColor: "rgba(103, 232, 249, 0.35)",
    distanceAU: 19.201,
    distanceKm: "2.871 billion km",
    orbitPeriodDays: 30685.4, // 84.01 yrs
    orbitSpeedKmS: 6.81,
    radiusKm: 25362.0,
    radiusEarths: 3.98,
    massEarths: 14.5,
    gravityG: 0.89,
    meanTempC: -195,
    tempRange: "-224°C (Coldest atmospheric record) to +4,700°C (Core)",
    atmosphere: [
      { element: "Hydrogen (H₂)", percent: 82.5 },
      { element: "Helium (He)", percent: 15.2 },
      { element: "Methane (CH₄)", percent: 2.3 },
      { element: "Hydrogen Deuteride", percent: 0.009 }
    ],
    habitabilityScore: 0.05,
    discovery: "William Herschel via telescope (March 13, 1781)",
    description: "An ice giant wrapped in cyan methane smog with an unprecedented axial tilt of 97.77 degrees. Uranus literally rolls along its orbital path around the Sun like a cosmic bowling ball, resulting in 42-year unbroken polar day and night cycles.",
    notableFeatures: [
      "98° axial tilt caused by ancient giant impact collision",
      "Coldest planetary atmosphere in the solar system at -224°C",
      "13 faint dark rings and 28 retrograde/irregular outer moons"
    ],
    surfaceTexture: "cyan-methane",
    hasRings: true,
    moonsCount: 28,
    soundType: "plasma-waves"
  },
  {
    id: "neptune",
    name: "Neptune",
    tagline: "The Supersonic Cobalt Tempest",
    category: "ice-giant",
    badge: "Ice Giant",
    color: "#3b82f6",
    secondaryColor: "#1d4ed8",
    glowColor: "rgba(59, 130, 246, 0.4)",
    distanceAU: 30.047,
    distanceKm: "4.495 billion km",
    orbitPeriodDays: 60189.0, // 164.8 yrs
    orbitSpeedKmS: 5.43,
    radiusKm: 24622.0,
    radiusEarths: 3.86,
    massEarths: 17.1,
    gravityG: 1.14,
    meanTempC: -201,
    tempRange: "-218°C (Upper atmosphere) to +7,000°C (Superionic core)",
    atmosphere: [
      { element: "Hydrogen (H₂)", percent: 80.0 },
      { element: "Helium (He)", percent: 19.0 },
      { element: "Methane (CH₄)", percent: 1.5 },
      { element: "Ethane & Acetylene", percent: 0.01 }
    ],
    habitabilityScore: 0.04,
    discovery: "Johann Galle via Urbain Le Verrier math prediction (1846)",
    description: "The stormiest world in the outer solar system, where wind speeds whip through freezing clouds of frozen methane crystals at supersonic velocities exceeding 2,100 km/h. First planet discovered through pure mathematical prediction.",
    notableFeatures: [
      "Supersonic atmospheric winds reaching 2,100 km/h",
      "Mantle of hot 'superionic water' where oxygen crystallizes while protons flow",
      "Cryovolcanic moon Triton orbiting backward in captured retrograde orbit"
    ],
    surfaceTexture: "deep-neptune",
    hasRings: true,
    moonsCount: 16,
    soundType: "deep-space"
  },
  {
    id: "pluto",
    name: "Pluto (134340 Pluto)",
    tagline: "The Cryo-Glacial Kuiper Outpost",
    category: "terrestrial",
    badge: "Dwarf Planet",
    color: "#cbd5e1",
    secondaryColor: "#94a3b8",
    glowColor: "rgba(203, 213, 225, 0.3)",
    distanceAU: 39.482,
    distanceKm: "5.906 billion km",
    orbitPeriodDays: 90560.0, // 248 yrs
    orbitSpeedKmS: 4.74,
    radiusKm: 1188.3,
    radiusEarths: 0.186,
    massEarths: 0.0022,
    gravityG: 0.063,
    meanTempC: -229,
    tempRange: "-233°C to -223°C",
    atmosphere: [
      { element: "Nitrogen (N₂)", percent: 99.0 },
      { element: "Methane (CH₄)", percent: 0.5 },
      { element: "Carbon Monoxide (CO)", percent: 0.5 }
    ],
    habitabilityScore: 0.09,
    discovery: "Clyde Tombaugh at Lowell Observatory (1930)",
    description: "A geological wonderland revealed by New Horizons in 2015. Features a brilliant heart-shaped nitrogen ice sheet (Sputnik Planitia), water-ice mountains rising 3,500 meters, and a dynamic cryovolcanic mantle.",
    notableFeatures: [
      "Tombaugh Regio: Massive 1,000 km heart-shaped nitrogen glacier",
      "Convecting ice cells circulating like boiling water on geological timescales",
      "Tidally locked binary relationship with giant moon Charon"
    ],
    surfaceTexture: "nitrogen-ice",
    hasRings: false,
    moonsCount: 5,
    soundType: "pulsar"
  },
  {
    id: "proxima-b",
    name: "Proxima Centauri b",
    tagline: "Our Nearest Habitable Zone Neighbor",
    category: "exoplanet",
    badge: "Exoplanet (4.24 ly)",
    color: "#f43f5e",
    secondaryColor: "#be123c",
    glowColor: "rgba(244, 63, 94, 0.4)",
    distanceAU: 0.0485, // From parent M-dwarf
    distanceKm: "40.1 trillion km (4.24 ly)",
    orbitPeriodDays: 11.186,
    orbitSpeedKmS: 47.0,
    radiusKm: 6817.0,
    radiusEarths: 1.07,
    massEarths: 1.17,
    gravityG: 1.02,
    meanTempC: -39,
    tempRange: "-39°C (Equilibrium without atmosphere)",
    atmosphere: [
      { element: "Carbon Dioxide (modeled)", percent: 60.0 },
      { element: "Nitrogen (modeled)", percent: 35.0 },
      { element: "Water Vapor & Argon", percent: 5.0 }
    ],
    habitabilityScore: 0.87,
    discovery: "European Southern Observatory (ESO) Doppler survey (2016)",
    description: "The closest known exoplanet to Earth. Orbits the red dwarf Proxima Centauri well within its habitable zone. Due to its proximity to the parent star, it is likely tidally locked with a permanent day side and night side.",
    notableFeatures: [
      "4.24 light-years from Earth: Reachable with beamed light sails within 25 years",
      "Receives 65% of Earth's stellar flux from its red dwarf host",
      "Subject to stellar flares 100x more energetic than typical solar flares"
    ],
    surfaceTexture: "red-dwarf-rock",
    hasRings: false,
    moonsCount: 0,
    soundType: "deep-space"
  },
  {
    id: "trappist-1e",
    name: "TRAPPIST-1e",
    tagline: "Temperate Compact Ocean Candidate",
    category: "exoplanet",
    badge: "Exoplanet (39.5 ly)",
    color: "#0ea5e9",
    secondaryColor: "#0284c7",
    glowColor: "rgba(14, 165, 233, 0.4)",
    distanceAU: 0.029,
    distanceKm: "373.7 trillion km (39.5 ly)",
    orbitPeriodDays: 6.10,
    orbitSpeedKmS: 54.0,
    radiusKm: 5861.0,
    radiusEarths: 0.92,
    massEarths: 0.69,
    gravityG: 0.93,
    meanTempC: -22,
    tempRange: "-22°C (Equilibrium) / Potential temperate ocean surface",
    atmosphere: [
      { element: "Water Vapor (H₂O)", percent: 45.0 },
      { element: "Nitrogen (N₂)", percent: 40.0 },
      { element: "Carbon Dioxide (CO₂)", percent: 15.0 }
    ],
    habitabilityScore: 0.92,
    discovery: "Spitzer Space Telescope & TRAPPIST survey (2017)",
    description: "Considered by astrobiologists to be one of the most promising habitable world candidates ever cataloged. It boasts an Earth-like density, moderate irradiation, and high likelihood of retaining a stable water ocean.",
    notableFeatures: [
      "Earth Similarity Index (ESI) of 0.92",
      "One of 7 Earth-sized worlds packed into a resonant laplace orbital resonance",
      "High priority observation target for James Webb Space Telescope transmission spectroscopy"
    ],
    surfaceTexture: "ocean-world",
    hasRings: false,
    moonsCount: 0,
    soundType: "plasma-waves"
  },
  {
    id: "kepler-452b",
    name: "Kepler-452b",
    tagline: "Earth's Older & Larger Super-Cousin",
    category: "exoplanet",
    badge: "Exoplanet (1,402 ly)",
    color: "#10b981",
    secondaryColor: "#059669",
    glowColor: "rgba(16, 185, 129, 0.4)",
    distanceAU: 1.046,
    distanceKm: "13,260 trillion km (1,402 ly)",
    orbitPeriodDays: 384.8,
    orbitSpeedKmS: 29.1,
    radiusKm: 10385.0,
    radiusEarths: 1.63,
    massEarths: 5.0,
    gravityG: 1.9,
    meanTempC: -8,
    tempRange: "-8°C to +30°C (with greenhouse effect)",
    atmosphere: [
      { element: "Dense Steam & CO₂", percent: 70.0 },
      { element: "Nitrogen (N₂)", percent: 25.0 },
      { element: "Sulfur Compounds", percent: 5.0 }
    ],
    habitabilityScore: 0.83,
    discovery: "NASA Kepler Space Telescope (July 23, 2015)",
    description: "The first near-Earth-size world found in the habitable zone of a star very much like our Sun (G2V type). Kepler-452b's star is 6 billion years old—1.5 billion years older than our Sun—giving us a preview of Earth's far evolutionary future.",
    notableFeatures: [
      "Orbit of 385 days closely mimics Earth's 365-day year",
      "Host star is 1.5 billion years older than our Sun, illuminating Earth's future fate",
      "Super-Earth with enhanced volcanic mantle activity and dense cloud canopy"
    ],
    surfaceTexture: "super-earth",
    hasRings: false,
    moonsCount: 1,
    soundType: "deep-space"
  },
  {
    id: "cancri-55e",
    name: "55 Cancri e (Janssen)",
    tagline: "The Diamond & Magma Super-World",
    category: "extreme",
    badge: "Extreme World (41 ly)",
    color: "#f97316",
    secondaryColor: "#b45309",
    glowColor: "rgba(249, 115, 22, 0.45)",
    distanceAU: 0.0154,
    distanceKm: "387.9 trillion km (41 ly)",
    orbitPeriodDays: 0.736, // 17.7 hours!
    orbitSpeedKmS: 228.0,
    radiusKm: 12423.0,
    radiusEarths: 1.95,
    massEarths: 8.63,
    gravityG: 2.27,
    meanTempC: 2400,
    tempRange: "1,400°C (Nightside) to 2,700°C (Dayside magma sea)",
    atmosphere: [
      { element: "Carbon Monoxide (CO)", percent: 45.0 },
      { element: "Carbon Dioxide (CO₂)", percent: 35.0 },
      { element: "Silicate Vapors (SiO)", percent: 20.0 }
    ],
    habitabilityScore: 0.0,
    discovery: "Radial velocity survey by Texas/San Francisco astronomers (2004)",
    description: "A hellish super-Earth orbiting so close to its parent star that a full year elapses in less than 18 hours. The surface is a global bubbling ocean of incandescent liquid silicate lava, while intense interior pressure compresses carbon into crystalline diamond.",
    notableFeatures: [
      "Year lasts only 17 hours and 41 minutes",
      "Interior carbon-to-oxygen ratio indicates rich diamond mantle strata",
      "JWST detected evidence of a secondary mineralized atmosphere evaporating into space"
    ],
    surfaceTexture: "molten-magma",
    hasRings: false,
    moonsCount: 0,
    soundType: "solar-wind"
  },
  {
    id: "wasp-76b",
    name: "WASP-76b",
    tagline: "The World Where It Rains Liquid Iron",
    category: "extreme",
    badge: "Extreme World (634 ly)",
    color: "#ef4444",
    secondaryColor: "#991b1b",
    glowColor: "rgba(239, 68, 68, 0.5)",
    distanceAU: 0.033,
    distanceKm: "6,000 trillion km (634 ly)",
    orbitPeriodDays: 1.81,
    orbitSpeedKmS: 180.0,
    radiusKm: 132000.0,
    radiusEarths: 20.7, // Puffy hot jupiter
    massEarths: 292.0,
    gravityG: 0.68,
    meanTempC: 2200,
    tempRange: "1,500°C (Night) to 2,400°C (Day)",
    atmosphere: [
      { element: "Vaporized Iron (Fe)", percent: 12.0 },
      { element: "Molecular Hydrogen (H₂)", percent: 80.0 },
      { element: "Titanium Oxide & Sodium", percent: 8.0 }
    ],
    habitabilityScore: 0.0,
    discovery: "SuperWASP transit search project (2013)",
    description: "An ultra-hot giant planet tidally locked to its host star. On the scorching day side, temperatures exceed 2,400°C—hot enough to vaporize metals. Ferocious 18,000 km/h winds sweep iron vapor to the cooler night side, where it condenses and falls as liquid iron rain.",
    notableFeatures: [
      "Precipitation consists of molten droplets of metallic iron",
      "Extreme day-night temperature gradient of almost 1,000°C",
      "Puffed up to nearly double Jupiter's radius by violent stellar insolation"
    ],
    surfaceTexture: "iron-storm",
    hasRings: false,
    moonsCount: 0,
    soundType: "solar-wind"
  },
  {
    id: "toi-700d",
    name: "TOI-700 d",
    tagline: "NASA TESS First Habitable-Zone Earth-Size Discovery",
    category: "exoplanet",
    badge: "Exoplanet (101.4 ly)",
    color: "#22c55e",
    secondaryColor: "#15803d",
    glowColor: "rgba(34, 197, 94, 0.4)",
    distanceAU: 0.163,
    distanceKm: "959 trillion km (101.4 ly)",
    orbitPeriodDays: 37.42,
    orbitSpeedKmS: 32.2,
    radiusKm: 7263.0,
    radiusEarths: 1.14,
    massEarths: 1.72,
    gravityG: 1.32,
    meanTempC: -4,
    tempRange: "-4°C (Global average climate equilibrium)",
    atmosphere: [
      { element: "Nitrogen-dominated (modeled)", percent: 75.0 },
      { element: "Carbon Dioxide", percent: 15.0 },
      { element: "Water Vapor & Cloud", percent: 10.0 }
    ],
    habitabilityScore: 0.90,
    discovery: "NASA Transiting Exoplanet Survey Satellite (TESS, Jan 2020)",
    description: "The crown jewel discovery of NASA's TESS mission. Orbits a quiet, low-activity M dwarf star that exhibits virtually no super-flares, drastically increasing the likelihood of an intact, life-sustaining atmosphere.",
    notableFeatures: [
      "Receives 86% of the energy that Earth receives from the Sun",
      "Quiet red dwarf star eliminates deadly atmospheric stripping flares",
      "Computer simulations confirm potential for stable, ice-free global oceans"
    ],
    surfaceTexture: "tess-oasis",
    hasRings: false,
    moonsCount: 0,
    soundType: "deep-space"
  }
];

export const DEEP_SKY_OBJECTS = [
  {
    id: "carina-nebula",
    name: "Carina Nebula (NGC 3372)",
    catalog: "NGC 3372 / 'Cosmic Cliffs'",
    type: "Emission & Star-Forming Nursery",
    distanceLy: "7,500 light-years",
    constellation: "Carina (The Keel)",
    jwstHighlight: "JWST NIRCam captured previously invisible protostellar jets punching through colossal hydrocarbon gas ridges.",
    color: "#f59e0b",
    tags: ["Nebula", "JWST", "Star Nursery"],
    description: "A gigantic cauldron of star birth over 300 light-years across. Home to Trumpler 14 and the volatile hypergiant star Eta Carinae, which teeters on the verge of a cataclysmic supernova."
  },
  {
    id: "pillars-of-creation",
    name: "Pillars of Creation (M16)",
    catalog: "Messier 16 / Eagle Nebula",
    type: "Interstellar Elephant Trunks",
    distanceLy: "6,500 light-years",
    constellation: "Serpens",
    jwstHighlight: "Infrared vision reveals newborn stars appearing as crimson spheres embedded in towering dust columns 4 light-years high.",
    color: "#06b6d4",
    tags: ["Messier", "Columns", "Star Formation"],
    description: "Iconic towering tendrils of cold molecular hydrogen gas and dust sculpted by the ferocious ultraviolet radiation of nearby massive young O and B stars."
  },
  {
    id: "andromeda-galaxy",
    name: "Andromeda Galaxy (M31)",
    catalog: "Messier 31 / NGC 224",
    type: "Barred Spiral Galaxy",
    distanceLy: "2.537 million light-years",
    constellation: "Andromeda",
    jwstHighlight: "Contains over one trillion stars and is currently colliding with the Milky Way at 110 kilometers per second.",
    color: "#8b5cf6",
    tags: ["Galaxy", "Spiral", "Milky Way Collision"],
    description: "The largest member of our Local Group of galaxies. Visible to the naked eye under dark skies, spanning 220,000 light-years from spiral tip to tip."
  },
  {
    id: "crab-nebula",
    name: "Crab Nebula (M1)",
    catalog: "Messier 1 / NGC 1952",
    type: "Pulsar Wind Supernova Remnant",
    distanceLy: "6,500 light-years",
    constellation: "Taurus",
    jwstHighlight: "At its core lies a superdense neutron star spinning 30.2 times per second, emitting synchronized electromagnetic pulses.",
    color: "#ec4899",
    tags: ["Supernova", "Pulsar", "Historical 1054"],
    description: "The expanding debris cloud from a supernova witnessed and recorded by Chinese, Japanese, and Arab astronomers in July 1054 CE, glowing brighter than Venus for weeks."
  }
];

export const ASTRONOMICAL_EVENTS = [
  {
    title: "Perseid Meteor Shower Peak",
    date: "August 12-13 (Annual)",
    type: "Meteor Shower",
    radiant: "Constellation Perseus",
    rate: "60 - 100 meteors/hour",
    description: "Earth passes through the debris trail left by Comet 109P/Swift-Tuttle. Fiery dust grain trails create brilliant green and gold fireballs."
  },
  {
    title: "Saturn at Opposition",
    date: "September Alignment",
    type: "Planetary Opposition",
    radiant: "Aquarius",
    rate: "Magnitude +0.4 / Rings at 100% illumination",
    description: "Earth lies directly between Saturn and the Sun. The Seeliger Effect illuminates the icy ring grains to maximum seasonal brilliance."
  },
  {
    title: "Geminids Meteor Storm",
    date: "December 13-14 (Annual)",
    type: "Meteor Shower",
    radiant: "Gemini (Castor)",
    rate: "120 - 150 meteors/hour",
    description: "One of the few showers originating from an asteroid (3200 Phaethon) rather than a comet, producing slow, dense, intensely luminous shooting stars."
  },
  {
    title: "Total Lunar Eclipse (Blood Moon)",
    date: "Next Major Syzygy",
    type: "Lunar Eclipse",
    radiant: "Umbral Shadow",
    rate: "Totality ~85 minutes",
    description: "The Moon passes entirely through Earth's umbral cone. Sunlight refracted through all of Earth's simultaneous sunrises and sunsets paints the lunar basalt a deep coppery red."
  }
];
