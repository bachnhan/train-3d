/**
 * Camera Controller for Tokyo Railway Board Game
 * Manages 4 perspective modes: Diorama Board Overview, Chase Cam, Cab View, and Platform Cam.
 */

import { STATIONS } from "./board-stations.js";

export const CAMERA_MODES = Object.freeze({
  DIORAMA: "diorama",
  CHASE: "chase",
  CAB: "cab",
  PLATFORM: "platform"
});

export class BoardCameraController {
  constructor(camera, orbitControls) {
    this.camera = camera;
    this.orbit = orbitControls;
    this.mode = CAMERA_MODES.DIORAMA;

    this.currentPosition = new THREE.Vector3(220, 360, 480);
    this.currentTarget = new THREE.Vector3(0, 10, 0);
    this.desiredPosition = new THREE.Vector3();
    this.desiredTarget = new THREE.Vector3();

    this.camera.position.copy(this.currentPosition);
    this.camera.lookAt(this.currentTarget);
  }

  setMode(mode) {
    if (Object.values(CAMERA_MODES).includes(mode)) {
      this.mode = mode;
      if (this.mode === CAMERA_MODES.CAB) {
        this.camera.near = 0.15;
      } else {
        this.camera.near = 2.0;
      }
      this.camera.updateProjectionMatrix();
    }
  }

  update(delta, trainLeadCar, stationIndex, isTraveling) {
    if (!trainLeadCar) return;

    const trainPos = trainLeadCar.position;
    const trainYaw = trainLeadCar.rotation.y;
    const fwdX = Math.sin(trainYaw);
    const fwdZ = Math.cos(trainYaw);

    const lerpSpeed = Math.min(1.0, delta * 4.5);

    if (this.mode === CAMERA_MODES.DIORAMA) {
      // Elevated tabletop isometric diorama view
      this.desiredTarget.set(trainPos.x * 0.4, 8, trainPos.z * 0.4);
      this.desiredPosition.set(
        this.desiredTarget.x + 280,
        340,
        this.desiredTarget.z + 380
      );
    } else if (this.mode === CAMERA_MODES.CHASE) {
      // Third-person trailing chase camera
      const backDist = 26;
      const height = 11;
      this.desiredPosition.set(
        trainPos.x - fwdX * backDist,
        trainPos.y + height,
        trainPos.z - fwdZ * backDist
      );
      this.desiredTarget.set(
        trainPos.x + fwdX * 18,
        trainPos.y + 2.5,
        trainPos.z + fwdZ * 18
      );
    } else if (this.mode === CAMERA_MODES.CAB) {
      // First-person cockpit windshield view
      this.desiredPosition.set(
        trainPos.x + fwdX * 5.8,
        trainPos.y + 2.15,
        trainPos.z + fwdZ * 5.8
      );
      this.desiredTarget.set(
        trainPos.x + fwdX * 45,
        trainPos.y + 2.0,
        trainPos.z + fwdZ * 45
      );
    } else if (this.mode === CAMERA_MODES.PLATFORM) {
      // Platform waiting vantage point at current station
      const station = STATIONS[stationIndex] || STATIONS[0];
      const [sx, sy, sz] = station.position;
      this.desiredPosition.set(sx + 8, sy + 3.2, sz - 14);
      this.desiredTarget.set(trainPos.x, trainPos.y + 1.6, trainPos.z);
    }

    // Smooth camera damping
    this.currentPosition.lerp(this.desiredPosition, lerpSpeed);
    this.currentTarget.lerp(this.desiredTarget, lerpSpeed);

    this.camera.position.copy(this.currentPosition);
    this.camera.lookAt(this.currentTarget);
  }
}
