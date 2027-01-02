/**
 * Board Game State Machine for Native OpenStreetMap Tokyo Railway Game
 * 30-station loop, turns, dice roll, store economy, buffs/debuffs, and rank evaluation.
 */

import {
  DEFAULT_PLAYERS, INITIAL_MISSIONS, MYSTERY_CARDS, TILE_TYPES, TRAIN_LIVERIES, YAMANOTE_STATIONS
} from "./yamanote-data.js";

export const GAME_STATES = Object.freeze({
  READY: "ready",
  ROLLING: "rolling",
  MOVING: "moving",
  STATION_MODAL: "station_modal",
  EVENT_MODAL: "event_modal",
  VICTORY: "victory",
  GAME_OVER: "game_over"
});

export class OsmGameEngine {
  constructor(options = {}) {
    this.audio = options.audio || null;
    this.onStateChange = options.onStateChange || (() => {});
    this.onEventTriggered = options.onEventTriggered || (() => {});
    this.onMissionCompleted = options.onMissionCompleted || (() => {});
    this.onPlayerTurnChange = options.onPlayerTurnChange || (() => {});
    this.maxCargoCapacity = 2;

    this.mode = options.mode || "pass_and_play";
    this.reset(this.mode);
  }

  reset(mode = this.mode || "pass_and_play") {
    this.mode = mode; // "solo" | "pass_and_play"
    this.turn = 1;
    this.maxTurns = 20;
    this.activePlayerIndex = 0;

    const numPlayers = this.mode === "pass_and_play" ? 2 : 1;
    this.players = DEFAULT_PLAYERS.slice(0, numPlayers).map((cfg) => ({
      ...cfg,
      funds: 10000,
      score: 0,
      currentStationIndex: cfg.startStationIndex || 0,
      targetStationIndex: cfg.startStationIndex || 0,
      cargo: [],
      completedMissionsCount: 0,
      skipNextTurn: false,
      extraMoves: 0,
      speedCapped: false,
      turnsTaken: 0,
      lastRoll: null
    }));

    // Shared competitive mission pool
    this.activeMissions = INITIAL_MISSIONS.map((m) => ({ ...m, completed: false, claimedBy: null }));

    // Movement state
    this.isTraveling = false;
    this.travelProgress = 1; // 0 to 1
    this.travelDuration = 3.2; // seconds for full journey
    this.travelTimeElapsed = 0;
    this.fastForward = false;
    this.isBackwardMove = false;

    // Livery selection
    this.selectedLivery = TRAIN_LIVERIES[0]; // Yamanote Green default

    this.state = GAME_STATES.READY;
    this.lastEvent = null;
    this.gameResult = null;
  }

  setMode(mode) {
    if (mode !== "solo" && mode !== "pass_and_play") return;
    this.reset(mode);
    this.onStateChange(this.state);
  }

  get currentPlayer() {
    return this.players[this.activePlayerIndex] || this.players[0];
  }

  // Active player property accessors for transparent backward compatibility
  get currentStationIndex() { return this.currentPlayer.currentStationIndex; }
  set currentStationIndex(v) { this.currentPlayer.currentStationIndex = v; }

  get targetStationIndex() { return this.currentPlayer.targetStationIndex; }
  set targetStationIndex(v) { this.currentPlayer.targetStationIndex = v; }

  get funds() { return this.currentPlayer.funds; }
  set funds(v) { this.currentPlayer.funds = v; }

  get score() { return this.currentPlayer.score; }
  set score(v) { this.currentPlayer.score = v; }

  get cargo() { return this.currentPlayer.cargo; }
  set cargo(v) { this.currentPlayer.cargo = v; }

  get completedMissionsCount() { return this.currentPlayer.completedMissionsCount; }
  set completedMissionsCount(v) { this.currentPlayer.completedMissionsCount = v; }

  get skipNextTurn() { return this.currentPlayer.skipNextTurn; }
  set skipNextTurn(v) { this.currentPlayer.skipNextTurn = v; }

  get extraMoves() { return this.currentPlayer.extraMoves; }
  set extraMoves(v) { this.currentPlayer.extraMoves = v; }

  get speedCapped() { return this.currentPlayer.speedCapped; }
  set speedCapped(v) { this.currentPlayer.speedCapped = v; }

  get lastRoll() { return this.currentPlayer.lastRoll; }
  set lastRoll(v) { this.currentPlayer.lastRoll = v; }

  setLivery(liveryId) {
    const found = TRAIN_LIVERIES.find((l) => l.id === liveryId);
    if (found) this.selectedLivery = found;
  }

  rollDice() {
    if (this.state !== GAME_STATES.READY) return null;

    // Check if turn was skipped
    if (this.skipNextTurn) {
      this.skipNextTurn = false;
      this.audio?.playDebuffBuzzer();
      this.onEventTriggered({
        type: "info",
        title: "Turn Skipped!",
        icon: "⏳",
        text: "Station platform congestion held your train. You must yield this turn."
      });
      this.advanceTurn();
      return null;
    }

    this.state = GAME_STATES.ROLLING;
    this.audio?.playDiceRoll();

    let rawRoll = Math.floor(Math.random() * 6) + 1;
    if (this.speedCapped) {
      rawRoll = Math.min(rawRoll, 3);
      this.speedCapped = false;
    }

    const totalMove = rawRoll + this.extraMoves;
    this.lastRoll = { raw: rawRoll, extra: this.extraMoves, total: totalMove };
    this.extraMoves = 0;

    const targetIdx = (this.currentStationIndex + totalMove) % YAMANOTE_STATIONS.length;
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

    // Smooth speed scaling: longer journeys take realistic time
    let stationsMoved = isBackward
      ? ((this.currentStationIndex - targetIdx) % YAMANOTE_STATIONS.length + YAMANOTE_STATIONS.length) % YAMANOTE_STATIONS.length
      : ((targetIdx - this.currentStationIndex) % YAMANOTE_STATIONS.length + YAMANOTE_STATIONS.length) % YAMANOTE_STATIONS.length;
    if (stationsMoved === 0) stationsMoved = 1;
    this.travelDuration = Math.max(3.2, 2.2 + stationsMoved * 1.2);

    this.audio?.startMotor();
    this.onStateChange(this.state);
  }

  getEasedProgress() {
    const t = Math.max(0, Math.min(1, this.travelProgress));
    // Smooth easeInOutCubic for realistic train acceleration and deceleration
    return t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  skipTravel() {
    if (!this.isTraveling) return;
    this.fastForward = true;
    this.finishTravel();
  }

  finishTravel() {
    this.isTraveling = false;
    this.travelProgress = 1;
    this.currentStationIndex = this.targetStationIndex;

    this.audio?.stopMotor();
    this.audio?.playAirBrake();
    this.audio?.playStationChime();

    this.handleArrival();
  }

  update(delta) {
    if (!this.isTraveling) return;

    const speedMultiplier = this.fastForward ? 12.0 : 1.0;
    this.travelTimeElapsed += delta * speedMultiplier;
    this.travelProgress = Math.min(1.0, this.travelTimeElapsed / this.travelDuration);

    if (Math.random() < delta * (this.fastForward ? 1 : 2.0)) {
      this.audio?.playRailJoint();
    }

    if (this.audio) {
      // Speed curve matches derivative of cubic easing
      const t = this.travelProgress;
      const speedNorm = t < 0.5 ? 12 * t * t : 12 * Math.pow(1 - t, 2);
      const clampedSpeed = Math.min(1.0, speedNorm / 3.0);
      this.audio.updateMotor(clampedSpeed);
    }

    if (this.travelProgress >= 1.0) {
      this.finishTravel();
    }
  }

  handleArrival() {
    const station = YAMANOTE_STATIONS[this.currentStationIndex];

    // Check for pending deliveries
    this.checkDeliveriesForStation(station.index);

    // Anti-softlock: Backward shunt suppresses recursive debuff trigger
    if (this.isBackwardMove) {
      this.isBackwardMove = false;
      this.state = GAME_STATES.READY;
      this.advanceTurn();
      return;
    }

    // Process Tile Type
    if (station.type === TILE_TYPES.STATION) {
      this.funds += 500; // Platform arrival bonus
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
      // 1. High-reward contract delivery
      const mission = this.activeMissions.find(
        (m) => !m.completed && m.cargoId === item.id && m.targetIndex === stationIdx
      );
      if (mission) {
        mission.completed = true;
        mission.claimedBy = this.activePlayerIndex;
        this.funds += mission.rewardYen;
        this.score += mission.rewardPoints;
        this.completedMissionsCount += 1;
        deliveredIndexes.push(cargoIdx);

        this.audio?.playFanfare();
        this.onMissionCompleted(mission);
      } else {
        // 2. Anti-softlock fallback: If no active contract exists for this cargo in the game,
        // sell it for base value upon arriving at any station other than purchase station
        const hasActiveMission = this.activeMissions.some(
          (m) => !m.completed && m.cargoId === item.id
        );
        if (!hasActiveMission && item.purchasedAt !== stationIdx) {
          const payout = item.baseValue || (item.cost * 1.5);
          this.funds += payout;
          this.score += 500;
          deliveredIndexes.push(cargoIdx);

          this.audio?.playFanfare();
          this.onMissionCompleted({
            title: item.name || "Cargo Sale",
            rewardYen: payout,
            rewardPoints: 500,
            isBaseSale: true
          });
        }
      }
    });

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
      const backIdx = (this.currentStationIndex - 1 + YAMANOTE_STATIONS.length) % YAMANOTE_STATIONS.length;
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
    } else if (card.effect === "move_back") {
      const backIdx = (this.currentStationIndex - 1 + YAMANOTE_STATIONS.length) % YAMANOTE_STATIONS.length;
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
    this.currentPlayer.turnsTaken += 1;
    this.checkVictoryCondition();
    if (this.state === GAME_STATES.VICTORY || this.state === GAME_STATES.GAME_OVER) return;

    if (this.mode === "pass_and_play") {
      const nextIdx = (this.activePlayerIndex + 1) % this.players.length;
      this.activePlayerIndex = nextIdx;

      // Increment round turn when cycling back to Player 1
      if (nextIdx === 0) {
        this.turn += 1;
      }

      if (this.turn > this.maxTurns) {
        this.evaluateFinalGrade(false);
      } else {
        this.state = GAME_STATES.READY;
        this.onPlayerTurnChange(this.currentPlayer);
        this.onStateChange(this.state);
      }
    } else {
      this.turn += 1;
      if (this.turn > this.maxTurns) {
        this.evaluateFinalGrade(false);
      } else {
        this.state = GAME_STATES.READY;
        this.onStateChange(this.state);
      }
    }
  }

  checkVictoryCondition() {
    if (this.mode === "pass_and_play") {
      const anyPlayerGoal = this.players.some(
        (p) => p.completedMissionsCount >= 5 || p.funds >= 50000
      );
      const allMissionsClaimed = this.activeMissions.every((m) => m.completed);
      if (anyPlayerGoal || allMissionsClaimed) {
        this.evaluateFinalGrade(true);
      }
    } else {
      if (this.completedMissionsCount >= 5 || this.funds >= 50000) {
        this.evaluateFinalGrade(true);
      }
    }
  }

  evaluateFinalGrade(earlyWin = false) {
    if (this.mode === "pass_and_play") {
      const playerResults = this.players.map((p) => {
        const totalScore = p.score + Math.floor(p.funds / 10) + p.completedMissionsCount * 2000;
        let rank = "B";
        if (p.completedMissionsCount >= 4 && p.funds >= 40000) rank = "S";
        else if (p.completedMissionsCount >= 3 || p.funds >= 30000) rank = "A";
        else if (p.completedMissionsCount >= 2 || p.funds >= 20000) rank = "B";
        else rank = "C";

        return {
          id: p.id,
          name: p.name,
          shortName: p.shortName,
          themeColor: p.themeColor,
          icon: p.icon,
          funds: p.funds,
          completedMissions: p.completedMissionsCount,
          score: totalScore,
          rank
        };
      });

      const p1 = playerResults[0];
      const p2 = playerResults[1];
      let winner = null;
      let isTie = false;
      if (p1.score > p2.score) {
        winner = p1;
      } else if (p2.score > p1.score) {
        winner = p2;
      } else {
        isTie = true;
      }

      this.gameResult = {
        mode: "pass_and_play",
        winner,
        isTie,
        players: playerResults,
        turnsTaken: Math.min(this.turn, this.maxTurns),
        earlyWin,
        rank: winner ? winner.rank : "A",
        title: winner ? `${winner.name} Victory` : "Even Dispatch Match",
        funds: winner ? winner.funds : p1.funds,
        completedMissions: winner ? winner.completedMissions : p1.completedMissions,
        score: winner ? winner.score : p1.score
      };
    } else {
      let rank = "B";
      let title = "Proficient Tokyo Dispatcher";

      if (this.completedMissionsCount >= 5 && this.funds >= 50000) {
        rank = "S";
        title = "Legendary Yamanote Station Master";
      } else if (this.completedMissionsCount >= 4 || this.funds >= 40000) {
        rank = "A";
        title = "Expert Yamanote Conductor";
      } else if (this.completedMissionsCount >= 2 || this.funds >= 25000) {
        rank = "B";
        title = "Solid Commuter Operator";
      } else {
        rank = "C";
        title = "Trainee Conductor";
      }

      this.gameResult = {
        mode: "solo",
        rank,
        title,
        turnsTaken: Math.min(this.turn, this.maxTurns),
        funds: this.funds,
        completedMissions: this.completedMissionsCount,
        score: this.score + Math.floor(this.funds / 10) + this.completedMissionsCount * 2000,
        earlyWin
      };
    }

    this.state = GAME_STATES.VICTORY;
    this.audio?.playFanfare();
    this.onStateChange(this.state);
  }
}
