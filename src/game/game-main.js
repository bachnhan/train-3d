/**
 * Main Game Orchestrator & Entrypoint for Tokyo Railway Board Game
 * Initializes Tokyo 3D diorama scenery, 3D model railway loop, train kinematics, audio, cameras, and HUD.
 */

import { createWorld } from "../scene.js";
import { createSkyAtmosphere } from "../sky.js";
import { createRiverBoat } from "../riverboat.js";
import { createAnimatedPromenadePedestrians } from "../pedestrians.js";
import { TrafficController } from "../traffic.js";
import { RiverWater } from "../water.js";
import { WeatherController } from "../weather.js";
import { SimulationLoop } from "../simulation-loop.js";
import { createOrbitControls } from "../controls.js";
import { Builder } from "../builder.js";

import { boardLoopCurve, createBoardRailway, routeLength } from "./board-track.js";
import { BoardGameEngine } from "./board-game.js";
import { BoardAudioEngine } from "./board-audio.js";
import { BoardCameraController } from "./board-cameras.js";
import { BoardHudController } from "./board-hud.js";

const CAR_LENGTH = 12;
const CAR_SPACING = 12.8;
const BOGIE_WHEELBASE = 8;
const carGap = CAR_SPACING / routeLength;
const bogieGap = BOGIE_WHEELBASE / routeLength / 2;

export function initGame() {
  const canvas = document.getElementById("game-canvas");
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(22, window.innerWidth / window.innerHeight, 2, 5200);
  camera.position.set(220, 360, 480);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance"
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  // 1. Create Tokyo 3D Scenery Environment
  const { sun, hemi } = createWorld(scene);
  createSkyAtmosphere(scene);
  createRiverBoat(scene);
  createAnimatedPromenadePedestrians(scene);
  const riverWater = new RiverWater(scene);
  const trafficController = new TrafficController(scene);

  const audio = new BoardAudioEngine();
  const weatherController = new WeatherController({
    scene,
    sun,
    hemi,
    renderer,
    onThunder: () => audio.playDebuffBuzzer()
  });

  // 2. Add 3D Model Railway Board Loop & Markers
  const boardRailway = createBoardRailway();
  scene.add(boardRailway.group);

  // 3. Instantiate Game State Engine
  const game = new BoardGameEngine({ audio });

  // 4. Create Player Train Model
  function buildCommuterTrain(livery) {
    const trainGroup = new THREE.Group();
    trainGroup.name = "Player Board Train";

    ["lead", "trailer", "tail"].forEach((carType) => {
      const b = new Builder();
      b.beginAsset(`Train car ${carType}`);
      b.buildCommuterCar({
        length: CAR_LENGTH,
        carType,
        primaryColor: livery.color,
        accentColor: livery.accent
      });
      b.endAsset();
      const carMesh = b.toThreeGroup();
      trainGroup.add(carMesh);
    });

    return trainGroup;
  }

  const train = buildCommuterTrain(game.selectedLivery);
  scene.add(train);

  // Train Kinematics helper
  const frontPoints = train.children.map(() => new THREE.Vector3());
  const rearPoints = train.children.map(() => new THREE.Vector3());

  function placeCar(car, index, centerU) {
    const frontU = (centerU + bogieGap + 1.0) % 1.0;
    const rearU = (centerU - bogieGap + 1.0) % 1.0;
    const front = boardLoopCurve.getPointAt(frontU, frontPoints[index]);
    const rear = boardLoopCurve.getPointAt(rearU, rearPoints[index]);

    car.position.set(
      (front.x + rear.x) / 2,
      (front.y + rear.y) / 2 + 0.18,
      (front.z + rear.z) / 2
    );
    const dx = front.x - rear.x;
    const dz = front.z - rear.z;
    if (dx * dx + dz * dz > 1e-6) {
      car.rotation.y = Math.atan2(dx, dz);
    }
  }

  function placeTrain(u) {
    train.children.forEach((car, index) => {
      const centerU = (u - index * carGap + 1.0) % 1.0;
      placeCar(car, index, centerU);
    });
  }

  placeTrain(game.travelU);

  // 5. Camera & Orbit Controller
  const orbit = createOrbitControls(canvas);
  const cameras = new BoardCameraController(camera, orbit);

  // 6. HUD Controller
  const hud = new BoardHudController(game, cameras, audio);

  // 7. Simulation Loop (60Hz fixed accumulator)
  let elapsedTime = 0;
  const loop = new SimulationLoop({
    onUpdate: (delta) => {
      elapsedTime += delta;

      // Update Game State (train travel interpolation)
      game.update(delta);

      // Update Train Visual Position
      placeTrain(game.travelU);

      // Update Floating Event Markers animation
      boardRailway.update(elapsedTime);

      // Update Camera Tracking
      const leadCar = train.children[0];
      cameras.update(delta, leadCar, game.currentStationIndex, game.isTraveling);

      // Ambient Traffic
      trafficController.update(delta);
    },
    onRender: () => {
      renderer.render(scene, camera);
    }
  });

  loop.start();

  // Resize handling
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.needsUpdate = true;
  });

  // User gesture audio unlock
  const unlockAudio = () => {
    audio.unlock();
    window.removeEventListener("pointerdown", unlockAudio);
    window.removeEventListener("keydown", unlockAudio);
  };
  window.addEventListener("pointerdown", unlockAudio, { once: true });
  window.addEventListener("keydown", unlockAudio, { once: true });

  return { scene, camera, renderer, game, loop, audio };
}

// Auto-run if executed in browser window
if (typeof window !== "undefined") {
  window.addEventListener("DOMContentLoaded", () => {
    initGame();
  });
}
