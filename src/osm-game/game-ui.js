/**
 * Minimalist, Self-Explaining UI & Map Controller for Native OpenStreetMap 3D Railway Game
 * Icon-driven, visual trade routes, tactile dice interaction, and zero essay/wording bloat.
 */

import { YAMANOTE_STATIONS, TILE_TYPES, DEFAULT_PLAYERS } from "./yamanote-data.js";
import { createThreeRailLayer } from "./map-layer-three.js";
import { OsmGameEngine, GAME_STATES } from "./game-engine.js";
import { GameAudioEngine } from "./game-audio.js";

// Clean, minimalist inline SVG icon set
const ICONS = {
  back: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M15 19l-7-7 7-7"/></svg>`,
  turn: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>`,
  funds: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M9 8l3 4.5L15 8M12 12.5V17M9 13.5h6M9 15.5h6"/></svg>`,
  deliveries: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/></svg>`,
  soundOn: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`,
  soundOff: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`,
  horn: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11v2h4l5 4V7L7 11H3zm13-3a5 5 0 0 1 0 8m3-11a9 9 0 0 1 0 14"/></svg>`,
  fastForward: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="13 19 22 12 13 5 13 19"/><polygon points="2 19 11 12 2 5 2 19"/></svg>`,
  target: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><circle cx="12" cy="12" r="2"/></svg>`,
  map: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>`,
  compass: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
  alert: `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  check: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>`,
  arrowRight: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>`,
  gourmet: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a9 9 0 0 0-9 9h18a9 9 0 0 0-9-9zM3 16h18M5 20h14"/></svg>`,
  tech: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg>`,
  textile: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="7" rx="6" ry="3"/><ellipse cx="12" cy="17" rx="6" ry="3"/><line x1="6" y1="7" x2="6" y2="17"/><line x1="18" y1="7" x2="18" y2="17"/><line x1="6" y1="12" x2="18" y2="12"/></svg>`,
  fashion: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 4a3 3 0 0 1 3 3c0 1.5-1 2.5-3 3.5-2-1-3-2-3-3.5a3 3 0 0 1 3-3z"/><path d="M4 14l8-4 8 4-3 7H7l-3-7z"/></svg>`,
  souvenir: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>`,
  seafood: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.46-3.44 6-7 6-3.56 0-7.56-2.54-8.5-6z"/><circle cx="18" cy="12" r="1" fill="currentColor"/></svg>`,
  luxury: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
  crate: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M10 4v16"/></svg>`
};

const CARGO_SHORT_NAMES = {
  tokyo_ekiben: "Wagyu Bento",
  akiba_gpu: "AI GPU",
  ueno_panda: "Panda Souvenir",
  nippori_textile: "Edo Silk",
  ikebukuro_manga: "Anime Merch",
  ikebukuro_anime: "Anime Merch",
  shinjuku_dept: "Luxury Voucher",
  shibuya_fashion: "Streetwear",
  shinagawa_tuna: "Bluefin Tuna",
  shinagawa_seafood: "Bluefin Tuna"
};

function renderDiceFace(value, pipColor = "#10b981") {
  const pips = {
    1: [[50, 50]],
    2: [[28, 28], [72, 72]],
    3: [[28, 28], [50, 50], [72, 72]],
    4: [[28, 28], [72, 28], [28, 72], [72, 72]],
    5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
    6: [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]]
  };
  const pts = pips[value] || pips[1];
  const circles = pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="${pipColor}"/>`).join("");
  return `<svg viewBox="0 0 100 100" class="dice-svg-face">${circles}</svg>`;
}

function applyMutedMonochromeStyle(map) {
  const style = map.getStyle();
  if (!style || !style.layers) return;

  style.layers.forEach((layer) => {
    if (
      layer.id.startsWith("poi_") ||
      layer.id.includes("transit") ||
      layer.id.includes("shield") ||
      layer.id.includes("amenity")
    ) {
      map.setLayoutProperty(layer.id, "visibility", "none");
    }

    if (layer.type === "background") {
      map.setPaintProperty(layer.id, "background-color", "#0b101b");
    }
    if (layer.type === "fill" && layer.id.includes("landcover")) {
      map.setPaintProperty(layer.id, "fill-color", "#0e1626");
      map.setPaintProperty(layer.id, "fill-opacity", 0.7);
    }
    if (layer.type === "fill" && (layer.id.includes("park") || layer.id.includes("green"))) {
      map.setPaintProperty(layer.id, "fill-color", "#122026");
      map.setPaintProperty(layer.id, "fill-opacity", 0.5);
    }
    if (layer.type === "fill" && layer.id.includes("water")) {
      map.setPaintProperty(layer.id, "fill-color", "#070c18");
      map.setPaintProperty(layer.id, "fill-opacity", 0.95);
    }
    if (layer.type === "line" && (layer.id.includes("road") || layer.id.includes("transportation") || layer.id.includes("highway"))) {
      map.setPaintProperty(layer.id, "line-color", "#1a2536");
      map.setPaintProperty(layer.id, "line-opacity", 0.6);
    }
  });
}

function getCargoCategory(cargoId) {
  if (cargoId.includes("gpu") || cargoId.includes("tech")) return "tech";
  if (cargoId.includes("ekiben") || cargoId.includes("wagyu")) return "gourmet";
  if (cargoId.includes("silk") || cargoId.includes("textile")) return "textile";
  if (cargoId.includes("fashion") || cargoId.includes("streetwear")) return "fashion";
  if (cargoId.includes("souvenir") || cargoId.includes("panda") || cargoId.includes("manga") || cargoId.includes("anime") || cargoId.includes("figurine")) return "souvenir";
  if (cargoId.includes("tuna") || cargoId.includes("seafood")) return "seafood";
  return "luxury";
}

export function initOsmGame() {
  const audio = new GameAudioEngine();
  const game = new OsmGameEngine({ audio, mode: "pass_and_play" });

  let cameraMode = "train"; // "train" | "overview" | "free"

  // 1. Initialize MapLibre GL JS Map
  const map = new window.maplibregl.Map({
    container: "map",
    style: "https://tiles.openfreemap.org/styles/liberty",
    center: [139.7671, 35.6812],
    zoom: 17.3,
    pitch: 58,
    bearing: -24,
    maxPitch: 80,
    antialias: true
  });

  let railLayer = null;

  window.__game = game;
  window.__gameMap = map;

  map.on("load", () => {
    // 3D Extruded Buildings Layer from OSM Vector Tiles
    const layers = map.getStyle().layers;
    let labelLayerId;
    for (let i = 0; i < layers.length; i += 1) {
      if (layers[i].type === "symbol" && layers[i].layout && layers[i].layout["text-field"]) {
        labelLayerId = layers[i].id;
        break;
      }
    }

    if (!map.getLayer("3d-buildings") && map.getSource("openmaptiles")) {
      map.addLayer(
        {
          id: "3d-buildings",
          source: "openmaptiles",
          "source-layer": "building",
          type: "fill-extrusion",
          minzoom: 13,
          paint: {
            "fill-extrusion-color": [
              "interpolate",
              ["linear"],
              ["get", "render_height"],
              0, "#151e2e",
              30, "#1e293b",
              80, "#29384d",
              200, "#3b4f6b"
            ],
            "fill-extrusion-height": [
              "interpolate",
              ["linear"],
              ["zoom"],
              13, 0,
              14.05, ["get", "render_height"]
            ],
            "fill-extrusion-base": [
              "interpolate",
              ["linear"],
              ["zoom"],
              13, 0,
              14.05, ["get", "render_min_height"]
            ],
            "fill-extrusion-opacity": 0.90
          }
        },
        labelLayerId
      );
    }

    applyMutedMonochromeStyle(map);

    // Three.js 3D Model Railway Layer with Dual Trains for Pass & Play
    railLayer = createThreeRailLayer(map, {
      players: DEFAULT_PLAYERS
    });
    map.addLayer(railLayer);
    window.__railLayer = railLayer;

    // Focus by default on Tokyo Station
    map.jumpTo({
      center: [139.7671, 35.6812],
      offset: [0, -80],
      zoom: 17.3,
      pitch: 58,
      bearing: -24
    });
  });

  // Switch to Free camera upon dragging so manual exploration is effortless
  map.on("dragstart", () => {
    if (cameraMode !== "free") {
      cameraMode = "free";
      document.querySelectorAll(".cam-dock-btn[data-mode]").forEach((b) => {
        b.classList.toggle("active", b.dataset.mode === "free");
      });
    }
  });

  function setCameraMode(mode, smoothly = true) {
    cameraMode = mode;
    document.querySelectorAll(".cam-dock-btn[data-mode]").forEach((b) => {
      b.classList.toggle("active", b.dataset.mode === mode);
    });

    if (mode === "overview") {
      map.flyTo({
        center: [139.752, 35.685],
        zoom: 12.0,
        pitch: 35,
        bearing: 0,
        duration: smoothly ? 1200 : 0
      });
    } else if (mode === "train") {
      const station = YAMANOTE_STATIONS[game.currentStationIndex];
      const curU = game.currentStationIndex / YAMANOTE_STATIONS.length;
      const trainLngLat = railLayer ? railLayer.getTrainLngLat(curU, game.activePlayerIndex) : station.lngLat;
      map.flyTo({
        center: trainLngLat,
        offset: [0, -80],
        zoom: 17.3,
        pitch: 58,
        bearing: -24,
        duration: smoothly ? 1000 : 0
      });
    }
  }

  // 2. Render Icon-Driven, Self-Explaining HUD
  const hudContainer = document.getElementById("game-hud");
  hudContainer.innerHTML = `
    <!-- Top Bar: Minimal Floating HUD -->
    <header class="hud-top-bar">
      <div class="hud-left-group">
        <a href="index.html" class="hud-home-btn" title="Return to 3D Diorama">
          ${ICONS.back}
        </a>
        <div class="hud-station-tag" id="station-tag">
          <span class="st-code" id="st-code">JY01</span>
          <span class="st-name" id="st-name">東京</span>
        </div>
        <div class="hud-player-badge p1" id="player-badge" title="Active Dispatcher">P1 🟢</div>
      </div>

      <div class="hud-stats-group">
        <div class="hud-mode-toggle" id="hud-mode-toggle">
          <button id="btn-mode-pnp" class="mode-chip active" title="2-Player Local Pass & Play">2P</button>
          <button id="btn-mode-solo" class="mode-chip" title="1-Player Solo">1P</button>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-pill pill-funds" title="Funds">
          <span class="stat-icon">${ICONS.funds}</span>
          <span class="stat-val font-mono" id="stat-funds">¥10,000</span>
        </div>
        <div class="stat-pill pill-deliveries" title="Deliveries Completed (Target: 5)">
          <span class="stat-icon">${ICONS.deliveries}</span>
          <span class="stat-val" id="stat-deliveries">0/5</span>
        </div>
        <div class="stat-pill pill-turn" title="Current Turn (Max: 20)">
          <span class="stat-icon">${ICONS.turn}</span>
          <span class="stat-val" id="stat-turn">1/20</span>
        </div>
        <div class="stat-divider"></div>
        <button id="btn-sound" class="hud-mini-btn" title="Toggle Sound">${ICONS.soundOn}</button>
        <button id="btn-horn" class="hud-mini-btn" title="Blow Train Horn (Space)">${ICONS.horn}</button>
      </div>
    </header>

    <!-- Bottom Left: 2 Game Inventory Slots -->
    <div class="hud-inventory" id="hud-inventory">
      <div class="inv-slot empty" id="slot-0" title="Cargo Bay 1">
        <span class="inv-empty-plus">+</span>
      </div>
      <div class="inv-slot empty" id="slot-1" title="Cargo Bay 2">
        <span class="inv-empty-plus">+</span>
      </div>
    </div>

    <!-- Bottom Center: Interactive 3D Dice (Click to Roll) -->
    <div class="hud-dice-dock">
      <button class="dice-trigger-btn" id="dice-trigger" title="Click or Press Space to Roll">
        <div class="dice-cube" id="dice-cube">${renderDiceFace(1)}</div>
        <span class="dice-label" id="dice-label">ROLL</span>
      </button>
      <button id="btn-skip" class="hud-skip-chip hud-hidden">
        <span>SKIP</span> ${ICONS.fastForward}
      </button>
    </div>

    <!-- Bottom Right: Camera & Zoom Dock -->
    <div class="hud-cam-dock">
      <button class="cam-dock-btn active" data-mode="train" title="Follow Train">${ICONS.target}</button>
      <button class="cam-dock-btn" data-mode="overview" title="City Overview">${ICONS.map}</button>
      <button class="cam-dock-btn" data-mode="free" title="Free Camera">${ICONS.compass}</button>
      <div class="dock-sep"></div>
      <button class="cam-dock-btn" id="btn-zoom-in" title="Zoom In">+</button>
      <button class="cam-dock-btn" id="btn-zoom-out" title="Zoom Out">−</button>
    </div>

    <!-- Station Shop Modal (Visual Trade Flow) -->
    <div class="hud-modal-backdrop hud-hidden" id="modal-station">
      <div class="shop-card">
        <div class="shop-header">
          <div class="shop-station">
            <span class="shop-badge" id="shop-badge">JY01</span>
            <span class="shop-station-name" id="shop-station-name">東京</span>
          </div>
          <button class="shop-close-btn" id="btn-close-store-x" title="Close">✕</button>
        </div>

        <!-- Trade Offer Card -->
        <div class="trade-card" id="trade-card">
          <div class="trade-item-visual">
            <div class="trade-icon-box" id="trade-icon-box">${ICONS.gourmet}</div>
            <div class="trade-item-title" id="trade-item-title">Wagyu Bento</div>
          </div>

          <div class="trade-route-flow">
            <div class="trade-step step-buy">
              <span class="step-label">BUY</span>
              <span class="step-val font-mono" id="trade-buy-val">¥2,600</span>
            </div>
            <div class="trade-arrow-wrap">
              <span class="trade-arrow">➔</span>
              <span class="trade-profit-badge" id="trade-profit-badge">+¥10,400</span>
            </div>
            <div class="trade-step step-sell">
              <span class="step-label" id="trade-dest-label">SELL AT 品川</span>
              <span class="step-val font-mono" id="trade-sell-val">¥13,000</span>
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div class="shop-actions">
          <button id="btn-buy-cargo" class="shop-btn-buy">
            <span>BUY</span>
          </button>
          <button id="btn-close-store" class="shop-btn-skip">
            <span>DEPART</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Station Event Modal (Icon-Driven Stat Changes) -->
    <div class="hud-modal-backdrop hud-hidden" id="modal-event">
      <div class="event-card">
        <div class="event-icon-circle" id="event-icon">${ICONS.alert}</div>
        <div class="event-headline" id="event-title">GREEN SIGNAL</div>
        <div class="event-badge-highlight" id="event-badge">+3 STATIONS</div>
        <button id="btn-close-event" class="event-btn-ok">OK</button>
      </div>
    </div>

    <!-- Victory Modal -->
    <div class="hud-modal-backdrop hud-hidden" id="modal-gameover">
      <div class="victory-card">
        <div class="rank-badge" id="rank-badge">S</div>
        <h2 class="victory-title">VICTORY</h2>
        <div class="victory-stats">
          <div class="v-stat"><span class="v-lbl">FUNDS</span><span class="v-val font-mono" id="go-funds">¥64,500</span></div>
          <div class="v-stat"><span class="v-lbl">DELIVERIES</span><span class="v-val" id="go-missions">5/5</span></div>
          <div class="v-stat"><span class="v-lbl">TURNS</span><span class="v-val" id="go-turns">15/20</span></div>
          <div class="v-stat"><span class="v-lbl">SCORE</span><span class="v-val font-mono" id="go-score">128,400</span></div>
        </div>
        <button id="btn-play-again" class="shop-btn-buy" style="margin-top: 14px; width: 100%;">PLAY AGAIN</button>
      </div>
    </div>

    <!-- Floating Celebration Toast -->
    <div class="delivery-toast hud-hidden" id="delivery-toast">
      <span class="toast-check">${ICONS.check}</span>
      <span class="toast-text" id="toast-text">DELIVERED! +¥19,500</span>
    </div>

    <!-- Turn Switch Toast -->
    <div class="turn-switch-toast hud-hidden" id="turn-toast">
      <span class="turn-toast-icon" id="turn-toast-icon">🟢</span>
      <span class="turn-toast-text" id="turn-toast-text">PLAYER 1'S TURN</span>
    </div>
  `;

  // 3. UI Synchronization & Update Loop
  function updateUI() {
    const curP = game.currentPlayer;

    // Active Player Indicator Badge
    const badgeEl = document.getElementById("player-badge");
    if (badgeEl) {
      if (game.mode === "pass_and_play") {
        badgeEl.textContent = `${curP.shortName} ${curP.icon}`;
        badgeEl.className = `hud-player-badge p${curP.id + 1}`;
        badgeEl.style.color = curP.themeColor;
        badgeEl.style.borderColor = curP.themeColor;
        badgeEl.classList.remove("hud-hidden");
      } else {
        badgeEl.classList.add("hud-hidden");
      }
    }

    // Mode Toggle Chips
    const pnpBtn = document.getElementById("btn-mode-pnp");
    const soloBtn = document.getElementById("btn-mode-solo");
    if (pnpBtn && soloBtn) {
      pnpBtn.classList.toggle("active", game.mode === "pass_and_play");
      soloBtn.classList.toggle("active", game.mode === "solo");
    }

    document.getElementById("stat-turn").textContent = `${game.turn}/${game.maxTurns}`;
    document.getElementById("stat-funds").textContent = `¥${game.funds.toLocaleString()}`;
    document.getElementById("stat-deliveries").textContent = `${game.completedMissionsCount}/5`;

    const station = YAMANOTE_STATIONS[game.currentStationIndex];
    if (station) {
      document.getElementById("st-code").textContent = station.code;
      document.getElementById("st-name").textContent = station.name;
    }

    // 2 Game Inventory Slots
    for (let i = 0; i < game.maxCargoCapacity; i += 1) {
      const slotEl = document.getElementById(`slot-${i}`);
      const item = game.cargo[i];
      if (item) {
        const cat = getCargoCategory(item.id);
        const iconSvg = ICONS[cat] || ICONS.crate;
        const bounty = game.activeMissions.find((m) => m.cargoId === item.id);
        const targetStation = bounty ? YAMANOTE_STATIONS[bounty.targetIndex] : null;
        const shortName = CARGO_SHORT_NAMES[item.id] || item.name;

        slotEl.className = "inv-slot filled";
        slotEl.title = `${shortName} ➜ ${targetStation ? targetStation.name : "Tokyo"}`;
        slotEl.innerHTML = `
          <div class="inv-slot-icon">${iconSvg}</div>
          <div class="inv-slot-dest">${targetStation ? targetStation.name : "SELL"}</div>
        `;
      } else {
        slotEl.className = "inv-slot empty";
        slotEl.title = "Empty Cargo Slot";
        slotEl.innerHTML = `<span class="inv-empty-plus">+</span>`;
      }
    }

    // Dice & Skip Controls
    const diceTrigger = document.getElementById("dice-trigger");
    const diceLabel = document.getElementById("dice-label");
    const skipBtn = document.getElementById("btn-skip");

    if (game.isTraveling) {
      diceTrigger.disabled = true;
      diceTrigger.classList.add("disabled");
      diceLabel.textContent = "CRUISING";
      skipBtn.classList.remove("hud-hidden");
    } else {
      diceTrigger.disabled = game.state !== "ready";
      diceTrigger.classList.toggle("disabled", game.state !== "ready");
      diceLabel.textContent = game.state === "ready" ? "ROLL" : "WAIT";
      skipBtn.classList.add("hud-hidden");
    }

    // Station Shop Modal
    const storeModal = document.getElementById("modal-station");
    if (game.state === "station_modal" && station.type === TILE_TYPES.STATION) {
      document.getElementById("shop-badge").textContent = station.code;
      document.getElementById("shop-station-name").textContent = station.name;

      const cargo = station.store?.cargo;
      if (cargo) {
        const cat = getCargoCategory(cargo.id);
        const iconSvg = ICONS[cat] || ICONS.crate;
        const shortName = CARGO_SHORT_NAMES[cargo.id] || cargo.name;
        const matchingBounty = game.activeMissions.find((m) => !m.completed && m.cargoId === cargo.id);
        const targetStation = matchingBounty ? YAMANOTE_STATIONS[matchingBounty.targetIndex] : null;
        const payout = matchingBounty ? matchingBounty.rewardYen : cargo.baseValue;
        const profit = payout - cargo.cost;

        document.getElementById("trade-icon-box").innerHTML = iconSvg;
        document.getElementById("trade-item-title").textContent = shortName;
        document.getElementById("trade-buy-val").textContent = `¥${cargo.cost.toLocaleString()}`;
        document.getElementById("trade-sell-val").textContent = `¥${payout.toLocaleString()}`;
        document.getElementById("trade-dest-label").textContent = targetStation ? `SELL AT ${targetStation.name}` : "BASE VALUE";
        document.getElementById("trade-profit-badge").textContent = `+¥${profit.toLocaleString()}`;

        const buyBtn = document.getElementById("btn-buy-cargo");
        const alreadyHas = game.cargo.some((c) => c.id === cargo.id);
        const isFull = game.cargo.length >= game.maxCargoCapacity;
        const noMoney = game.funds < cargo.cost;

        if (alreadyHas) {
          buyBtn.innerHTML = `<span>IN CARGO</span>`;
          buyBtn.disabled = true;
        } else if (isFull) {
          buyBtn.innerHTML = `<span>FULL (2/2)</span>`;
          buyBtn.disabled = true;
        } else if (noMoney) {
          buyBtn.innerHTML = `<span>NO FUNDS</span>`;
          buyBtn.disabled = true;
        } else {
          buyBtn.innerHTML = `<span>BUY · ¥${cargo.cost.toLocaleString()}</span>`;
          buyBtn.disabled = false;
        }
      }
      storeModal.classList.remove("hud-hidden");
    }

    // Victory Modal: Dynamic Solo vs Versus Pass & Play
    const goModal = document.getElementById("modal-gameover");
    if (game.state === "victory" || game.state === "game_over") {
      const res = game.gameResult;
      if (res) {
        if (res.mode === "pass_and_play") {
          const winner = res.winner;
          const winnerColor = winner ? winner.themeColor : "#38bdf8";
          const titleText = res.isTie ? "TIED DISPATCH!" : `${winner.name.toUpperCase()} WINS!`;

          goModal.innerHTML = `
            <div class="victory-card versus-card">
              <div class="versus-trophy">🏆</div>
              <h2 class="victory-title" style="color: ${winnerColor}">${titleText}</h2>
              <div class="versus-grid">
                ${res.players.map((p) => {
                  const isWinner = winner && winner.id === p.id;
                  return `
                    <div class="versus-player-col ${isWinner ? 'winner-col' : ''}" style="border-top: 3px solid ${p.themeColor}">
                      <div class="v-player-header">
                        <span class="v-player-badge" style="background: ${p.themeColor}">${p.shortName}</span>
                        <span class="v-player-name">${p.name}</span>
                        ${isWinner ? '<span class="v-crown">👑</span>' : ''}
                      </div>
                      <div class="rank-badge rank-${p.rank.toLowerCase()} v-mini-rank">${p.rank}</div>
                      <div class="v-stat-list">
                        <div class="v-stat">
                          <span class="v-lbl">FUNDS</span>
                          <span class="v-val font-mono">¥${p.funds.toLocaleString()}</span>
                        </div>
                        <div class="v-stat">
                          <span class="v-lbl">DELIVERIES</span>
                          <span class="v-val">${p.completedMissions}/5</span>
                        </div>
                        <div class="v-stat">
                          <span class="v-lbl">SCORE</span>
                          <span class="v-val font-mono">${Math.round(p.score).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  `;
                }).join("")}
              </div>
              <button id="btn-play-again" class="shop-btn-buy" style="margin-top: 14px; width: 100%;">PLAY AGAIN</button>
            </div>
          `;
          document.getElementById("btn-play-again").addEventListener("click", () => {
            goModal.classList.add("hud-hidden");
            game.reset();
            updateUI();
          });
        } else {
          goModal.innerHTML = `
            <div class="victory-card">
              <div class="rank-badge rank-${res.rank.toLowerCase()}" id="rank-badge">${res.rank}</div>
              <h2 class="victory-title">VICTORY</h2>
              <div class="victory-stats">
                <div class="v-stat"><span class="v-lbl">FUNDS</span><span class="v-val font-mono">¥${res.funds.toLocaleString()}</span></div>
                <div class="v-stat"><span class="v-lbl">DELIVERIES</span><span class="v-val">${res.completedMissions}/5</span></div>
                <div class="v-stat"><span class="v-lbl">TURNS</span><span class="v-val">${res.turnsTaken}/${game.maxTurns}</span></div>
                <div class="v-stat"><span class="v-lbl">SCORE</span><span class="v-val font-mono">${Math.round(res.score).toLocaleString()}</span></div>
              </div>
              <button id="btn-play-again" class="shop-btn-buy" style="margin-top: 14px; width: 100%;">PLAY AGAIN</button>
            </div>
          `;
          document.getElementById("btn-play-again").addEventListener("click", () => {
            goModal.classList.add("hud-hidden");
            game.reset();
            updateUI();
          });
        }
      }
      goModal.classList.remove("hud-hidden");
    }
  }

  function triggerRoll() {
    if (cameraMode === "free" || cameraMode === "overview") {
      setCameraMode("train", true);
    }

    const roll = game.rollDice();
    if (!roll) return;

    const diceCube = document.getElementById("dice-cube");
    diceCube.classList.add("rolling");

    const curP = game.currentPlayer;
    setTimeout(() => {
      diceCube.classList.remove("rolling");
      diceCube.innerHTML = renderDiceFace(roll.raw, curP.themeColor);
    }, 450);

    updateUI();
  }

  // Event Listeners
  document.getElementById("dice-trigger").addEventListener("click", triggerRoll);
  document.getElementById("btn-skip").addEventListener("click", () => {
    game.skipTravel();
    document.getElementById("btn-skip").classList.add("hud-hidden");
  });

  // Mode Selection Listeners
  document.getElementById("btn-mode-pnp")?.addEventListener("click", () => {
    if (game.mode === "pass_and_play") return;
    game.setMode("pass_and_play");
    if (railLayer) railLayer.setPlayerVisible(1, true);
    updateUI();
  });

  document.getElementById("btn-mode-solo")?.addEventListener("click", () => {
    if (game.mode === "solo") return;
    game.setMode("solo");
    if (railLayer) railLayer.setPlayerVisible(1, false);
    updateUI();
  });

  document.getElementById("btn-sound").addEventListener("click", () => {
    const isMuted = audio.toggleMute();
    document.getElementById("btn-sound").innerHTML = isMuted ? ICONS.soundOff : ICONS.soundOn;
  });

  document.getElementById("btn-horn").addEventListener("click", () => {
    audio.playHorn();
  });

  document.getElementById("btn-zoom-in").addEventListener("click", () => {
    map.zoomIn({ duration: 250 });
  });

  document.getElementById("btn-zoom-out").addEventListener("click", () => {
    map.zoomOut({ duration: 250 });
  });

  document.getElementById("btn-buy-cargo").addEventListener("click", () => {
    const station = YAMANOTE_STATIONS[game.currentStationIndex];
    if (station?.store?.cargo) {
      const success = game.buyStationCargo(station.store.cargo);
      if (success) {
        updateUI();
        document.getElementById("btn-buy-cargo").innerHTML = `<span>BOUGHT ✓</span>`;
        document.getElementById("btn-buy-cargo").disabled = true;
      }
    }
  });

  const closeStore = () => {
    document.getElementById("modal-station").classList.add("hud-hidden");
    game.closeModal();
    updateUI();
  };

  document.getElementById("btn-close-store").addEventListener("click", closeStore);
  document.getElementById("btn-close-store-x").addEventListener("click", closeStore);

  document.getElementById("btn-close-event").addEventListener("click", () => {
    document.getElementById("modal-event").classList.add("hud-hidden");
    game.closeModal();
    updateUI();
  });

  document.getElementById("btn-play-again")?.addEventListener("click", () => {
    document.getElementById("modal-gameover").classList.add("hud-hidden");
    game.reset();
    updateUI();
  });

  // Camera toolbar buttons
  document.querySelectorAll(".cam-dock-btn[data-mode]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const mode = e.currentTarget.dataset.mode;
      setCameraMode(mode, true);
    });
  });

  // Keyboard Shortcuts: Space to roll or horn
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space") {
      e.preventDefault();
      if (!game.isTraveling && game.state === "ready") {
        triggerRoll();
      } else {
        audio.playHorn();
      }
    } else if (e.code === "KeyF") {
      setCameraMode("train", true);
    }
  });

  // Turn Toast Helper
  function showTurnToast(player) {
    const toast = document.getElementById("turn-toast");
    const iconEl = document.getElementById("turn-toast-icon");
    const textEl = document.getElementById("turn-toast-text");
    if (!toast || !iconEl || !textEl) return;
    iconEl.textContent = player.icon;
    textEl.textContent = `${player.name.toUpperCase()}'S TURN`;
    toast.style.borderColor = player.themeColor;
    toast.classList.remove("hud-hidden");
    clearTimeout(window.__turnToastTimer);
    window.__turnToastTimer = setTimeout(() => {
      toast.classList.add("hud-hidden");
    }, 2200);
  }

  // Engine Callbacks
  game.onStateChange = () => updateUI();

  game.onPlayerTurnChange = (newPlayer) => {
    showTurnToast(newPlayer);
    updateUI();

    if (cameraMode === "train") {
      const curU = newPlayer.currentStationIndex / YAMANOTE_STATIONS.length;
      const trainLngLat = railLayer
        ? railLayer.getTrainLngLat(curU, newPlayer.id)
        : YAMANOTE_STATIONS[newPlayer.currentStationIndex].lngLat;
      map.flyTo({
        center: trainLngLat,
        offset: [0, -80],
        zoom: 17.3,
        pitch: 58,
        bearing: -24,
        duration: 1100
      });
    }
  };

  game.onEventTriggered = (event) => {
    document.getElementById("event-icon").innerHTML = ICONS.alert;
    document.getElementById("event-title").textContent = event.title.toUpperCase();

    const badge = document.getElementById("event-badge");
    if (event.value) {
      if (event.effect === "move_extra_1") badge.textContent = "+1 EXTRA MOVE";
      else if (event.effect === "move_extra_2") badge.textContent = "+2 EXTRA MOVES";
      else if (event.effect === "move_extra_3") badge.textContent = "+3 STATIONS";
      else if (event.effect === "move_back_1" || event.effect === "move_back") badge.textContent = "-1 STATION";
      else if (event.effect === "cash_bonus") badge.textContent = `+¥${event.value.toLocaleString()}`;
      else if (event.effect === "cash_penalty") badge.textContent = `-¥${event.value.toLocaleString()}`;
      else badge.textContent = event.title;
    } else {
      badge.textContent = event.text || "EVENT";
    }

    document.getElementById("modal-event").classList.remove("hud-hidden");
  };

  game.onMissionCompleted = (m) => {
    const toast = document.getElementById("delivery-toast");
    document.getElementById("toast-text").textContent = `DELIVERED! +¥${m.rewardYen.toLocaleString()}`;
    toast.classList.remove("hud-hidden");
    setTimeout(() => toast.classList.add("hud-hidden"), 3200);
  };

  // 4. Animation Frame Loop for 3D Train Tracking & Camera
  let lastTime = performance.now();

  function animate() {
    requestAnimationFrame(animate);

    const now = performance.now();
    const delta = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;

    if (railLayer) {
      if (game.isTraveling) {
        game.update(delta);
      }

      // Update both trains: active train interpolates smoothly; parked train stays on station
      game.players.forEach((p) => {
        let u = 0;
        if (p === game.currentPlayer && game.isTraveling) {
          let startU = p.currentStationIndex / YAMANOTE_STATIONS.length;
          let targetU = p.targetStationIndex / YAMANOTE_STATIONS.length;
          if (targetU < startU && !game.isBackwardMove) targetU += 1.0;
          if (targetU > startU && game.isBackwardMove) startU += 1.0;

          const progress = game.getEasedProgress();
          const currentU = startU + (targetU - startU) * progress;
          u = (currentU % 1.0 + 1.0) % 1.0;
        } else {
          u = (p.currentStationIndex / YAMANOTE_STATIONS.length % 1.0 + 1.0) % 1.0;
        }
        railLayer.updateTrainPosition(p.id, u);
      });

      // Camera Tracking: Smoothly follows active train when traveling
      if (cameraMode === "train" && game.isTraveling) {
        const activeP = game.currentPlayer;
        let startU = activeP.currentStationIndex / YAMANOTE_STATIONS.length;
        let targetU = activeP.targetStationIndex / YAMANOTE_STATIONS.length;
        if (targetU < startU && !game.isBackwardMove) targetU += 1.0;
        if (targetU > startU && game.isBackwardMove) startU += 1.0;

        const progress = game.getEasedProgress();
        const currentU = startU + (targetU - startU) * progress;
        const normalizedU = (currentU % 1.0 + 1.0) % 1.0;

        const trainLngLat = railLayer.getTrainLngLat(normalizedU, activeP.id);
        const currentZoom = map.getZoom();

        if (currentZoom >= 15.0) {
          const heading = railLayer.getTrainHeading(normalizedU);
          map.jumpTo({
            center: trainLngLat,
            offset: [0, -80],
            bearing: heading
          });
        } else {
          map.jumpTo({
            center: trainLngLat,
            offset: [0, -80]
          });
        }
      }
    }
  }

  requestAnimationFrame(animate);

  // Audio unlock gesture
  const unlockAudio = () => {
    audio.unlock();
    window.removeEventListener("pointerdown", unlockAudio);
    window.removeEventListener("keydown", unlockAudio);
  };
  window.addEventListener("pointerdown", unlockAudio, { once: true });
  window.addEventListener("keydown", unlockAudio, { once: true });

  updateUI();
}

if (typeof window !== "undefined") {
  window.addEventListener("DOMContentLoaded", () => {
    initOsmGame();
  });
}
