/**
 * Core Board Game State Machine & Rules
 * Manages player turns, dice roll, station landing events, store missions, and victory evaluation.
 */

import {
  INITIAL_MISSIONS, MYSTERY_CARDS, STATIONS, TILE_TYPES, TRAIN_LIVERIES, getStationU
} from "./board-stations.js";

export const GAME_STATES = Object.freeze({
  READY: "ready",
  ROLLING: "rolling",
  MOVING: "moving",
  STATION_MODAL: "station_modal",
  EVENT_MODAL: "event_modal",
  VICTORY: "victory",
  GAME_OVER: "game_over"
});

export class BoardGameEngine {
  constructor(options = {}) {
    this.audio = options.audio || null;
    this.onStateChange = options.onStateChange || (() => {});
    this.onEventTriggered = options.onEventTriggered || (() => {});
    this.onMissionCompleted = options.onMissionCompleted || (() => {});

    this.reset();
  }

  reset() {
    this.turn = 1;
    this.maxTurns = 20;
    this.funds = 10000;
    this.score = 0;
    this.currentStationIndex = 0; // Starts at Shibuya
    this.targetStationIndex = 0;
    this.lastRoll = null;

    // Movement state
    this.isTraveling = false;
    this.travelU = getStationU(0);
    this.startU = getStationU(0);
    this.endU = getStationU(0);
    this.travelProgress = 1; // 0 to 1
    this.travelDuration = 3.5; // seconds for full journey
    this.travelTimeElapsed = 0;
    this.fastForward = false;

    // Player inventory & missions
    this.cargo = []; // max 2 items
    this.maxCargoCapacity = 2;
    this.activeMissions = INITIAL_MISSIONS.map((m) => ({ ...m, completed: false }));
    this.completedMissionsCount = 0;

    // Active buffs & debuffs
    this.skipNextTurn = false;
    this.extraMoves = 0;
    this.speedCapped = false;
    this.isBackwardMove = false;

    // Livery selection
    this.selectedLivery = TRAIN_LIVERIES[0]; // Yamanote Green default

    this.state = GAME_STATES.READY;
    this.lastEvent = null;
    this.gameResult = null;
  }

  setLivery(liveryId) {
    const found = TRAIN_LIVERIES.find((l) => l.id === liveryId);
    if (found) this.selectedLivery = found;
  }

  // Roll the dice and begin the move
  rollDice() {
    if (this.state !== GAME_STATES.READY) return null;

    // 1. Check if turn is skipped due to debuff
    if (this.skipNextTurn) {
      this.skipNextTurn = false;
      this.audio?.playDebuffBuzzer();
      this.onEventTriggered({
        type: "info",
        title: "Turn Skipped!",
        icon: "⏳",
        text: "Rush hour congestion delayed platform clearance. You must yield this turn."
      });
      this.advanceTurn();
      return null;
    }

    this.state = GAME_STATES.ROLLING;
    this.audio?.playDiceRoll();

    // 2. Roll 1d6 (1 to 6)
    let rawRoll = Math.floor(Math.random() * 6) + 1;
    if (this.speedCapped) {
      rawRoll = Math.min(rawRoll, 3);
      this.speedCapped = false;
    }

    const totalMove = rawRoll + this.extraMoves;
    this.lastRoll = { raw: rawRoll, extra: this.extraMoves, total: totalMove };
    this.extraMoves = 0;

    // Calculate target station index
    const targetIdx = (this.currentStationIndex + totalMove) % STATIONS.length;
    this.startTravelTo(targetIdx, false);
    return this.lastRoll;
  }

  startTravelTo(targetIdx, isBackward = false) {
    this.targetStationIndex = targetIdx;
    this.isBackwardMove = isBackward;
    this.state = GAME_STATES.MOVING;
    this.isTraveling = true;
    this.travelProgress = 0;
    this.travelTimeElapsed = 0;
    this.fastForward = false;

    this.startU = getStationU(this.currentStationIndex);
    this.endU = getStationU(this.targetStationIndex);

    // If forward and endU < startU, loop wrapped around Shibuya (1.0 -> 0.0)
    if (!isBackward && this.endU < this.startU) {
      this.endU += 1.0;
    } else if (isBackward && this.endU > this.startU) {
      this.startU += 1.0;
    }

    this.audio?.startMotor();
    this.onStateChange(this.state);
  }

  // Fast forward button pressed during travel
  skipTravel() {
    if (!this.isTraveling) return;
    this.fastForward = true;
    this.finishTravel();
  }

  finishTravel() {
    this.isTraveling = false;
    this.travelProgress = 1;
    this.currentStationIndex = this.targetStationIndex;
    this.travelU = getStationU(this.currentStationIndex);

    this.audio?.stopMotor();
    this.audio?.playAirBrake();
    this.audio?.playStationChime();

    // Check station arrival
    this.handleArrival();
  }

  update(delta) {
    if (!this.isTraveling) return;

    const speedMultiplier = this.fastForward ? 12.0 : 1.0;
    this.travelTimeElapsed += delta * speedMultiplier;
    this.travelProgress = Math.min(1.0, this.travelTimeElapsed / this.travelDuration);

    // Periodic rail click-clack sounds during transit
    if (Math.random() < delta * (this.fastForward ? 1 : 2.2)) {
      this.audio?.playRailJoint();
    }

    // Interpolate progress along the curve
    const currentU = this.startU + (this.endU - this.startU) * this.travelProgress;
    this.travelU = (currentU % 1.0 + 1.0) % 1.0;

    if (this.audio) {
      const speedNorm = Math.sin(this.travelProgress * Math.PI);
      this.audio.updateMotor(speedNorm);
    }

    if (this.travelProgress >= 1.0) {
      this.finishTravel();
    }
  }

  handleArrival() {
    const station = STATIONS[this.currentStationIndex];

    // 1. Check for any pending delivery completions for this station!
    this.checkDeliveriesForStation(station.index);

    // 2. If this was a backward shunt from a debuff, suppress re-triggering debuff recursively (anti-softlock)
    if (this.isBackwardMove) {
      this.isBackwardMove = false;
      this.state = GAME_STATES.READY;
      this.advanceTurn();
      return;
    }

    // 3. Process Tile Type
    if (station.type === TILE_TYPES.STATION) {
      // Award automatic platform entry allowance
      this.funds += 500;
      this.score += 100;
      this.state = GAME_STATES.STATION_MODAL;
      this.onStateChange(this.state);
    } else if (station.type === TILE_TYPES.BUFF) {
      this.resolveBuff(station.event);
    } else if (station.type === TILE_TYPES.DEBUFF) {
      this.resolveDebuff(station.event);
    } else if (station.type === TILE_TYPES.EVENT) {
      this.resolveMysteryCard();
    }
  }

  checkDeliveriesForStation(stationIdx) {
    const deliveredIndexes = [];
    this.cargo.forEach((item, cargoIdx) => {
      // Look for matching active missions
      const mission = this.activeMissions.find(
        (m) => !m.completed && m.cargoId === item.id && m.targetIndex === stationIdx
      );
      if (mission) {
        mission.completed = true;
        this.funds += mission.rewardYen;
        this.score += mission.rewardPoints;
        this.completedMissionsCount += 1;
        deliveredIndexes.push(cargoIdx);

        this.audio?.playFanfare();
        this.onMissionCompleted(mission);
      }
    });

    // Remove delivered items from cargo inventory
    if (deliveredIndexes.length > 0) {
      this.cargo = this.cargo.filter((_, idx) => !deliveredIndexes.includes(idx));
    }
  }

  resolveBuff(event) {
    this.audio?.playFanfare();
    if (event.effect === "move_extra_1") {
      this.extraMoves += 1;
    } else if (event.effect === "move_extra_2") {
      this.extraMoves += 2;
    } else if (event.effect === "cash_bonus") {
      this.funds += event.value;
      this.score += 500;
    }

    this.lastEvent = { ...event, isBuff: true };
    this.state = GAME_STATES.EVENT_MODAL;
    this.onEventTriggered(this.lastEvent);
    this.onStateChange(this.state);
  }

  resolveDebuff(event) {
    this.audio?.playDebuffBuzzer();
    this.lastEvent = { ...event, isBuff: false };

    if (event.effect === "lose_turn") {
      this.skipNextTurn = true;
    } else if (event.effect === "speed_half") {
      this.speedCapped = true;
    } else if (event.effect === "move_back_1") {
      // Shunt back 1 station safely
      const backIdx = (this.currentStationIndex - 1 + STATIONS.length) % STATIONS.length;
      this.state = GAME_STATES.EVENT_MODAL;
      this.onEventTriggered(this.lastEvent);
      this.onStateChange(this.state);
      this.pendingBackwardIdx = backIdx;
      return;
    }

    this.state = GAME_STATES.EVENT_MODAL;
    this.onEventTriggered(this.lastEvent);
    this.onStateChange(this.state);
  }

  resolveMysteryCard() {
    const card = MYSTERY_CARDS[Math.floor(Math.random() * MYSTERY_CARDS.length)];
    this.audio?.playFanfare();

    if (card.effect === "cash") {
      this.funds += card.value;
      this.score += 400;
    } else if (card.effect === "move_extra_1") {
      this.extraMoves += 1;
    } else if (card.effect === "move") {
      this.extraMoves += card.value;
    } else if (card.effect === "cargo_boost") {
      this.funds += card.value;
    } else if (card.effect === "move_back") {
      const backIdx = (this.currentStationIndex - 1 + STATIONS.length) % STATIONS.length;
      this.lastEvent = {
        title: card.title,
        icon: card.icon,
        description: card.text,
        isBuff: false
      };
      this.state = GAME_STATES.EVENT_MODAL;
      this.onEventTriggered(this.lastEvent);
      this.onStateChange(this.state);
      this.pendingBackwardIdx = backIdx;
      return;
    }

    this.lastEvent = {
      title: card.title,
      icon: card.icon,
      description: card.text,
      isBuff: true
    };
    this.state = GAME_STATES.EVENT_MODAL;
    this.onEventTriggered(this.lastEvent);
    this.onStateChange(this.state);
  }

  closeModal() {
    if (this.pendingBackwardIdx !== undefined) {
      const back = this.pendingBackwardIdx;
      this.pendingBackwardIdx = undefined;
      this.startTravelTo(back, true);
      return;
    }
    this.state = GAME_STATES.READY;
    this.advanceTurn();
  }

  buyStationCargo(cargo) {
    if (this.cargo.length >= this.maxCargoCapacity) return false;
    if (this.funds < cargo.cost) return false;

    this.funds -= cargo.cost;
    this.cargo.push({ ...cargo, purchasedAt: this.currentStationIndex });
    this.audio?.playFanfare();
    return true;
  }

  advanceTurn() {
    this.checkVictoryCondition();
    if (this.state === GAME_STATES.VICTORY || this.state === GAME_STATES.GAME_OVER) return;

    this.turn += 1;
    if (this.turn > this.maxTurns) {
      this.evaluateFinalGrade();
    } else {
      this.state = GAME_STATES.READY;
      this.onStateChange(this.state);
    }
  }

  checkVictoryCondition() {
    if (this.completedMissionsCount >= 5 || this.funds >= 50000) {
      this.evaluateFinalGrade(true);
    }
  }

  evaluateFinalGrade(earlyWin = false) {
    let rank = "B";
    let title = "Proficient Transit Conductor";

    if (this.completedMissionsCount >= 5 && this.funds >= 50000) {
      rank = "S";
      title = "Legendary Tokyo Station Master";
    } else if (this.completedMissionsCount >= 4 || this.funds >= 40000) {
      rank = "A";
      title = "Expert Express Dispatcher";
    } else if (this.completedMissionsCount >= 2 || this.funds >= 25000) {
      rank = "B";
      title = "Solid Commuter Operator";
    } else {
      rank = "C";
      title = "Trainee Conductor";
    }

    this.gameResult = {
      rank,
      title,
      turnsTaken: Math.min(this.turn, this.maxTurns),
      funds: this.funds,
      completedMissions: this.completedMissionsCount,
      score: this.score + this.funds / 10 + this.completedMissionsCount * 2000,
      earlyWin
    };

    this.state = GAME_STATES.VICTORY;
    this.audio?.playFanfare();
    this.onStateChange(this.state);
  }
}
