/**
 * Three.js Custom WebGL Layer for MapLibre GL JS
 * Overrides the real JR Yamanote Line with 3D model railway tracks and an articulated 3D commuter train.
 */

import { YAMANOTE_STATIONS, TILE_TYPES } from "./yamanote-data.js";

const TOKYO_STATION_ORIGIN = [139.7671, 35.6812];
const TRACK_ALTITUDE = 16.0; // Elevated modern Tokyo viaduct height
const CAR_LENGTH = 20.0;
const CAR_WIDTH = 3.2;
const CAR_HEIGHT = 4.2;
const CAR_SPACING = 21.5;
const BOGIE_WHEELBASE = 12.0;

export function createThreeRailLayer(map, options = {}) {
  let modelTransform = null;
  let modelAsMercatorCoordinate = null;
  let railCurve = null;
  let trainGroup = null;
  let trackGroup = null;
  let stationMarkersGroup = null;
  let trainHaloMesh = null;

  // Convert GPS [lng, lat] to local metric vector relative to Tokyo Station
  function lngLatToLocal(lngLat, alt = TRACK_ALTITUDE) {
    if (!window.maplibregl || !modelAsMercatorCoordinate) return new THREE.Vector3();
    const coord = window.maplibregl.MercatorCoordinate.fromLngLat(lngLat, alt);
    const scale = modelAsMercatorCoordinate.meterInMercatorCoordinateUnits();
    return new THREE.Vector3(
      (coord.x - modelAsMercatorCoordinate.x) / scale,
      alt,
      (coord.y - modelAsMercatorCoordinate.y) / scale
    );
  }

  function localToLngLat(vec3) {
    if (!modelAsMercatorCoordinate) return [139.7671, 35.6812];
    const scale = modelAsMercatorCoordinate.meterInMercatorCoordinateUnits();
    const x = modelAsMercatorCoordinate.x + vec3.x * scale;
    const y = modelAsMercatorCoordinate.y + vec3.z * scale;
    const merc = new window.maplibregl.MercatorCoordinate(x, y, 0);
    const lngLat = merc.toLngLat();
    return [lngLat.lng, lngLat.lat];
  }

  const layer = {
    id: "three-yamanote-rail-layer",
    type: "custom",
    renderingMode: "3d",

    onAdd(mapInstance, gl) {
      this.map = mapInstance;
      this.camera = new THREE.Camera();
      this.scene = new THREE.Scene();

      // Lighting matching real Tokyo daylight with high contrast
      const hemi = new THREE.HemisphereLight(0xffffff, 0x1e293b, 1.8);
      this.scene.add(hemi);

      const sun = new THREE.DirectionalLight(0xfffbeb, 2.5);
      sun.position.set(200, 500, -300);
      this.scene.add(sun);

      this.renderer = new THREE.WebGLRenderer({
        canvas: mapInstance.getCanvas(),
        context: gl,
        antialias: true
      });
      this.renderer.autoClear = false;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.05;

      // Coordinate transform setup
      modelAsMercatorCoordinate = window.maplibregl.MercatorCoordinate.fromLngLat(
        TOKYO_STATION_ORIGIN,
        0
      );

      modelTransform = {
        translateX: modelAsMercatorCoordinate.x,
        translateY: modelAsMercatorCoordinate.y,
        translateZ: modelAsMercatorCoordinate.z,
        rotateX: Math.PI / 2,
        rotateY: 0,
        rotateZ: 0,
        scale: modelAsMercatorCoordinate.meterInMercatorCoordinateUnits()
      };

      // 1. Build Catmull-Rom closed spline through 30 stations at elevated altitude
      const metricPoints = YAMANOTE_STATIONS.map((st) => lngLatToLocal(st.lngLat, TRACK_ALTITUDE));
      railCurve = new THREE.CatmullRomCurve3(metricPoints, true, "catmullrom", 0.15);
      railCurve.arcLengthDivisions = 3000;
      railCurve.updateArcLengths();
      this.curve = railCurve;
      this.routeLength = railCurve.getLength();

      // 2. Build 3D Model Railway Track (Elevated Viaduct, Support Pylons, Guideway Ribbons, Steel Rails)
      trackGroup = new THREE.Group();
      trackGroup.name = "Yamanote 3D Elevated Model Track";

      // A. Solid Elevated Concrete Viaduct Deck (11m wide, 1.8m thick)
      const viaductShape = new THREE.Shape();
      viaductShape.moveTo(-5.5, -1.8);
      viaductShape.lineTo(-5.5, 0.0);
      viaductShape.lineTo(5.5, 0.0);
      viaductShape.lineTo(5.5, -1.8);
      viaductShape.closePath();

      const viaductGeo = new THREE.ExtrudeGeometry(viaductShape, {
        extrudePath: railCurve,
        steps: 800,
        bevelEnabled: false
      });
      const viaductMat = new THREE.MeshStandardMaterial({
        color: 0x334155, // Sleek architectural slate
        roughness: 0.85,
        metalness: 0.15
      });
      const viaductMesh = new THREE.Mesh(viaductGeo, viaductMat);
      trackGroup.add(viaductMesh);

      // B. Glowing Emerald Green LED Guideway Ribbons on Viaduct Shoulders
      const guidewayMat = new THREE.MeshBasicMaterial({
        color: 0x10b981 // Signature Yamanote Emerald
      });
      [-5.2, 5.2].forEach((latOffset) => {
        const edgePts = Array.from({ length: 801 }, (_, i) => {
          const u = i / 800;
          const pt = railCurve.getPointAt(u);
          const tg = railCurve.getTangentAt(u);
          return new THREE.Vector3(
            pt.x + tg.z * latOffset,
            pt.y + 0.25,
            pt.z - tg.x * latOffset
          );
        });
        const edgeCurve = new THREE.CatmullRomCurve3(edgePts, true);
        const edgeGeo = new THREE.TubeGeometry(edgeCurve, 600, 0.25, 4, true);
        const edgeMesh = new THREE.Mesh(edgeGeo, guidewayMat);
        trackGroup.add(edgeMesh);
      });

      // C. Heavy Continuous Twin Steel Rails (2.4m board-game gauge)
      const railMat = new THREE.MeshStandardMaterial({
        color: 0xf1f5f9,
        metalness: 0.95,
        roughness: 0.15
      });
      [-1.2, 1.2].forEach((latOffset) => {
        const railPts = Array.from({ length: 801 }, (_, i) => {
          const u = i / 800;
          const pt = railCurve.getPointAt(u);
          const tg = railCurve.getTangentAt(u);
          return new THREE.Vector3(
            pt.x + tg.z * latOffset,
            pt.y + 0.55,
            pt.z - tg.x * latOffset
          );
        });
        const railSubCurve = new THREE.CatmullRomCurve3(railPts, true);
        const railGeo = new THREE.TubeGeometry(railSubCurve, 600, 0.22, 5, true);
        const railMesh = new THREE.Mesh(railGeo, railMat);
        trackGroup.add(railMesh);
      });

      // D. Concrete Railway Sleepers
      const sleeperCount = Math.floor(this.routeLength / 3.2);
      const sleeperGeo = new THREE.BoxGeometry(4.2, 0.35, 0.55);
      const sleeperMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 });
      const sleeperInst = new THREE.InstancedMesh(sleeperGeo, sleeperMat, sleeperCount);

      const mat4S = new THREE.Matrix4();
      const quatS = new THREE.Quaternion();
      const eulS = new THREE.Euler();
      const scS = new THREE.Vector3(1, 1, 1);

      for (let i = 0; i < sleeperCount; i += 1) {
        const u = i / sleeperCount;
        const pt = railCurve.getPointAt(u);
        const tg = railCurve.getTangentAt(u);
        const yaw = Math.atan2(tg.x, tg.z);
        eulS.set(0, yaw, 0);
        quatS.setFromEuler(eulS);
        mat4S.compose(new THREE.Vector3(pt.x, pt.y + 0.25, pt.z), quatS, scS);
        sleeperInst.setMatrixAt(i, mat4S);
      }
      sleeperInst.instanceMatrix.needsUpdate = true;
      trackGroup.add(sleeperInst);

      // E. Viaduct Structural Support Pylons down to ground level
      const pylonCount = Math.floor(this.routeLength / 75);
      const pylonGeo = new THREE.BoxGeometry(3.6, TRACK_ALTITUDE, 3.6);
      const pylonMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.95 });
      const pylonInst = new THREE.InstancedMesh(pylonGeo, pylonMat, pylonCount);

      const mat4P = new THREE.Matrix4();
      const quatP = new THREE.Quaternion();
      const eulP = new THREE.Euler();
      const scP = new THREE.Vector3(1, 1, 1);

      for (let i = 0; i < pylonCount; i += 1) {
        const u = i / pylonCount;
        const pt = railCurve.getPointAt(u);
        const tg = railCurve.getTangentAt(u);
        const yaw = Math.atan2(tg.x, tg.z);
        eulP.set(0, yaw, 0);
        quatP.setFromEuler(eulP);
        // Center pylon at half altitude
        mat4P.compose(new THREE.Vector3(pt.x, TRACK_ALTITUDE / 2, pt.z), quatP, scP);
        pylonInst.setMatrixAt(i, mat4P);
      }
      pylonInst.instanceMatrix.needsUpdate = true;
      trackGroup.add(pylonInst);

      this.scene.add(trackGroup);

      // 3. Build 3D Floating Station Store & Event Markers
      stationMarkersGroup = new THREE.Group();
      this.markerObjects = [];

      const TYPE_COLORS = {
        [TILE_TYPES.STATION]: 0x10b981,
        [TILE_TYPES.BUFF]: 0x38bdf8,
        [TILE_TYPES.DEBUFF]: 0xef4444,
        [TILE_TYPES.EVENT]: 0xf59e0b
      };
      const sharedGemGeo = new THREE.OctahedronGeometry(9.0, 0);
      const sharedBeamGeo = new THREE.CylinderGeometry(0.7, 0.7, 12.0, 8);
      const gemMaterials = {};
      const beamMaterials = {};
      Object.entries(TYPE_COLORS).forEach(([type, col]) => {
        gemMaterials[type] = new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.65,
          metalness: 0.3,
          roughness: 0.2
        });
        beamMaterials[type] = new THREE.MeshBasicMaterial({
          color: col,
          transparent: true,
          opacity: 0.55
        });
      });

      YAMANOTE_STATIONS.forEach((station) => {
        const loc = lngLatToLocal(station.lngLat, TRACK_ALTITUDE + 10.0);
        const mGroup = new THREE.Group();
        mGroup.position.copy(loc);

        const gemMat = gemMaterials[station.type] || gemMaterials[TILE_TYPES.STATION];
        const beamMat = beamMaterials[station.type] || beamMaterials[TILE_TYPES.STATION];

        const gem = new THREE.Mesh(sharedGemGeo, gemMat);
        mGroup.add(gem);

        const beam = new THREE.Mesh(sharedBeamGeo, beamMat);
        beam.position.y = -6.0;
        mGroup.add(beam);

        stationMarkersGroup.add(mGroup);
        this.markerObjects.push({ group: mGroup, baseY: loc.y, phase: station.index * 0.4 });
      });

      this.scene.add(stationMarkersGroup);

      // 4. Build 3D Articulated Commuter Train Rigs
      const scene = this.scene;
      function buildTrainRig(playerCfg) {
        const rigGroup = new THREE.Group();
        rigGroup.name = `Heroic 3D Train - ${playerCfg.name || "Player"}`;
        const liveryColor = playerCfg.liveryColor || 0x00965e;
        const cars = [];

        for (let c = 0; c < 3; c += 1) {
          const car = new THREE.Group();

          // A. Car Stainless Steel Aerodynamic Body
          const bodyGeo = new THREE.BoxGeometry(CAR_WIDTH, CAR_HEIGHT, CAR_LENGTH);
          const bodyMat = new THREE.MeshStandardMaterial({
            color: 0xe2e8f0,
            metalness: 0.8,
            roughness: 0.25
          });
          const body = new THREE.Mesh(bodyGeo, bodyMat);
          body.position.y = CAR_HEIGHT / 2 + 0.6;
          car.add(body);

          // B. Signature Bold Livery Band
          const stripeGeo = new THREE.BoxGeometry(CAR_WIDTH + 0.08, 1.1, CAR_LENGTH + 0.08);
          const stripeMat = new THREE.MeshStandardMaterial({ color: liveryColor, roughness: 0.3 });
          const stripe = new THREE.Mesh(stripeGeo, stripeMat);
          stripe.position.y = CAR_HEIGHT / 2 + 0.2;
          car.add(stripe);

          // C. Illuminated Warm Interior Windows
          const winGeo = new THREE.BoxGeometry(CAR_WIDTH + 0.12, 1.3, CAR_LENGTH - 3.0);
          const winMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
          const win = new THREE.Mesh(winGeo, winMat);
          win.position.y = CAR_HEIGHT / 2 + 1.1;
          car.add(win);

          // D. Roof AC Modules
          const acGeo = new THREE.BoxGeometry(CAR_WIDTH - 1.2, 0.55, 5.5);
          const acMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4 });
          [-4.0, 4.0].forEach((acZ) => {
            const ac = new THREE.Mesh(acGeo, acMat);
            ac.position.set(0, CAR_HEIGHT + 0.85, acZ);
            car.add(ac);
          });

          // E. Lead Car (c = 0): High-Intensity Dual LED Headlights + Conical Projection Beam
          if (c === 0) {
            const headGeo = new THREE.BoxGeometry(0.7, 0.4, 0.4);
            const headMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
            [-1.1, 1.1].forEach((hx) => {
              const hl = new THREE.Mesh(headGeo, headMat);
              hl.position.set(hx, CAR_HEIGHT / 2 + 0.2, CAR_LENGTH / 2 + 0.2);
              car.add(hl);
            });

            // Forward Projecting Light Cone Beam
            const coneGeo = new THREE.ConeGeometry(4.0, 24.0, 16, 1, true);
            const coneMat = new THREE.MeshBasicMaterial({
              color: 0xffffff,
              transparent: true,
              opacity: 0.20,
              side: THREE.DoubleSide
            });
            const cone = new THREE.Mesh(coneGeo, coneMat);
            cone.rotation.x = Math.PI / 2;
            cone.position.set(0, CAR_HEIGHT / 2, CAR_LENGTH / 2 + 12.0);
            car.add(cone);
          }

          // F. Rear Car (c = 2): Ruby Red Taillights
          if (c === 2) {
            const tailGeo = new THREE.BoxGeometry(0.7, 0.4, 0.4);
            const tailMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
            [-1.1, 1.1].forEach((tx) => {
              const tl = new THREE.Mesh(tailGeo, tailMat);
              tl.position.set(tx, CAR_HEIGHT / 2 + 0.2, -CAR_LENGTH / 2 - 0.2);
              car.add(tl);
            });
          }

          // G. Middle Car (c = 1): Pantograph
          if (c === 1) {
            const pantoGeo = new THREE.BoxGeometry(1.8, 1.0, 2.6);
            const pantoMat = new THREE.MeshStandardMaterial({ color: 0xda0442, metalness: 0.7 });
            const panto = new THREE.Mesh(pantoGeo, pantoMat);
            panto.position.set(0, CAR_HEIGHT + 1.1, 0);
            car.add(panto);
          }

          rigGroup.add(car);
          cars.push(car);
        }

        // Spotlight Disc (Pulse Halo)
        const haloGeo = new THREE.RingGeometry(1.8, 12.0, 32);
        const haloMat = new THREE.MeshBasicMaterial({
          color: liveryColor,
          transparent: true,
          opacity: 0.45,
          side: THREE.DoubleSide
        });
        const halo = new THREE.Mesh(haloGeo, haloMat);
        halo.rotation.x = -Math.PI / 2;
        scene.add(halo);
        scene.add(rigGroup);

        return {
          id: playerCfg.id,
          name: playerCfg.name,
          group: rigGroup,
          cars,
          halo,
          trackOffset: typeof playerCfg.trackOffset === "number" ? playerCfg.trackOffset : 0,
          visible: true
        };
      }

      const playerConfigs = options.players || [
        { id: 0, name: "Player 1", liveryColor: 0x00965e, trackOffset: -1.8 },
        { id: 1, name: "Player 2", liveryColor: 0xf15a24, trackOffset: 1.8 }
      ];

      this.trainRigs = playerConfigs.map((cfg) => buildTrainRig(cfg));

      // Backward-compatible references to Player 1
      trainGroup = this.trainRigs[0].group;
      trainHaloMesh = this.trainRigs[0].halo;
      this.cars = this.trainRigs[0].cars;
      this.trainGroup = trainGroup;
      this.trainHaloMesh = trainHaloMesh;

      this.updateTrainPosition(0, 0);
      if (this.trainRigs[1]) {
        this.updateTrainPosition(1, 0);
      }
    },

    setPlayerVisible(playerIdx, visible) {
      if (!this.trainRigs || !this.trainRigs[playerIdx]) return;
      const rig = this.trainRigs[playerIdx];
      rig.visible = visible;
      rig.group.visible = visible;
      if (rig.halo) rig.halo.visible = visible;
    },

    updateTrainPosition(playerIdxOrU, maybeU) {
      if (!railCurve || !this.trainRigs) return;
      let playerIdx = 0;
      let progressU = 0;
      if (typeof maybeU === "number") {
        playerIdx = playerIdxOrU;
        progressU = maybeU;
      } else {
        playerIdx = 0;
        progressU = playerIdxOrU;
      }

      const rig = this.trainRigs[playerIdx];
      if (!rig || !rig.visible) return;

      const totalLen = this.routeLength;
      const carOffsetU = CAR_SPACING / totalLen;
      const bogieOffsetU = BOGIE_WHEELBASE / totalLen / 2;
      const lateralOffset = rig.trackOffset;

      rig.cars.forEach((car, index) => {
        const centerU = (progressU - index * carOffsetU + 1.0) % 1.0;
        const frontU = (centerU + bogieOffsetU + 1.0) % 1.0;
        const rearU = (centerU - bogieOffsetU + 1.0) % 1.0;

        const front = railCurve.getPointAt(frontU);
        const frontTg = railCurve.getTangentAt(frontU);
        const rear = railCurve.getPointAt(rearU);
        const rearTg = railCurve.getTangentAt(rearU);

        const frontPos = new THREE.Vector3(
          front.x + frontTg.z * lateralOffset,
          front.y,
          front.z - frontTg.x * lateralOffset
        );
        const rearPos = new THREE.Vector3(
          rear.x + rearTg.z * lateralOffset,
          rear.y,
          rear.z - rearTg.x * lateralOffset
        );

        car.position.set(
          (frontPos.x + rearPos.x) / 2,
          (frontPos.y + rearPos.y) / 2 + 0.35,
          (frontPos.z + rearPos.z) / 2
        );

        const dx = frontPos.x - rearPos.x;
        const dz = frontPos.z - rearPos.z;
        if (dx * dx + dz * dz > 1e-6) {
          car.rotation.y = Math.atan2(dx, dz);
        }
      });

      // Update locator halo position
      if (rig.halo && rig.cars[0]) {
        rig.halo.position.set(
          rig.cars[0].position.x,
          rig.cars[0].position.y - 1.5,
          rig.cars[0].position.z
        );
      }
    },

    getTrainLngLat(progressU, playerIdx = 0) {
      if (!railCurve) return TOKYO_STATION_ORIGIN;
      const rig = this.trainRigs ? this.trainRigs[playerIdx] : null;
      const offset = rig ? rig.trackOffset : 0;
      const u = (progressU % 1.0 + 1.0) % 1.0;
      const pt = railCurve.getPointAt(u);
      if (Math.abs(offset) > 1e-4) {
        const tg = railCurve.getTangentAt(u);
        const shifted = new THREE.Vector3(
          pt.x + tg.z * offset,
          pt.y,
          pt.z - tg.x * offset
        );
        return localToLngLat(shifted);
      }
      return localToLngLat(pt);
    },

    getTrainHeading(progressU) {
      if (!railCurve) return 0;
      const tg = railCurve.getTangentAt((progressU % 1.0 + 1.0) % 1.0);
      const angleRad = Math.atan2(tg.x, -tg.z);
      return (angleRad * 180) / Math.PI;
    },

    onRemove(map, gl) {
      if (this.scene) {
        this.scene.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) {
              obj.material.forEach((m) => m.dispose());
            } else {
              obj.material.dispose();
            }
          }
        });
      }
      if (this.renderer) {
        this.renderer.dispose();
        this.renderer = null;
      }
    },

    render(gl, matrix) {
      if (!modelTransform || !this.renderer) return;

      const rotationX = new THREE.Matrix4().makeRotationAxis(
        new THREE.Vector3(1, 0, 0),
        modelTransform.rotateX
      );
      const rotationY = new THREE.Matrix4().makeRotationAxis(
        new THREE.Vector3(0, 1, 0),
        modelTransform.rotateY
      );
      const rotationZ = new THREE.Matrix4().makeRotationAxis(
        new THREE.Vector3(0, 0, 1),
        modelTransform.rotateZ
      );

      const m = new THREE.Matrix4().fromArray(matrix);
      const l = new THREE.Matrix4()
        .makeTranslation(
          modelTransform.translateX,
          modelTransform.translateY,
          modelTransform.translateZ
        )
        .scale(
          new THREE.Vector3(
            modelTransform.scale,
            -modelTransform.scale,
            modelTransform.scale
          )
        )
        .multiply(rotationX)
        .multiply(rotationY)
        .multiply(rotationZ);

      this.camera.projectionMatrix = m.multiply(l);

      // Animate floating station markers
      const t = performance.now() * 0.0025;
      if (this.markerObjects) {
        this.markerObjects.forEach((mObj) => {
          mObj.group.position.y = mObj.baseY + Math.sin(t + mObj.phase) * 1.5;
          mObj.group.rotation.y = t * 0.8 + mObj.phase;
        });
      }

      // Animate pulse halos
      if (this.trainRigs) {
        this.trainRigs.forEach((rig) => {
          if (rig.halo && rig.visible) {
            rig.halo.material.opacity = 0.40 + 0.30 * Math.sin(t * 2.5);
          }
        });
      } else if (this.trainHaloMesh) {
        this.trainHaloMesh.material.opacity = 0.40 + 0.30 * Math.sin(t * 2.5);
      }

      this.renderer.resetState();
      this.renderer.render(this.scene, this.camera);
      this.map.triggerRepaint();
    }
  };

  return layer;
}
