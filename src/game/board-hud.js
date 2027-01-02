/**
 * Interactive HUD Controller for Tokyo Railway Board Game
 * Manages status bar, interactive dice roller, store modal, event cards, and game over screen.
 */

import { STATIONS, TILE_TYPES, TRAIN_LIVERIES } from "./board-stations.js";
import { CAMERA_MODES } from "./board-cameras.js";

export class BoardHudController {
  constructor(gameEngine, cameraController, audioEngine) {
    this.game = gameEngine;
    this.cameras = cameraController;
    this.audio = audioEngine;

    this.container = document.getElementById("game-hud");
    this.initElements();
    this.bindEvents();
    this.update();
  }

  initElements() {
    this.container.innerHTML = `
      <!-- Top Navigation & Status Bar -->
      <header class="hud-top-bar">
        <div class="hud-brand">
          <a href="index.html" class="hud-back-btn" title="Return to Autonomous Diorama">
            <span class="hud-back-icon">←</span>
            <span class="hud-back-text">3D Diorama</span>
          </a>
          <div class="hud-title-group">
            <h1 class="hud-title">TOKYO 3D · RAILWAY GAME</h1>
            <span class="hud-subtitle">Yamanote Circuit · 20 Stations</span>
          </div>
        </div>

        <div class="hud-status-cluster">
          <div class="hud-metric-card" id="hud-turn-card">
            <span class="metric-label">TURN</span>
            <span class="metric-value" id="val-turn">1 <small>/ 20</small></span>
          </div>
          <div class="hud-metric-card" id="hud-funds-card">
            <span class="metric-label">FUNDS</span>
            <span class="metric-value font-mono" id="val-funds">¥ 10,000</span>
          </div>
          <div class="hud-metric-card" id="hud-mission-card">
            <span class="metric-label">DELIVERIES</span>
            <span class="metric-value" id="val-missions">0 <small>/ 5</small></span>
          </div>
        </div>

        <div class="hud-quick-tools">
          <button id="btn-sound" class="hud-icon-btn" title="Toggle Sound">🔊</button>
          <button id="btn-horn" class="hud-icon-btn" title="Blow Train Horn (Space)">📯</button>
        </div>
      </header>

      <!-- Active Station & Cargo Bar -->
      <div class="hud-sub-bar">
        <div class="hud-station-indicator" id="hud-current-station">
          <span class="station-badge" id="badge-code">JY20</span>
          <span class="station-name-ja" id="badge-name-ja">渋谷</span>
          <span class="station-name-ro" id="badge-name-ro">Shibuya</span>
        </div>

        <div class="hud-cargo-tray" id="hud-cargo-tray">
          <span class="cargo-title">CARGO (MAX 2):</span>
          <div class="cargo-slots" id="cargo-slots">
            <div class="cargo-slot empty">Empty Slot</div>
            <div class="cargo-slot empty">Empty Slot</div>
          </div>
        </div>
      </div>

      <!-- Action Panel: Big Dice Roller & Fast-Forward -->
      <div class="hud-action-panel">
        <div class="dice-container" id="dice-container">
          <div class="dice-cube" id="dice-cube">
            <div class="dice-face face-1">⚀</div>
            <div class="dice-face face-2">⚁</div>
            <div class="dice-face face-3">⚂</div>
            <div class="dice-face face-4">⚃</div>
            <div class="dice-face face-5">⚄</div>
            <div class="dice-face face-6">⚅</div>
          </div>
        </div>

        <div class="action-controls">
          <button id="btn-roll" class="hud-primary-btn">
            <span class="btn-icon">🎲</span>
            <span class="btn-text">ROLL DICE</span>
          </button>
          <button id="btn-skip" class="hud-secondary-btn hud-hidden">
            <span class="btn-icon">⏩</span>
            <span class="btn-text">FAST-FORWARD</span>
          </button>
        </div>

        <div class="action-status-banner" id="action-status-banner">
          Click "Roll Dice" to depart Shibuya!
        </div>
      </div>

      <!-- Camera Toolbar (Bottom Right) -->
      <div class="hud-camera-toolbar">
        <button class="cam-btn active" data-cam="diorama">🗺️ Board</button>
        <button class="cam-btn" data-cam="chase">🎥 Chase</button>
        <button class="cam-btn" data-cam="cab">🚇 Cab</button>
        <button class="cam-btn" data-cam="platform">🚉 Platform</button>
      </div>

      <!-- Station Store Modal -->
      <div class="hud-modal-backdrop hud-hidden" id="modal-station">
        <div class="hud-modal-card store-modal">
          <div class="modal-header">
            <div class="modal-station-title">
              <span class="modal-badge" id="modal-station-badge">JY20</span>
              <h2 id="modal-station-name">渋谷 SHIBUYA</h2>
            </div>
            <span class="modal-tagline" id="modal-station-tagline">Fashion & Youth Culture Hub</span>
          </div>

          <div class="modal-body">
            <div class="store-section">
              <h3 class="section-title">🏬 STATION SPECIALTY STORE</h3>
              <div class="store-item-card" id="store-item-card">
                <div class="item-icon" id="item-icon">👗</div>
                <div class="item-details">
                  <h4 class="item-name" id="item-name">Trendy Harajuku/Shibuya Fashion Kit</h4>
                  <p class="item-desc" id="item-desc">Designer streetwear and iconic youth fashion accessories.</p>
                  <div class="item-meta">
                    <span class="item-price">Cost: <strong id="item-cost">¥2,500</strong></span>
                    <span class="item-payout">Estimated Delivery Value: <strong id="item-value">¥12,000+</strong></span>
                  </div>
                </div>
                <button id="btn-buy-cargo" class="btn-buy">BUY CARGO</button>
              </div>
            </div>

            <div class="delivery-section">
              <h3 class="section-title">🎯 ACTIVE CITY DELIVERY BOUNTIES</h3>
              <div class="mission-list" id="modal-mission-list"></div>
            </div>
          </div>

          <div class="modal-footer">
            <button id="btn-close-store" class="hud-primary-btn modal-btn">DEPART STATION →</button>
          </div>
        </div>
      </div>

      <!-- Event Card Modal (Buff / Debuff / Mystery) -->
      <div class="hud-modal-backdrop hud-hidden" id="modal-event">
        <div class="hud-modal-card event-modal">
          <div class="event-icon-banner" id="event-icon">⚡</div>
          <h2 class="event-title" id="event-title">Fashion Wave Boost!</h2>
          <p class="event-desc" id="event-desc">Takeshita street influencers clear the platform! Roll +1 extra space next turn.</p>
          <div class="modal-footer">
            <button id="btn-close-event" class="hud-primary-btn modal-btn">CONTINUE →</button>
          </div>
        </div>
      </div>

      <!-- Victory / Game Over Modal -->
      <div class="hud-modal-backdrop hud-hidden" id="modal-gameover">
        <div class="hud-modal-card gameover-modal">
          <div class="rank-badge" id="rank-badge">S</div>
          <h2 class="gameover-title" id="gameover-title">CAMPAIGN COMPLETE!</h2>
          <h3 class="gameover-subtitle" id="gameover-subtitle">Legendary Tokyo Station Master</h3>

          <div class="stats-grid">
            <div class="stat-card">
              <span class="stat-lbl">FINAL FUNDS</span>
              <span class="stat-val font-mono" id="go-funds">¥ 58,500</span>
            </div>
            <div class="stat-card">
              <span class="stat-lbl">DELIVERIES</span>
              <span class="stat-val" id="go-missions">5 / 5</span>
            </div>
            <div class="stat-card">
              <span class="stat-lbl">TURNS SPENT</span>
              <span class="stat-val" id="go-turns">16 / 20</span>
            </div>
            <div class="stat-card">
              <span class="stat-lbl">TOTAL SCORE</span>
              <span class="stat-val" id="go-score">18,450 pts</span>
            </div>
          </div>

          <div class="modal-footer">
            <button id="btn-play-again" class="hud-primary-btn modal-btn">PLAY AGAIN ↺</button>
            <a href="index.html" class="hud-secondary-btn modal-btn">EXIT TO DIORAMA</a>
          </div>
        </div>
      </div>
    `;
  }

  bindEvents() {
    // 1. Roll Dice Button
    const rollBtn = document.getElementById("btn-roll");
    rollBtn.addEventListener("click", () => {
      this.triggerRoll();
    });

    // 2. Fast-Forward Button
    const skipBtn = document.getElementById("btn-skip");
    skipBtn.addEventListener("click", () => {
      this.game.skipTravel();
      skipBtn.classList.add("hud-hidden");
    });

    // 3. Sound Toggle
    const soundBtn = document.getElementById("btn-sound");
    soundBtn.addEventListener("click", () => {
      const isMuted = this.audio.toggleMute();
      soundBtn.textContent = isMuted ? "🔇" : "🔊";
    });

    // 4. Horn
    const hornBtn = document.getElementById("btn-horn");
    hornBtn.addEventListener("click", () => {
      this.audio.playHorn();
    });

    // 5. Camera Buttons
    document.querySelectorAll(".cam-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        document.querySelectorAll(".cam-btn").forEach((b) => b.classList.remove("active"));
        e.currentTarget.classList.add("active");
        this.cameras.setMode(e.currentTarget.dataset.cam);
      });
    });

    // 6. Buy Cargo
    const buyBtn = document.getElementById("btn-buy-cargo");
    buyBtn.addEventListener("click", () => {
      const station = STATIONS[this.game.currentStationIndex];
      if (station?.store?.cargo) {
        const success = this.game.buyStationCargo(station.store.cargo);
        if (success) {
          this.update();
          buyBtn.textContent = "BOUGHT! ✓";
          buyBtn.disabled = true;
        } else {
          buyBtn.textContent = "INVENTORY FULL / NO FUNDS";
        }
      }
    });

    // 7. Close Station Store
    document.getElementById("btn-close-store").addEventListener("click", () => {
      document.getElementById("modal-station").classList.add("hud-hidden");
      this.game.closeModal();
      this.update();
    });

    // 8. Close Event Modal
    document.getElementById("btn-close-event").addEventListener("click", () => {
      document.getElementById("modal-event").classList.add("hud-hidden");
      this.game.closeModal();
      this.update();
    });

    // 9. Play Again
    document.getElementById("btn-play-again").addEventListener("click", () => {
      document.getElementById("modal-gameover").classList.add("hud-hidden");
      this.game.reset();
      this.update();
    });

    // 10. Global Keyboard Shortcuts
    window.addEventListener("keydown", (e) => {
      if (e.code === "Space") {
        e.preventDefault();
        this.audio.playHorn();
      } else if (e.code === "KeyR" || e.code === "Enter") {
        if (!this.game.isTraveling && this.game.state === "ready") {
          this.triggerRoll();
        }
      } else if (e.code === "Digit1") {
        this.cameras.setMode(CAMERA_MODES.DIORAMA);
        this.setActiveCamBtn("diorama");
      } else if (e.code === "Digit2") {
        this.cameras.setMode(CAMERA_MODES.CHASE);
        this.setActiveCamBtn("chase");
      } else if (e.code === "Digit3") {
        this.cameras.setMode(CAMERA_MODES.CAB);
        this.setActiveCamBtn("cab");
      } else if (e.code === "Digit4") {
        this.cameras.setMode(CAMERA_MODES.PLATFORM);
        this.setActiveCamBtn("platform");
      }
    });

    // Register Game Engine callbacks
    this.game.onStateChange = () => this.update();
    this.game.onEventTriggered = (event) => this.showEventModal(event);
    this.game.onMissionCompleted = (m) => this.showMissionToast(m);
  }

  setActiveCamBtn(camKey) {
    document.querySelectorAll(".cam-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.cam === camKey);
    });
  }

  triggerRoll() {
    const roll = this.game.rollDice();
    if (!roll) return;

    const diceCube = document.getElementById("dice-cube");
    diceCube.classList.add("rolling");

    const skipBtn = document.getElementById("btn-skip");
    skipBtn.classList.remove("hud-hidden");

    setTimeout(() => {
      diceCube.classList.remove("rolling");
      const faces = ["", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
      const frontFace = diceCube.querySelector(".face-1");
      if (frontFace) frontFace.textContent = faces[roll.raw];
    }, 450);

    const banner = document.getElementById("action-status-banner");
    banner.textContent = `Rolled a ${roll.raw}! ${roll.extra ? `(+${roll.extra} Boost) = ${roll.total}` : ""} Advancing along Tokyo tracks...`;
    this.update();
  }

  showEventModal(event) {
    const modal = document.getElementById("modal-event");
    document.getElementById("event-icon").textContent = event.icon || "⚡";
    document.getElementById("event-title").textContent = event.title;
    document.getElementById("event-desc").textContent = event.description || event.text;

    modal.classList.remove("hud-hidden");
  }

  showMissionToast(mission) {
    const banner = document.getElementById("action-status-banner");
    banner.innerHTML = `🎉 <strong>MISSION COMPLETED!</strong> ${mission.title} (+¥${mission.rewardYen.toLocaleString()})`;
  }

  update() {
    // 1. Status Bar
    document.getElementById("val-turn").innerHTML = `${this.game.turn} <small>/ ${this.game.maxTurns}</small>`;
    document.getElementById("val-funds").textContent = `¥ ${this.game.funds.toLocaleString()}`;
    document.getElementById("val-missions").innerHTML = `${this.game.completedMissionsCount} <small>/ 5</small>`;

    // 2. Current Station
    const station = STATIONS[this.game.currentStationIndex];
    if (station) {
      document.getElementById("badge-code").textContent = station.code;
      document.getElementById("badge-name-ja").textContent = station.name;
      document.getElementById("badge-name-ro").textContent = station.romaji;
    }

    // 3. Cargo Tray
    const cargoContainer = document.getElementById("cargo-slots");
    cargoContainer.innerHTML = "";
    for (let i = 0; i < this.game.maxCargoCapacity; i += 1) {
      const item = this.game.cargo[i];
      if (item) {
        cargoContainer.innerHTML += `
          <div class="cargo-slot filled">
            <span class="slot-icon">${item.icon}</span>
            <span class="slot-name">${item.name.substring(0, 18)}...</span>
          </div>
        `;
      } else {
        cargoContainer.innerHTML += `<div class="cargo-slot empty">Empty Slot</div>`;
      }
    }

    // 4. Action Button States
    const rollBtn = document.getElementById("btn-roll");
    const skipBtn = document.getElementById("btn-skip");
    if (this.game.isTraveling) {
      rollBtn.disabled = true;
      skipBtn.classList.remove("hud-hidden");
    } else {
      rollBtn.disabled = this.game.state !== "ready";
      skipBtn.classList.add("hud-hidden");
    }

    // 5. Station Store Modal
    const storeModal = document.getElementById("modal-station");
    if (this.game.state === "station_modal" && station.type === TILE_TYPES.STATION) {
      document.getElementById("modal-station-badge").textContent = station.code;
      document.getElementById("modal-station-name").textContent = `${station.name} ${station.romaji.toUpperCase()}`;
      document.getElementById("modal-station-tagline").textContent = station.tagline;

      const cargo = station.store?.cargo;
      if (cargo) {
        document.getElementById("item-icon").textContent = cargo.icon;
        document.getElementById("item-name").textContent = cargo.name;
        document.getElementById("item-desc").textContent = cargo.description;
        document.getElementById("item-cost").textContent = `¥${cargo.cost.toLocaleString()}`;
        document.getElementById("item-value").textContent = `¥${cargo.baseValue.toLocaleString()}`;

        const buyBtn = document.getElementById("btn-buy-cargo");
        const alreadyHas = this.game.cargo.some((c) => c.id === cargo.id);
        const isFull = this.game.cargo.length >= this.game.maxCargoCapacity;
        const noMoney = this.game.funds < cargo.cost;

        if (alreadyHas) {
          buyBtn.textContent = "ALREADY IN CARGO";
          buyBtn.disabled = true;
        } else if (isFull) {
          buyBtn.textContent = "CARGO FULL (MAX 2)";
          buyBtn.disabled = true;
        } else if (noMoney) {
          buyBtn.textContent = "INSUFFICIENT FUNDS";
          buyBtn.disabled = true;
        } else {
          buyBtn.textContent = `BUY CARGO (¥${cargo.cost.toLocaleString()})`;
          buyBtn.disabled = false;
        }
      }

      // Populate missions
      const missionList = document.getElementById("modal-mission-list");
      missionList.innerHTML = "";
      this.game.activeMissions.forEach((m) => {
        const isCompleted = m.completed;
        const isTargetHere = m.targetIndex === station.index;
        const playerHasItem = this.game.cargo.some((c) => c.id === m.cargoId);

        missionList.innerHTML += `
          <div class="mission-item ${isCompleted ? "completed" : ""} ${isTargetHere ? "highlight-target" : ""}">
            <div class="m-icon">${m.icon}</div>
            <div class="m-info">
              <div class="m-title">${m.title} ${isCompleted ? "✓ (DELIVERED)" : ""}</div>
              <div class="m-route">From: <strong>${STATIONS[m.originIndex].name}</strong> ➔ Target: <strong>${STATIONS[m.targetIndex].name}</strong></div>
            </div>
            <div class="m-reward">+¥${m.rewardYen.toLocaleString()}</div>
          </div>
        `;
      });

      storeModal.classList.remove("hud-hidden");
    }

    // 6. Game Over Modal
    const goModal = document.getElementById("modal-gameover");
    if (this.game.state === "victory" || this.game.state === "game_over") {
      const res = this.game.gameResult;
      if (res) {
        document.getElementById("rank-badge").textContent = res.rank;
        document.getElementById("rank-badge").className = `rank-badge rank-${res.rank.toLowerCase()}`;
        document.getElementById("gameover-subtitle").textContent = res.title;
        document.getElementById("go-funds").textContent = `¥ ${res.funds.toLocaleString()}`;
        document.getElementById("go-missions").textContent = `${res.completedMissions} / 5`;
        document.getElementById("go-turns").textContent = `${res.turnsTaken} / ${this.game.maxTurns}`;
        document.getElementById("go-score").textContent = `${Math.round(res.score).toLocaleString()} pts`;
      }
      goModal.classList.remove("hud-hidden");
    }
  }
}
