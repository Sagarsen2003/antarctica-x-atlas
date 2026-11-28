<div align="center">

<img src="./public/logo.png" alt="ANTARCTICA X ATLAS Logo" width="88" />

# ANTARCTICA X ATLAS

**Interactive 3D Polar Globe, International Antarctic Research Stations Explorer, Austral Season Planner & Expedition Logistics**

Built with a **Polar Telemetry Liquid Glass UI**, dynamic **WebGL Aurora** background, **Dark / Light Mode** shader transition, real-time **Open-Meteo** Antarctic weather feeds, and buttery **Lenis** smooth scrolling.

### [Live Demo — Launch ANTARCTICA X ATLAS](https://sagarsen2003.github.io/antarctica-x-atlas/)

[![Live Site](https://img.shields.io/badge/LIVE_DEMO-antarctica--x--atlas-10B981?style=for-the-badge&logo=githubpages&logoColor=white)](https://sagarsen2003.github.io/antarctica-x-atlas/)
[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-060B14?style=for-the-badge&logo=nextdotjs&logoColor=38BDF8)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.0-060B14?style=for-the-badge&logo=react&logoColor=38BDF8)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-060B14?style=for-the-badge&logo=typescript&logoColor=38BDF8)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.3-060B14?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)](https://tailwindcss.com/)
[![Three.js](https://img.shields.io/badge/Three.js_%2B_globe.gl-WebGL-060B14?style=for-the-badge&logo=threedotjs&logoColor=38BDF8)](https://globe.gl/)

Developed by **[Sagar Sengupta](https://github.com/Sagarsen2003)**

</div>

---

## Live Working Demo

> **Live Website:** https://sagarsen2003.github.io/antarctica-x-atlas/  
> Live interactive walkthrough captured from the current production deployment — showcasing the custom borderless compass-mountain emblem, 3D Polar Globe (`lat: -82°S`), 2D South Polar Stereographic Map toggle, Bharati Station Expedition Dossier with live Open-Meteo telemetry, Dark Polar Night ↔ Light Glacial Daylight Liquid Glass theme switch, Research Stations Explorer, Austral Season Visual Planner, and Extreme Cold-Weather (ECW) Layering System.

<div align="center">
  <img src="./docs/demo/antarctica-x-atlas-demo.gif" alt="Antarctica X Atlas — Current Live Interactive Walkthrough Demo" width="100%" />
</div>

---

## Visual Showcase

### 1. 3D Polar Globe & Dynamic WebGL Aurora Hero (Dark Mode)
![Dark Mode 3D Polar Globe Hero](./docs/screenshots/01-hero-dark-globe.png)

### 2. Frosted Glacial Daylight Liquid Glass UI (Light Mode)
![Light Mode Liquid Glass Hero](./docs/screenshots/02-hero-light-liquid-glass.png)

### 3. Research Stations Explorer (30 Stations · 18 National Programs) & Live Weather Dossier
<table>
  <tr>
    <td width="50%">
      <img src="./docs/screenshots/03-stations-explorer.png" alt="Research Stations Filterable Directory" />
    </td>
    <td width="50%">
      <img src="./docs/screenshots/04-station-dossier-weather.png" alt="Bharati Station Dossier with Live Open-Meteo Telemetry" />
    </td>
  </tr>
</table>

### 4. Iconic Polar Landmarks & Austral Season Visual Planner (Nov–Mar)
<table>
  <tr>
    <td width="50%">
      <img src="./docs/screenshots/05-season-landmarks.png" alt="Iconic Polar Landmarks and Passages" />
    </td>
    <td width="50%">
      <img src="./docs/screenshots/06-season-timeline.png" alt="Best Time to Visit Visual Planner (Nov–Mar)" />
    </td>
  </tr>
</table>

### 5. Extreme Cold-Weather (ECW) Layering System & Mobile Responsive Design
<table>
  <tr>
    <td width="55%">
      <img src="./docs/screenshots/07-ecw-logistics.png" alt="Extreme Cold-Weather Layering System and Polar Logistics" />
    </td>
    <td width="45%">
      <img src="./docs/screenshots/08-mobile-responsive.png" alt="Mobile Responsive Layout on iPhone 15 Pro (393x852)" />
    </td>
  </tr>
</table>

<details>
<summary><strong>View Full-Width Smartphone Responsive Capture (iPhone 15 Pro — 393×852)</strong></summary>
<br />
<div align="center">
  <img src="./docs/screenshots/08-mobile-responsive.png" alt="Mobile Responsive Layout on iPhone 15 Pro" width="360" />
</div>
</details>

---

## Key Features

- **Interactive 3D & 2D Polar Projection Engine**
  - Interactive `globe.gl` / Three.js 3D globe centered over the South Pole (`-82°S`) with color-coded beacons (`#38BDF8` Year-Round, `#F59E0B` Summer-Only, `#10B981` Landmarks), hover photo preview tooltips, quick fly-to waypoints, zoom controls, and auto-rotate toggle.
  - Instant **2D Polar Stereographic Map** view fallback & switcher with zoomable Antarctic graticules.
  - Off-screen WebGL `IntersectionObserver` pause/resume and wheel pass-through keep page scrolling frictionless.
- **Dynamic WebGL Aurora & Liquid Glass Theme System**
  - Custom GLSL multi-ribbon Gaussian Aurora Borealis background shader (`AuroraBackground.tsx`) with smooth `u_lightMix` interpolation between **Polar Night (Dark)** and **Glacial Daylight (Light)**.
  - Frosted Liquid Glass cards, pills, and navigation chrome (`backdrop-blur`, specular bevel borders) controlled by a Framer Motion spring **Dark / Light Mode Slider** synced across sessions.
- **30 International Research Stations + Live Weather Telemetry**
  - Search & filter **30 Antarctic stations** (`25` Year-Round, `5` Summer-Only) across **18 countries** including *Maitri & Bharati* (India), *Showa & Dome Fuji* (Japan), *McMurdo, Amundsen-Scott & Palmer* (USA), *Scott Base* (New Zealand), *Vostok & Bellingshausen* (Russia), *Rothera & Halley VI* (UK), *Great Wall & Zhongshan* (China), *Casey, Davis & Mawson* (Australia), *Esperanza* (Argentina), *Presidente Eduardo Frei* (Chile), *Neumayer III* (Germany), *Concordia* (France/Italy), *Jang Bogo* (South Korea), and more.
  - Clicking any station opens a slide-over **Expedition Dossier** fetching live temperature, wind chill, wind vector, and barometric pressure dynamically from **Open-Meteo** with automatic climatology fallback if offline.
- **Landmarks, Austral Season Planner (Nov–Mar) & Logistics Showcase**
  - Interactive cards & full-screen lightbox for **8 iconic landmarks** (*Ross Ice Shelf, Mount Erebus, Drake Passage, Lemaire Channel, Deception Island, Blood Falls, Paradise Harbor, Scott's Terra Nova Hut*).
  - Interactive **Nov–Mar Timeline** dynamically swapping seasonal photography, wildlife highlights, daylight, and travel route advisories.
  - Tabbed expedition showcase covering **Icebreakers & Vessels**, **Overland & LC-130 Ski Aviation**, **4-Layer ECW Polar Survival System**, and **Polar Satellite Comms vs. Civilian Hardware Limits** (**61 verified photographs** across the dataset with custom SVG fallback).
- **Smooth Scrolling & Full Device Responsiveness**
  - Hardware-accelerated **Lenis** inertia scrolling (`useSmoothScroll.ts`) with isolated modal/drawer scrolling (`data-lenis-prevent`).
  - Responsive layout audited across `320px`–`1920px` (`0px` horizontal overflow across phones, tablets, Chromebooks, laptops, and desktops).

---

## Project Architecture

```text
antarctica-atlas/
├── .github/workflows/
│   └── deploy.yml                        # GitHub Pages static export CI/CD workflow
├── docs/
│   ├── demo/
│   │   └── antarctica-x-atlas-demo.gif   # Live animated walkthrough demo
│   └── screenshots/                      # Dark, Light, Dossier, Landmarks, Season, ECW & Mobile captures
├── public/
│   └── logo.png                          # Borderless cyan/navy mountain-compass emblem
├── src/
│   ├── app/
│   │   ├── apple-icon.png                # iOS / macOS touch icon
│   │   ├── favicon.ico                   # Multi-size browser favicon
│   │   ├── icon.png                      # App & browser tab icon
│   │   ├── globals.css                   # Polar Liquid Glass Dark/Light CSS & sliders
│   │   ├── layout.tsx                    # Fonts (Plus Jakarta Sans + JetBrains Mono) & metadata
│   │   └── page.tsx                      # Entry server component loading curated datasets
│   ├── components/
│   │   ├── AntarcticaAtlasApp.tsx        # Root state orchestrator, globe sync, drawers & footer
│   │   ├── AuroraBackground.tsx          # Custom WebGL GLSL Aurora shader (Dark <-> Light)
│   │   ├── TelemetryHud.tsx              # Sticky HUD bar, live South Pole UTC, Dark/Light toggle
│   │   ├── PolarGlobe.tsx                # 3D globe.gl + 2D Polar Stereographic projection engine
│   │   ├── StationsDirectory.tsx         # Filterable 30-station directory & globe sync controls
│   │   ├── FilterBar.tsx                 # Country, Status, Research Focus & search filters
│   │   ├── StationDrawer.tsx             # Slide-over expedition dossier + lightbox trigger
│   │   ├── LiveWeatherWidget.tsx         # Dynamic Open-Meteo API client + climatology fallback
│   │   ├── AttractionsGrid.tsx           # 8 Antarctic natural attractions & heritage landmarks
│   │   ├── SeasonTimeline.tsx            # Nov–Mar Austral Summer expedition timeline planner
│   │   ├── LogisticsShowcase.tsx         # Vessels, Overland/LC-130, 4-Layer ECW Gear & Satcom
│   │   ├── SafeImage.tsx                 # Resilient image wrapper + polar SVG fallback
│   │   └── ImageLightbox.tsx             # Full-viewport modal photo viewer
│   ├── data/
│   │   ├── stations.json                 # 30 Antarctic research stations dataset
│   │   ├── attractions.json              # 8 Antarctic landmarks & attractions dataset
│   │   ├── seasons.json                  # November–March Austral Summer dataset
│   │   └── logistics.json                # Vessels, vehicles, ECW layers & satcom comparison
│   ├── lib/
│   │   ├── polarGlobeMap.ts              # South Polar Stereographic geometry & canvas textures
│   │   ├── polarUtils.ts                 # Coordinates formatting, season telemetry & weather utils
│   │   ├── themeStore.ts                 # Hydration-safe Dark/Light theme external store
│   │   ├── useSmoothScroll.ts            # Tuned Lenis smooth scroll hook
│   │   └── weatherService.ts             # Open-Meteo meteorology client & cache
│   └── types/
│       └── antarctica.ts                 # TypeScript interfaces across stations, gear & weather
└── package.json
```

---

## Getting Started

### Prerequisites
- **Node.js** `18+` (recommended `20+`) and `npm`

### Run Locally

```bash
# 1. Clone the repository
git clone https://github.com/Sagarsen2003/antarctica-x-atlas.git
cd antarctica-x-atlas

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build & Checks

```bash
npx tsc --noEmit
npm run lint
npm run build
npm run start
```

---

## Author

**Sagar Sengupta**
- GitHub: [@Sagarsen2003](https://github.com/Sagarsen2003)

*Dedicated to peaceful international polar science under the Antarctic Treaty System (1959). Live surface meteorology powered by Open-Meteo & polar field photography via Wikimedia Commons.*
