// Master Three.js WebGL2 Architectural Darkroom PBR Scene Controller.
// Drives BOTH:
//   1. Deterministic HyperFrames Film Rendering (`renderAt(t)`)
//   2. Interactive 12-Stage 3D Explorer (`bank-3d.html`) + 1080p Step-Tour Capture (`elevators-tour.mp4`)
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { CARS, BANK, MR, SHELL, LEVEL_Y, INSPECT_INFO } from "./truth.js";
import { createMaterials } from "./materials.js";
import {
  buildStructure,
  buildMachine,
  buildGovernor,
  buildController,
  buildGroupRing,
  buildCarAssembly,
  buildEntrances,
  buildPits,
  buildSafetyChainOverlay,
} from "./builders.js";
import { evalFilmState } from "./kinematics.js";

export function createElevatorBankScene(canvas, opts = {}) {
  const width = opts.width || canvas.clientWidth || 1920;
  const height = opts.height || canvas.clientHeight || 1080;
  const shellUrl = opts.shellUrl || SHELL.url;
  const dracoPath = opts.dracoPath || "assets/3d/draco/";
  const interactive = Boolean(opts.interactive);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.maxDpr || 1.5));
  renderer.setSize(width, height, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0d12);
  scene.fog = new THREE.FogExp2(0x0b0d12, 0.0014);

  // Studio PBR Environment Reflections (subtle soft strips, zero blown-out white streaks!)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.62;
  pmrem.dispose();

  // 3-Point Architectural Darkroom Lighting Rig
  const hemi = new THREE.HemisphereLight(0xc8d8f0, 0x1a1e28, 0.65);
  scene.add(hemi);

  // Warm 3200K key light from upper-east-south casting clean architectural shadows
  const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.1);
  keyLight.position.set(110, 290, 95);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 20;
  keyLight.shadow.camera.far = 520;
  keyLight.shadow.camera.left = -160;
  keyLight.shadow.camera.right = 160;
  keyLight.shadow.camera.top = 260;
  keyLight.shadow.camera.bottom = -120;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  // Cool 6500K rim light from rear-west to separate dark cast iron & steel silhouettes
  const rimLight = new THREE.DirectionalLight(0x88b4f0, 1.05);
  rimLight.position.set(-120, 180, -90);
  scene.add(rimLight);

  // Machine-room dedicated overhead architectural key + cabinet inspection fill light
  const mrLight = new THREE.PointLight(0xffeed6, 160, 60, 1.4);
  mrLight.position.set(-4, MR.y + 13, 4);
  scene.add(mrLight);

  const cabInspectLight = new THREE.PointLight(0xfff4e2, 95, 28, 1.4);
  cabInspectLight.position.set(3.2, MR.y + 4.4, MR.controllers[0].z);
  scene.add(cabInspectLight);

  // Shaft warm accent light tracking Car 3 + mid-tower core glow so bank reads inside glass shell
  const shaftLight = new THREE.PointLight(0xf6d8a6, 130, 85, 1.35);
  shaftLight.position.set(8, LEVEL_Y["10"], 0);
  scene.add(shaftLight);

  const coreLightTop = new THREE.PointLight(0xf0c878, 160, 130, 1.3);
  coreLightTop.position.set(6, LEVEL_Y["16"], 0);
  scene.add(coreLightTop);

  // Pit warm work light
  const pitLight = new THREE.PointLight(0xffdfad, 120, 50, 1.4);
  pitLight.position.set(8, -10, 4);
  scene.add(pitLight);

  // Balanced 3-point architectural macro fill for Car 3's AT400 & Floor 13 Hall Door Backside (zero blown-out hotspots!)
  const doorKeyLight = new THREE.PointLight(0xfff1dc, 12, 30, 1.5);
  doorKeyLight.position.set(-2.2, LEVEL_Y["13"] + 10.6, CARS[2].zc + 3.0);
  scene.add(doorKeyLight);

  const doorRimFill = new THREE.PointLight(0xbcd8ff, 5.5, 28, 1.5);
  doorRimFill.position.set(-4.2, LEVEL_Y["13"] + 5.4, CARS[2].zc - 3.6);
  scene.add(doorRimFill);

  const at400TopLight = new THREE.PointLight(0xfff4e0, 12, 24, 1.5);
  at400TopLight.position.set(6.4, LEVEL_Y["13"] + 11.4, CARS[2].zc + 1.8);
  scene.add(at400TopLight);

  const camera = new THREE.PerspectiveCamera(36, width / height, 0.4, 900);
  camera.position.set(148, 128, 122);
  camera.lookAt(-6, 114, 0);

  let controls = null;
  if (interactive) {
    controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxDistance = 420;
    controls.minDistance = 4;
    controls.target.set(-6, 114, 0);
  }

  // ── Build All High-Detail Exchange Building Assemblies ──
  const M = createMaterials();
  const world = new THREE.Group();
  scene.add(world);

  // 1. Structure (Floor Slabs, 4 I-Columns, 5" Divider Beams, 12 T-Rails)
  const structure = buildStructure(M);
  world.add(structure.floors, structure.columns, structure.rails);

  // 2. Machine Room Floor Slab (Level 21) + Disconnect Switches
  const mrGroup = new THREE.Group();
  const mrSlab = new THREE.Mesh(
    new THREE.BoxGeometry(MR.x1 - MR.x0, 0.85, MR.z1 - MR.z0),
    M.mrFloor,
  );
  mrSlab.position.set((MR.x0 + MR.x1) / 2, MR.y - 0.425, (MR.z0 + MR.z1) / 2);
  mrSlab.receiveShadow = true;
  mrSlab.userData.inspectKey = "machine2";
  mrGroup.add(mrSlab);
  // Perimeter brass edge rails around machine room floor (leaving concrete slab exposed!)
  const mrW = MR.x1 - MR.x0, mrD = MR.z1 - MR.z0;
  const mrCx = (MR.x0 + MR.x1) / 2, mrCz = (MR.z0 + MR.z1) / 2;
  const mkTrim = (w, d, x, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), M.bronzeTrim);
    m.position.set(x, MR.y + 0.02, z);
    return m;
  };
  mrGroup.add(
    mkTrim(mrW + 0.16, 0.16, mrCx, MR.z0),
    mkTrim(mrW + 0.16, 0.16, mrCx, MR.z1),
    mkTrim(0.16, mrD + 0.16, MR.x0, mrCz),
    mkTrim(0.16, mrD + 0.16, MR.x1, mrCz),
  );

  // Mainline 208V 3Ph Disconnect switches along east wall
  const discGroup = new THREE.Group();
  for (const d of MR.disconnects) {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.7, 1.05), M.gunmetal);
    box.position.set(d.x, MR.y + 4.8, d.z);
    const lever = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.65, 0.12), M.ledRed);
    lever.position.set(d.x - 0.26, MR.y + 4.9, d.z + 0.35);
    discGroup.add(box, lever);
  }
  mrGroup.add(discGroup);
  world.add(mrGroup);

  // 3. Machines, Governors, Controllers, Group Ring, Cars, Entrances, Pits, Safety Chain
  const machines = CARS.map((C) => {
    const m = buildMachine(C, M);
    world.add(m.group);
    return m;
  });
  const governors = CARS.map((C) => {
    const gv = buildGovernor(C, M);
    world.add(gv.group);
    return gv;
  });
  const controllers = MR.controllers.map((ctrl) => {
    const c = buildController(ctrl, M);
    world.add(c.group);
    return c;
  });
  const groupRing = buildGroupRing(M);
  world.add(groupRing.group);

  const carAssemblies = CARS.map((C) => {
    const ca = buildCarAssembly(C, M);
    world.add(ca.group);
    return ca;
  });

  const entrances = buildEntrances(M);
  world.add(entrances.group);

  const pits = buildPits(M);
  world.add(pits.group);

  const safetyChain = buildSafetyChainOverlay(M);
  world.add(safetyChain.group);

  // Subtle darkroom floor reflection grid beneath Level B
  const studioGrid = new THREE.GridHelper(320, 32, 0x262f3e, 0x141923);
  studioGrid.position.set(SHELL.tx, -21, SHELL.tz);
  world.add(studioGrid);

  // 4. Load Real Exchange Building Exterior Shell (exchange-shell.glb)
  const shellGroup = new THREE.Group();
  world.add(shellGroup);

  const ready = new Promise((resolve) => {
    const loader = new GLTFLoader();
    const draco = new DRACOLoader();
    draco.setDecoderPath(dracoPath);
    loader.setDRACOLoader(draco);
    loader.load(
      shellUrl,
      (gltf) => {
        const s = gltf.scene;
        s.scale.setScalar(SHELL.scale);
        s.position.set(SHELL.tx, SHELL.ty, SHELL.tz);
        s.traverse((n) => {
          if (!n.isMesh) return;
          n.material = M.shellGlass;
          n.castShadow = false;
          n.receiveShadow = false;
          n.renderOrder = -2;
          n.userData.inspectKey = "shell";
          const edges = new THREE.LineSegments(new THREE.EdgesGeometry(n.geometry, 42), M.shellEdges);
          edges.renderOrder = -1;
          n.add(edges);
        });
        shellGroup.add(s);
        draco.dispose();
        resolve();
      },
      undefined,
      (err) => {
        console.warn("exchange-shell.glb load fallback:", err);
        resolve();
      },
    );
  });

  // ── Apply Film State (pure function of t) ──
  let lastState = null;
  function renderAt(t) {
    const st = evalFilmState(t);
    lastState = st;

    // Camera
    camera.fov = st.cam.fov;
    camera.updateProjectionMatrix();
    camera.position.set(st.cam.pos[0], st.cam.pos[1], st.cam.pos[2]);
    camera.lookAt(st.cam.target[0], st.cam.target[1], st.cam.target[2]);

    // Frosted glass exterior opacity & East lobby slab cutaway adapt cleanly as camera dives inside
    M.shellGlass.opacity = st.cam.shellOp;
    M.shellEdges.opacity = st.cam.shellEdge;
    shellGroup.visible = st.cam.shellOp > 0.004;
    structure.setEastSlabOpacity(st.cam.eastOp ?? 1);

    // Reset hero hall doors before applying active openings
    entrances.resetAllDoors();

    // Update all 3 cars, sheaves, brakes, governors, doors, cabinets, mod overlays
    for (let i = 0; i < 3; i++) {
      const cs = st.cars[i];
      carAssemblies[i].setPosition(cs.y);
      carAssemblies[i].setDoors(
        cs.frontDoor,
        cs.rearDoor,
        cs.frontSqueeze ?? null,
        cs.rearSqueeze ?? null,
        cs.frontUnlock ?? null,
        cs.rearUnlock ?? null,
      );
      carAssemblies[i].setCabCutaway(i === 2 && Boolean(st.car3CabCutaway));
      carAssemblies[i].cedesTape.visible = st.showCedesTape;

      machines[i].setBrakeLift(cs.brakeLift);
      machines[i].setSheaveAngle(cs.sheaveAngle);
      machines[i].ropeGripper.visible = st.showGripper;

      governors[i].setAngle(cs.govAngle);
      pits.setAngle(i, cs.govAngle);

      controllers[i].setDoorOpen(st.cabDoors[i]);
      controllers[i].setRdbGlow(cs.rdbGlow);
      controllers[i].setModState(st.modCar[i]);

      if (cs.frontDoor > 0.002 || (cs.frontUnlock && cs.frontUnlock > 0.002)) {
        entrances.setDoorOpen(cs.car, cs.floor, "front", cs.frontDoor, cs.frontUnlock ?? null);
      }
      if (cs.rearDoor > 0.002 || (cs.rearUnlock && cs.rearUnlock > 0.002)) {
        entrances.setDoorOpen(cs.car, cs.floor, "rear", cs.rearDoor, cs.rearUnlock ?? null);
      }
    }

    // Track shaft light smoothly near Car 3
    shaftLight.position.set(6, st.cars[2].y + 5, CARS[2].zc);

    // 1P-8P 3-car ring pulses & 110 VAC MVS safety chain
    groupRing.update(st.ringPhase, st.ringVisible);
    safetyChain.update((t * 0.28) % 1, st.safetyIntensity);

    renderer.render(scene, camera);
    return st;
  }

  // ── Interactive / Step-Tour Visibility & Stage Controls (for bank-3d.html & elevators-tour.mp4) ──
  function setStageVisibility(stageIdx, optsStage = {}) {
    const showAll = stageIdx === 0 || stageIdx >= 11;
    const s = stageIdx;
    shellGroup.visible = showAll || s === 1 || s === 5 || s === 11;
    M.shellGlass.opacity = showAll ? 0.16 : 0.06;
    M.shellEdges.opacity = showAll ? 0.24 : 0.1;

    structure.floors.visible = showAll || s >= 1;
    structure.setEastSlabOpacity((s === 6 || s === 7 || s === 9 || s === 10) ? 0.0 : 0.92);
    structure.columns.visible = showAll || s >= 1;
    structure.rails.visible = showAll || s >= 2;
    mrGroup.visible = showAll || s >= 3;
    machines.forEach((m) => (m.group.visible = showAll || s >= 3));
    controllers.forEach((c) => (c.group.visible = showAll || s >= 4));
    discGroup.visible = showAll || s >= 4;
    governors.forEach((g) => (g.group.visible = showAll || s >= 4));
    carAssemblies.forEach((ca, idx) => {
      ca.ropesGroup.visible = showAll || s >= 5;
      ca.cwtGroup.visible = showAll || s >= 5;
      ca.carGroup.visible = showAll || s >= 6;
      ca.setCabCutaway(idx === 2 && Boolean(optsStage.car3Cutaway));
    });
    entrances.frontGroup.visible = showAll || s >= 7;
    entrances.rearGroup.visible = showAll || s >= 8;
    pits.group.visible = showAll || s >= 9;

    const modMix = optsStage.modMix || 0;
    controllers.forEach((c, i) => {
      c.setModState(modMix);
      c.setDoorOpen(optsStage.cabOpen != null ? optsStage.cabOpen : (s === 4 && i === 0 ? 1 : 0));
    });
    machines.forEach((m) => (m.ropeGripper.visible = modMix > 0.35));
    carAssemblies.forEach((ca) => (ca.cedesTape.visible = modMix > 0.35));
    groupRing.update(optsStage.phase || 0, s === 4 || Boolean(optsStage.showRing));
    safetyChain.update(optsStage.phase || 0, optsStage.safetyIntensity || 0);
  }

  function applyStageMotion(carPositions, doorMap = {}, extras = {}) {
    entrances.resetAllDoors();
    for (let i = 0; i < 3; i++) {
      const y = carPositions[i] ?? CARS[i].parkY;
      const C = CARS[i];
      carAssemblies[i].setPosition(y);
      const ang = (y - C.lowY) / C.machine.sheaveR;
      const gAng = (y - C.lowY) / C.governor.R;
      machines[i].setSheaveAngle(ang);
      machines[i].setBrakeLift(extras.brakeLift?.[i] ?? 0);
      governors[i].setAngle(gAng);
      pits.setAngle(i, gAng);
      const fd = doorMap[`${i + 1}-front`] || 0;
      const rd = doorMap[`${i + 1}-rear`] || 0;
      const fSq = extras.frontSqueeze?.[i] ?? null;
      const fUnl = extras.frontUnlock?.[i] ?? null;
      const rSq = extras.rearSqueeze?.[i] ?? null;
      const rUnl = extras.rearUnlock?.[i] ?? null;
      carAssemblies[i].setDoors(fd, rd, fSq, rSq, fUnl, rUnl);
      if (fd > 0.002 || (fUnl && fUnl > 0.002)) {
        entrances.setDoorOpen(i + 1, extras.doorFloor?.[i] || "13", "front", fd, fUnl);
      }
      if (rd > 0.002 || (rUnl && rUnl > 0.002)) {
        entrances.setDoorOpen(i + 1, extras.rearFloor || "2", "rear", rd, rUnl);
      }
      controllers[i].setRdbGlow(extras.rdbGlow?.[i] ?? 0);
    }
    shaftLight.position.set(6, (carPositions[2] ?? CARS[2].parkY) + 5, CARS[2].zc);
  }

  function pickAtClient(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(world.children, true).filter((h) => {
      let o = h.object;
      while (o) {
        if (!o.visible) return false;
        o = o.parent;
      }
      return Boolean(h.object.userData.inspectKey) && h.object.userData.inspectKey !== "shell";
    });
    if (!hits.length) return null;
    const key = hits[0].object.userData.inspectKey;
    return { key, point: hits[0].point, info: INSPECT_INFO[key] || null };
  }

  function resize(w, h) {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function renderNow() {
    if (controls) controls.update();
    renderer.render(scene, camera);
  }

  return {
    renderer,
    scene,
    camera,
    controls,
    ready,
    renderAt,
    renderNow,
    resize,
    setStageVisibility,
    applyStageMotion,
    pickAtClient,
    getLastState: () => lastState,
    CARS,
    LEVEL_Y,
    MR,
    INSPECT_INFO,
  };
}
