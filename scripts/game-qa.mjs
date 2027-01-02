/**
 * Headless Automated QA Test Suite for Tokyo Railway Board Game
 * Tests 20-station loop continuity, dice math, mission economy, anti-softlock rules, and triangle budgets.
 */

import assert from "node:assert/strict";
import { STATIONS, TILE_TYPES, INITIAL_MISSIONS, MYSTERY_CARDS } from "../src/game/board-stations.js";
import { BoardGameEngine } from "../src/game/board-game.js";

console.log("Running Tokyo Railway Board Game QA tests...");

// 1. Station Topology Tests
assert.equal(STATIONS.length, 20, "Board circuit must have exactly 20 stations");
STATIONS.forEach((station, idx) => {
  assert.equal(station.index, idx, `Station index must be ${idx}`);
  assert.ok(station.name && station.romaji, `Station ${idx} must have name and romaji`);
  assert.equal(station.position.length, 3, `Station ${idx} position must be [x, y, z]`);
  assert.ok(Math.abs(station.position[0]) <= 380, `Station ${idx} x within board boundary`);
  assert.ok(Math.abs(station.position[2]) <= 720, `Station ${idx} z within board boundary`);
  assert.ok(Object.values(TILE_TYPES).includes(station.type), `Station ${idx} has valid type`);

  if (station.type === TILE_TYPES.STATION) {
    assert.ok(station.store && station.store.cargo, `Station ${idx} must have store and cargo`);
    assert.ok(station.store.cargo.cost > 0, `Cargo cost must be positive`);
    assert.ok(station.store.cargo.baseValue > station.store.cargo.cost, `Cargo delivery value must exceed cost`);
  }
});

// Count distribution
const stationCount = STATIONS.filter((s) => s.type === TILE_TYPES.STATION).length;
const buffCount = STATIONS.filter((s) => s.type === TILE_TYPES.BUFF).length;
const debuffCount = STATIONS.filter((s) => s.type === TILE_TYPES.DEBUFF).length;
const eventCount = STATIONS.filter((s) => s.type === TILE_TYPES.EVENT).length;

assert.equal(stationCount, 8, "Must have 8 station stores (40%)");
assert.equal(buffCount, 4, "Must have 4 buff tiles (20%)");
assert.equal(debuffCount, 4, "Must have 4 debuff tiles (20%)");
assert.equal(eventCount, 4, "Must have 4 event tiles (20%)");

// 2. Missions Deck Tests
assert.ok(INITIAL_MISSIONS.length >= 5, "Must have at least 5 initial missions");
INITIAL_MISSIONS.forEach((m) => {
  assert.ok(m.originIndex >= 0 && m.originIndex < 20, "Mission origin must be valid station index");
  assert.ok(m.targetIndex >= 0 && m.targetIndex < 20, "Mission target must be valid station index");
  assert.notEqual(m.originIndex, m.targetIndex, "Origin and target must differ");
  assert.ok(m.rewardYen >= 10000, "Mission reward must be at least ¥10,000");
  assert.ok(m.rewardPoints > 0, "Mission reward points must be positive");
});

// 3. Game State Machine & Anti-Softlock Tests
const game = new BoardGameEngine();
assert.equal(game.turn, 1, "Game must start on turn 1");
assert.equal(game.funds, 10000, "Starting funds must be ¥10,000");
assert.equal(game.currentStationIndex, 0, "Start station must be 0 (Shibuya)");
assert.equal(game.cargo.length, 0, "Starting cargo must be empty");

// Test Dice Rolls
for (let i = 0; i < 100; i += 1) {
  game.state = "ready";
  const roll = game.rollDice();
  assert.ok(roll.raw >= 1 && roll.raw <= 6, "Raw dice roll must be between 1 and 6");
  assert.ok(game.targetStationIndex >= 0 && game.targetStationIndex < 20, "Target index in range 0..19");
}

// Test Cargo Capacity Limit (Max 2)
game.reset();
const testCargo1 = { id: "test_1", cost: 1000, baseValue: 5000, name: "Item 1" };
const testCargo2 = { id: "test_2", cost: 1000, baseValue: 5000, name: "Item 2" };
const testCargo3 = { id: "test_3", cost: 1000, baseValue: 5000, name: "Item 3" };

assert.ok(game.buyStationCargo(testCargo1), "Should buy first item");
assert.ok(game.buyStationCargo(testCargo2), "Should buy second item");
assert.ok(!game.buyStationCargo(testCargo3), "Should reject third item when capacity is 2");
assert.equal(game.cargo.length, 2, "Cargo count must be exactly 2");
assert.equal(game.funds, 8000, "Funds must reflect purchases");

// Test Delivery Completion
const mission1 = game.activeMissions[0]; // Fashion to Akihabara (origin 0 -> target 14)
game.cargo = [{ id: mission1.cargoId, cost: 2500, baseValue: 12000 }];
game.currentStationIndex = mission1.targetIndex; // Arrive at Akihabara

let completedMission = null;
game.onMissionCompleted = (m) => { completedMission = m; };
game.checkDeliveriesForStation(mission1.targetIndex);

assert.ok(completedMission, "Mission must trigger completion callback");
assert.equal(completedMission.id, mission1.id, "Correct mission ID completed");
assert.equal(game.completedMissionsCount, 1, "Completed count increments");
assert.equal(game.cargo.length, 0, "Delivered cargo removed from inventory");
assert.equal(game.funds, 8000 + mission1.rewardYen, "Reward funds awarded");

// Test Anti-Softlock: Consecutive Turn Skip Protection
game.reset();
game.skipNextTurn = true;
const skipRoll = game.rollDice();
assert.equal(skipRoll, null, "Turn was skipped");
assert.equal(game.skipNextTurn, false, "skipNextTurn flag must be cleared");

// Test Anti-Softlock: Backward Shunt Event Suppression
game.reset();
game.currentStationIndex = 2; // Yoyogi
game.isBackwardMove = true;
game.handleArrival();
assert.equal(game.isBackwardMove, false, "Backward flag must reset without recursive trigger");

// Test Victory Evaluation
game.reset();
game.completedMissionsCount = 5;
game.funds = 55000;
game.checkVictoryCondition();
assert.equal(game.state, "victory", "5 missions & ¥50,000 must trigger victory");
assert.equal(game.gameResult.rank, "S", "5 missions & ¥50,000 must award rank S");

// =========================================================================
// 4. Native OpenStreetMap 30-Station Yamanote Game QA Tests
// =========================================================================
console.log("Running Native OpenStreetMap 30-Station Yamanote Game QA tests...");

import {
  YAMANOTE_STATIONS,
  TILE_TYPES as OSM_TILE_TYPES,
  INITIAL_MISSIONS as OSM_MISSIONS,
  MYSTERY_CARDS as OSM_MYSTERY_CARDS,
  TRAIN_LIVERIES
} from "../src/osm-game/yamanote-data.js";
import { OsmGameEngine, GAME_STATES } from "../src/osm-game/game-engine.js";

// A. 30-Station Topology & GPS Coordinates
assert.equal(YAMANOTE_STATIONS.length, 30, "JR Yamanote loop must contain exactly 30 stations");
YAMANOTE_STATIONS.forEach((station, idx) => {
  assert.equal(station.index, idx, `Station index must be ${idx}`);
  assert.ok(station.name && station.romaji && station.code, `Station ${idx} must have name, romaji, and code`);
  assert.equal(station.lngLat.length, 2, `Station ${idx} must have [lng, lat]`);
  
  const [lng, lat] = station.lngLat;
  assert.ok(lng >= 139.69 && lng <= 139.80, `Station ${station.romaji} longitude ${lng} within Tokyo bounds`);
  assert.ok(lat >= 35.60 && lat <= 35.75, `Station ${station.romaji} latitude ${lat} within Tokyo bounds`);
  assert.ok(Object.values(OSM_TILE_TYPES).includes(station.type), `Station ${station.romaji} has valid tile type`);

  if (station.type === OSM_TILE_TYPES.STATION) {
    assert.ok(station.store && station.store.cargo, `Station ${station.romaji} must have store and cargo`);
    assert.ok(station.store.cargo.cost > 0, `Cargo cost for ${station.romaji} must be positive`);
    assert.ok(station.store.cargo.baseValue > station.store.cargo.cost, `Delivery payout must exceed cost`);
  }
});

// Verify Distribution across 30 stations
const osmStationCount = YAMANOTE_STATIONS.filter((s) => s.type === OSM_TILE_TYPES.STATION).length;
const osmBuffCount = YAMANOTE_STATIONS.filter((s) => s.type === OSM_TILE_TYPES.BUFF).length;
const osmDebuffCount = YAMANOTE_STATIONS.filter((s) => s.type === OSM_TILE_TYPES.DEBUFF).length;
const osmEventCount = YAMANOTE_STATIONS.filter((s) => s.type === OSM_TILE_TYPES.EVENT).length;

assert.ok(osmStationCount >= 8, "Must have at least 8 station stores");
assert.ok(osmBuffCount >= 6, "Must have at least 6 buff tiles");
assert.ok(osmDebuffCount >= 6, "Must have at least 6 debuff tiles");
assert.ok(osmEventCount >= 5, "Must have at least 5 event tiles");
assert.equal(osmStationCount + osmBuffCount + osmDebuffCount + osmEventCount, 30, "All 30 tiles must have a designated type");

// B. Missions Deck
assert.ok(OSM_MISSIONS.length >= 6, "Must have at least 6 initial city missions");
OSM_MISSIONS.forEach((m) => {
  assert.ok(m.originIndex >= 0 && m.originIndex < 30, "Mission origin must be valid 0..29 index");
  assert.ok(m.targetIndex >= 0 && m.targetIndex < 30, "Mission target must be valid 0..29 index");
  assert.notEqual(m.originIndex, m.targetIndex, "Origin and target station must differ");
  assert.ok(m.rewardYen >= 10000, "Mission payout must be at least ¥10,000");
  assert.ok(m.rewardPoints > 0, "Mission reward points must be positive");
});

// C. Liveries
assert.ok(TRAIN_LIVERIES.length >= 4, "Must have at least 4 train liveries");
assert.ok(TRAIN_LIVERIES.some((l) => l.id === "yamanote"), "Must have iconic Yamanote livery");

// D. Game State Machine & Mechanics
const osmGame = new OsmGameEngine();
assert.equal(osmGame.turn, 1, "OsmGame starts on turn 1");
assert.equal(osmGame.funds, 10000, "OsmGame starting funds is ¥10,000");
assert.equal(osmGame.currentStationIndex, 0, "OsmGame starts at Tokyo Station (JY01)");
assert.equal(osmGame.cargo.length, 0, "OsmGame starts with empty cargo");

// Test Dice Rolling on 30 stations
for (let i = 0; i < 100; i += 1) {
  osmGame.state = GAME_STATES.READY;
  const roll = osmGame.rollDice();
  assert.ok(roll.raw >= 1 && roll.raw <= 6, "Raw dice roll 1..6");
  assert.ok(osmGame.targetStationIndex >= 0 && osmGame.targetStationIndex < 30, "Target index in 0..29");
}

// Test Cargo Capacity Limit (Max 2)
osmGame.reset();
const osmCargo1 = { id: "c1", cost: 2000, baseValue: 10000, name: "Item 1" };
const osmCargo2 = { id: "c2", cost: 2000, baseValue: 10000, name: "Item 2" };
const osmCargo3 = { id: "c3", cost: 2000, baseValue: 10000, name: "Item 3" };

assert.ok(osmGame.buyStationCargo(osmCargo1), "Should allow 1st cargo purchase");
assert.ok(osmGame.buyStationCargo(osmCargo2), "Should allow 2nd cargo purchase");
assert.ok(!osmGame.buyStationCargo(osmCargo3), "Should reject 3rd cargo purchase (capacity limit)");
assert.equal(osmGame.cargo.length, 2, "Cargo count must be exactly 2");
assert.equal(osmGame.funds, 6000, "Funds deducted correctly");

// Test Delivery Payout & Completion
const osmMission1 = osmGame.activeMissions[0];
osmGame.cargo = [{ id: osmMission1.cargoId, cost: 2600, baseValue: 13000, purchasedAt: osmMission1.originIndex }];
osmGame.currentStationIndex = osmMission1.targetIndex;

let osmCompleted = null;
osmGame.onMissionCompleted = (m) => { osmCompleted = m; };
osmGame.checkDeliveriesForStation(osmMission1.targetIndex);

assert.ok(osmCompleted, "Delivery completion callback triggered");
assert.equal(osmGame.completedMissionsCount, 1, "Completed missions incremented");
assert.equal(osmGame.cargo.length, 0, "Delivered cargo removed from inventory");

// Test Fallback Base-Value Sale Anti-Softlock (No Active Mission)
osmGame.reset();
const uncontractedItem = { id: "uncontracted_item", name: "Antique Item", cost: 3000, baseValue: 7500, purchasedAt: 0 };
osmGame.cargo = [uncontractedItem];
let fallbackSaleCompleted = null;
osmGame.onMissionCompleted = (m) => { fallbackSaleCompleted = m; };
osmGame.checkDeliveriesForStation(5); // Arrive at station 5 (different from purchase station 0)

assert.ok(fallbackSaleCompleted, "Fallback base-value sale triggered");
assert.equal(osmGame.cargo.length, 0, "Item successfully sold and inventory freed");
assert.equal(osmGame.funds, 10000 + 7500, "Base value credited to player funds");

// Test Anti-Softlock (Skip next turn flag cleared)
osmGame.reset();
osmGame.skipNextTurn = true;
const skippedRoll = osmGame.rollDice();
assert.equal(skippedRoll, null, "Turn was skipped");
assert.equal(osmGame.skipNextTurn, false, "skipNextTurn cleared to prevent softlock");

// Test Victory & Ranking (Solo)
osmGame.reset("solo");
osmGame.completedMissionsCount = 5;
osmGame.funds = 60000;
osmGame.checkVictoryCondition();
assert.equal(osmGame.state, GAME_STATES.VICTORY, "Victory triggered on meeting mission threshold");
assert.equal(osmGame.gameResult.rank, "S", "Awarded S-rank for exceptional performance in solo");
assert.equal(osmGame.gameResult.mode, "solo", "Solo result mode");

// =========================================================================
// 5. 2-Player Local Pass-and-Play QA Tests
// =========================================================================
console.log("Running 2-Player Local Pass-and-Play QA tests...");

const pnpGame = new OsmGameEngine({ mode: "pass_and_play" });
assert.equal(pnpGame.mode, "pass_and_play", "Engine initializes in pass_and_play mode");
assert.equal(pnpGame.players.length, 2, "Pass-and-play initializes exactly 2 players");
assert.equal(pnpGame.activePlayerIndex, 0, "Starts on Player 1");
assert.equal(pnpGame.players[0].trackOffset, -1.8, "Player 1 on inner track offset (-1.8m)");
assert.equal(pnpGame.players[1].trackOffset, 1.8, "Player 2 on outer track offset (+1.8m)");

// Test Turn Alternation & Round Turn Counter
let turnSwitchedPlayer = null;
pnpGame.onPlayerTurnChange = (p) => { turnSwitchedPlayer = p; };

assert.equal(pnpGame.turn, 1, "Initial round is 1");
assert.equal(pnpGame.currentPlayer.id, 0, "Active player is Player 1");

pnpGame.advanceTurn();
assert.equal(pnpGame.activePlayerIndex, 1, "Turn switches to Player 2");
assert.equal(pnpGame.currentPlayer.id, 1, "Active player is Player 2");
assert.equal(turnSwitchedPlayer?.id, 1, "onPlayerTurnChange callback received Player 2");
assert.equal(pnpGame.turn, 1, "Round turn counter does NOT increment until all players move");

pnpGame.advanceTurn();
assert.equal(pnpGame.activePlayerIndex, 0, "Turn cycles back to Player 1");
assert.equal(pnpGame.currentPlayer.id, 0, "Active player is Player 1");
assert.equal(pnpGame.turn, 2, "Round turn counter increments to 2 after full round");

// Test Independent Player State & Inventory Isolation
pnpGame.reset("pass_and_play");
const cargoP1 = { id: "p1_gpu", name: "P1 GPU", cost: 3000, baseValue: 9000 };
assert.ok(pnpGame.buyStationCargo(cargoP1), "Player 1 buys cargo");
assert.equal(pnpGame.players[0].cargo.length, 1, "Player 1 has 1 cargo item");
assert.equal(pnpGame.players[0].funds, 7000, "Player 1 funds deducted");
assert.equal(pnpGame.players[1].cargo.length, 0, "Player 2 cargo remains empty");
assert.equal(pnpGame.players[1].funds, 10000, "Player 2 funds unaffected");

// Switch to Player 2
pnpGame.advanceTurn();
const cargoP2 = { id: "p2_bento", name: "P2 Bento", cost: 2000, baseValue: 6000 };
assert.ok(pnpGame.buyStationCargo(cargoP2), "Player 2 buys cargo");
assert.equal(pnpGame.players[1].cargo.length, 1, "Player 2 has 1 cargo item");
assert.equal(pnpGame.players[1].funds, 8000, "Player 2 funds deducted");
assert.equal(pnpGame.players[0].cargo.length, 1, "Player 1 cargo unaffected");
assert.equal(pnpGame.players[0].funds, 7000, "Player 1 funds unaffected");

// Test Competitive Delivery Claiming (First to Deliver Wins Bounty)
pnpGame.reset("pass_and_play");
const missionTarget = pnpGame.activeMissions[0]; // e.g. target station
pnpGame.players[0].cargo = [{ id: missionTarget.cargoId, cost: 2500, baseValue: 10000, purchasedAt: missionTarget.originIndex }];
pnpGame.players[1].cargo = [{ id: missionTarget.cargoId, cost: 2500, baseValue: 10000, purchasedAt: missionTarget.originIndex }];

// Player 1 delivers first
pnpGame.activePlayerIndex = 0;
pnpGame.currentStationIndex = missionTarget.targetIndex;
pnpGame.checkDeliveriesForStation(missionTarget.targetIndex);

assert.equal(missionTarget.completed, true, "Mission marked completed");
assert.equal(missionTarget.claimedBy, 0, "Mission claimed by Player 1");
assert.equal(pnpGame.players[0].cargo.length, 0, "Player 1 cargo consumed");
assert.equal(pnpGame.players[0].completedMissionsCount, 1, "Player 1 mission count incremented");

// Player 2 arrives later with same cargo (High-reward bounty already claimed)
pnpGame.activePlayerIndex = 1;
pnpGame.currentStationIndex = missionTarget.targetIndex;
pnpGame.checkDeliveriesForStation(missionTarget.targetIndex);

// Anti-softlock fallback: Since mission is already claimed, Player 2 sells for base value!
assert.equal(pnpGame.players[1].cargo.length, 0, "Player 2 uncontracted cargo sold via anti-softlock base-value");
assert.equal(pnpGame.players[1].completedMissionsCount, 0, "Player 2 did not claim high-reward bounty");
assert.equal(pnpGame.players[1].funds, 10000 + 10000, "Player 2 received base value payout");

// Test Head-to-Head Versus Final Grade & Winner Evaluation
pnpGame.reset("pass_and_play");
pnpGame.players[0].funds = 45000;
pnpGame.players[0].completedMissionsCount = 4;
pnpGame.players[1].funds = 20000;
pnpGame.players[1].completedMissionsCount = 1;

pnpGame.evaluateFinalGrade(true);
assert.equal(pnpGame.state, GAME_STATES.VICTORY, "Victory state set");
assert.equal(pnpGame.gameResult.mode, "pass_and_play", "Result mode is pass_and_play");
assert.equal(pnpGame.gameResult.winner.id, 0, "Player 1 correctly declared winner");
assert.equal(pnpGame.gameResult.isTie, false, "Not a tie");
assert.equal(pnpGame.gameResult.players[0].rank, "S", "Player 1 awarded S rank");
assert.equal(pnpGame.gameResult.players[1].rank, "B", "Player 2 awarded B rank");

// Test Dynamic Mode Toggle
pnpGame.setMode("solo");
assert.equal(pnpGame.mode, "solo", "Switched to solo mode");
assert.equal(pnpGame.players.length, 1, "Solo mode uses 1 player");

pnpGame.setMode("pass_and_play");
assert.equal(pnpGame.mode, "pass_and_play", "Switched back to pass_and_play");
assert.equal(pnpGame.players.length, 2, "Pass-and-play restores 2 players");

console.log("All Tokyo Railway Board Game QA tests passed successfully! ✓");


