/**
 * Procedural 3D Model Railway Circuit & Station Geometry
 * Builds the 20-station loop, ballast, ties, rails, platforms, and floating event markers.
 */

import { Builder, MATERIAL } from "../builder.js";
import { STATIONS, TILE_TYPES } from "./board-stations.js";

export const TRACK_GAUGE = 1.435;
export const PLATFORM_HEIGHT = 1.1;

// 1. Spline Curve passing through all 20 stations
const stationPoints = STATIONS.map((s) => new THREE.Vector3(...s.position));
export const boardLoopCurve = new THREE.CatmullRomCurve3(stationPoints, true, "catmullrom", 0.22);
boardLoopCurve.arcLengthDivisions = 2000;
boardLoopCurve.updateArcLengths();

export const routeLength = boardLoopCurve.getLength();

// Compute exact parameter u for each station
export const stationU = STATIONS.map((station) => {
  let bestU = 0;
  let bestDist = Infinity;
  for (let i = 0; i <= 2000; i += 1) {
    const u = i / 2000;
    const pt = boardLoopCurve.getPointAt(u);
    const d = Math.hypot(pt.x - station.position[0], pt.z - station.position[2]);
    if (d < bestDist) {
      bestDist = d;
      bestU = u;
    }
  }
  return bestU;
});

export function getStationU(stationIndex) {
  return stationU[((stationIndex % 20) + 20) % 20];
}

export function yawAt(u) {
  const tangent = boardLoopCurve.getTangentAt((u % 1 + 1) % 1);
  return Math.atan2(tangent.x, tangent.z);
}

/**
 * Procedural Model Railway Geometry Generator
 */
export function createBoardRailway() {
  const group = new THREE.Group();
  group.name = "Tokyo 3D Model Railway Board";

  const builder = new Builder();
  const SAMPLES = 240; // Samples along the loop
  const BATCH_SIZE = 30; // 8 batches to respect the 1,500 tri limit per asset

  // A. Ballast Roadbed & Concrete Deck
  for (let b = 0; b < SAMPLES / BATCH_SIZE; b += 1) {
    builder.beginAsset(`board ballast segment ${b}`);
    const startIdx = b * BATCH_SIZE;
    const endIdx = startIdx + BATCH_SIZE;

    for (let i = startIdx; i < endIdx; i += 1) {
      const u1 = i / SAMPLES;
      const u2 = (i + 1) / SAMPLES;
      const p1 = boardLoopCurve.getPointAt(u1);
      const p2 = boardLoopCurve.getPointAt(u2);
      const dy = p2.y - p1.y;
      const flat = Math.hypot(p2.x - p1.x, p2.z - p1.z);
      const len = Math.hypot(flat, dy) + 0.2;
      const yaw = Math.atan2(p2.x - p1.x, p2.z - p1.z);
      const pitch = -Math.atan2(dy, flat);

      builder.push((p1.x + p2.x) / 2, (p1.y + p2.y) / 2, (p1.z + p2.z) / 2, pitch, yaw);
      // Crushed stone ballast roadbed
      builder.box(0, -0.16, 0, 4.2, 0.32, len, "#63666a");
      // Ballast beveled shoulders
      builder.box(0, -0.28, 0, 5.0, 0.18, len, "#4d5154");

      // Viaduct piers for elevated sections (where y > 4.5m)
      if (p1.y > 4.5 && i % 4 === 0) {
        const colHeight = Math.max(1.2, p1.y - 0.4);
        builder.box(0, -colHeight / 2 - 0.2, 0, 1.8, colHeight, 1.6, "#78716c");
        // Footing pad
        builder.box(0, -colHeight - 0.1, 0, 2.6, 0.4, 2.4, "#52525b");
      }
      builder.pop();
    }
    builder.endAsset();
  }

  // B. Steel Rails
  for (let b = 0; b < SAMPLES / BATCH_SIZE; b += 1) {
    builder.beginAsset(`board rails segment ${b}`);
    const startIdx = b * BATCH_SIZE;
    const endIdx = startIdx + BATCH_SIZE;

    for (let i = startIdx; i < endIdx; i += 1) {
      const u1 = i / SAMPLES;
      const u2 = (i + 1) / SAMPLES;
      const p1 = boardLoopCurve.getPointAt(u1);
      const p2 = boardLoopCurve.getPointAt(u2);
      const dy = p2.y - p1.y;
      const flat = Math.hypot(p2.x - p1.x, p2.z - p1.z);
      const len = Math.hypot(flat, dy) + 0.15;
      const yaw = Math.atan2(p2.x - p1.x, p2.z - p1.z);
      const pitch = -Math.atan2(dy, flat);

      builder.push((p1.x + p2.x) / 2, (p1.y + p2.y) / 2, (p1.z + p2.z) / 2, pitch, yaw);
      // Twin running rails (1.435m gauge)
      for (const side of [-1, 1]) {
        const railX = side * (TRACK_GAUGE / 2);
        // Rail head & web (nickel silver / steel shine)
        builder.box(railX, 0.14, 0, 0.12, 0.22, len, "#94a3b8", MATERIAL.METAL);
      }
      builder.pop();
    }
    builder.endAsset();
  }

  // C. Ties / Sleepers (Precast Concrete & Timber Ties)
  const SLEEPER_COUNT = Math.floor(routeLength / 0.95);
  const SLEEPER_BATCH = 80;
  for (let b = 0; b < Math.ceil(SLEEPER_COUNT / SLEEPER_BATCH); b += 1) {
    builder.beginAsset(`board sleepers segment ${b}`);
    const start = b * SLEEPER_BATCH;
    const end = Math.min(SLEEPER_COUNT, start + SLEEPER_BATCH);

    for (let i = start; i < end; i += 1) {
      const u = i / SLEEPER_COUNT;
      const pt = boardLoopCurve.getPointAt(u);
      const tg = boardLoopCurve.getTangentAt(u);
      const yaw = Math.atan2(tg.x, tg.z);

      builder.push(pt.x, pt.y + 0.02, pt.z, 0, yaw);
      // Sleeper body
      builder.box(0, 0, 0, 2.5, 0.14, 0.24, "#cbd5e1", MATERIAL.MATTE);
      // Steel tie fastening plates under rails
      for (const side of [-1, 1]) {
        builder.box(side * (TRACK_GAUGE / 2), 0.07, 0, 0.28, 0.03, 0.22, "#334155", MATERIAL.METAL);
      }
      builder.pop();
    }
    builder.endAsset();
  }

  // D. Station Platforms, Canopies & Nameboards
  builder.beginAsset("board station platforms");
  STATIONS.forEach((station, index) => {
    const u = stationU[index];
    const pt = boardLoopCurve.getPointAt(u);
    const tg = boardLoopCurve.getTangentAt(u);
    const yaw = Math.atan2(tg.x, tg.z);

    builder.push(pt.x, pt.y, pt.z, 0, yaw);

    // Platform side (right side of track: x = +2.6m)
    const platX = 2.65;
    const platLen = 28;
    const platWidth = 3.6;

    // Concrete platform slab
    builder.box(platX + platWidth / 2, PLATFORM_HEIGHT / 2, 0, platWidth, PLATFORM_HEIGHT, platLen, "#9ca3af");
    // Platform paved surface
    builder.box(platX + platWidth / 2, PLATFORM_HEIGHT + 0.04, 0, platWidth - 0.1, 0.08, platLen - 0.2, "#e5e7eb");
    // Yellow tactile Braille safety edge line
    builder.box(platX + 0.25, PLATFORM_HEIGHT + 0.09, 0, 0.28, 0.02, platLen - 0.4, "#f59e0b", MATERIAL.MATTE);

    // Modern Station Canopy Roof
    builder.box(platX + platWidth / 2, PLATFORM_HEIGHT + 3.4, 0, platWidth + 0.6, 0.18, platLen * 0.75, "#334155", MATERIAL.METAL);
    // Canopy support columns
    for (const cz of [-8, 0, 8]) {
      builder.cylinder(platX + platWidth / 2, PLATFORM_HEIGHT + 1.7, cz, 0.12, 0.12, 3.4, "#64748b", MATERIAL.METAL, 6);
    }

    // Japanese illuminated Station Nameboard (e.g. 渋谷 SHIBUYA)
    builder.box(platX + platWidth / 2, PLATFORM_HEIGHT + 2.2, 0, 0.14, 0.75, 2.6, "#00965e", MATERIAL.EMISSIVE);
    builder.box(platX + platWidth / 2, PLATFORM_HEIGHT + 2.65, 0, 0.12, 0.18, 2.6, "#ffffff", MATERIAL.EMISSIVE);

    // Waiting benches on platform
    for (const bz of [-5, 5]) {
      builder.box(platX + 1.8, PLATFORM_HEIGHT + 0.45, bz, 0.6, 0.4, 1.8, "#3b82f6", MATERIAL.MATTE);
    }

    builder.pop();
  });
  builder.endAsset();

  const trackMeshGroup = builder.toThreeGroup();
  group.add(trackMeshGroup);

  // E. Floating 3D Holographic Event Markers
  const markers = [];
  STATIONS.forEach((station, index) => {
    const markerGroup = new THREE.Group();
    markerGroup.name = `marker-${station.index}-${station.type}`;
    const [x, y, z] = station.position;
    markerGroup.position.set(x, y + 4.5, z);

    const mBuilder = new Builder();
    mBuilder.beginAsset(`marker geometry ${index}`);

    if (station.type === TILE_TYPES.STATION) {
      // Station Store Marker: Emerald Diamond & Store Pedestal
      mBuilder.cylinder(0, 0, 0, 0.9, 0.0, 1.1, "#10b981", MATERIAL.EMISSIVE, 6);
      mBuilder.cylinder(0, 0.9, 0, 0.0, 0.9, 0.7, "#10b981", MATERIAL.EMISSIVE, 6);
      // Floating ring
      mBuilder.cylinder(0, 0.45, 0, 1.3, 1.3, 0.08, "#34d399", MATERIAL.EMISSIVE, 8);
    } else if (station.type === TILE_TYPES.BUFF) {
      // Buff Marker: Cyan Star Plus
      mBuilder.box(0, 0.4, 0, 0.35, 1.5, 0.35, "#38bdf8", MATERIAL.EMISSIVE);
      mBuilder.box(0, 0.4, 0, 1.5, 0.35, 0.35, "#38bdf8", MATERIAL.EMISSIVE);
      mBuilder.box(0, 0.4, 0, 0.35, 0.35, 1.5, "#38bdf8", MATERIAL.EMISSIVE);
    } else if (station.type === TILE_TYPES.DEBUFF) {
      // Debuff Marker: Amber/Red Warning Hazard Icon
      mBuilder.cylinder(0, 0.35, 0, 1.2, 0.2, 1.4, "#ef4444", MATERIAL.EMISSIVE, 3);
      mBuilder.cylinder(0, 0.35, 0, 0.18, 0.18, 0.7, "#1e293b", MATERIAL.MATTE, 4);
    } else {
      // Mystery / Event Marker: Golden Question Gem
      mBuilder.box(0, 0.5, 0, 1.1, 1.1, 1.1, "#f59e0b", MATERIAL.EMISSIVE);
      mBuilder.box(0, 1.25, 0, 0.3, 0.3, 0.3, "#fde68a", MATERIAL.EMISSIVE);
    }
    mBuilder.endAsset();

    const mesh = mBuilder.toThreeGroup();
    markerGroup.add(mesh);
    group.add(markerGroup);

    markers.push({
      group: markerGroup,
      baseY: y + 4.5,
      phase: index * 0.45,
      type: station.type
    });
  });

  return {
    group,
    curve: boardLoopCurve,
    stationU,
    markers,
    update: (time) => {
      markers.forEach((m) => {
        m.group.position.y = m.baseY + Math.sin(time * 2.2 + m.phase) * 0.35;
        m.group.rotation.y = time * 0.8 + m.phase;
      });
    }
  };
}
