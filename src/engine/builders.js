// High-detail Architectural Darkroom PBR 3D mechanical builders for the Exchange Building
// Elevators 1, 2 & 3. Every major assembly is composed from authentic mechanical sub-parts
// with animated handles (sheave rotation, brake shoe lift, RDB ember glow, cabinet doors,
// 3-car 1P-8P ring pulses, car travel, counterweight mirror, catenary traveling cables,
// 2-speed telescoping doors + interlock clutch, MVS safety chain, and Target 2027 Mod overlay).
import * as THREE from "three";
import { CARS, BANK, MR, LEVELS, LEVEL_Y, EQUIPMENT } from "./truth.js";

function tagInspect(obj, key) {
  obj.traverse((n) => {
    if (n.isMesh) {
      n.userData.inspectKey = key;
      n.castShadow = n.userData.noShadow ? false : true;
      n.receiveShadow = true;
    }
  });
  return obj;
}

function makeBox(w, h, d, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}

// Always accepts explicit (x, y, z) so callers NEVER chain .position.set() onto Group.add()!
function makeCyl(rTop, rBot, h, mat, seg = 20, axis = "y", x = 0, y = 0, z = 0) {
  const g = new THREE.CylinderGeometry(rTop, rBot, h, seg);
  if (axis === "x") g.rotateZ(Math.PI / 2);
  else if (axis === "z") g.rotateX(Math.PI / 2);
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  return m;
}

// ── 1. Grooved Traction Drive Sheave (real V-grooves via LatheGeometry) ──────
function buildGroovedSheave(radius, width, grooves, matRim, matHub) {
  const g = new THREE.Group();
  const pts = [];
  const half = width / 2;
  pts.push(new THREE.Vector2(radius * 0.28, -half));
  pts.push(new THREE.Vector2(radius, -half));
  const step = (width * 0.82) / grooves;
  const z0 = -(width * 0.41);
  for (let i = 0; i < grooves; i++) {
    const za = z0 + i * step;
    const zm = za + step * 0.5;
    const zb = za + step;
    pts.push(new THREE.Vector2(radius, za + step * 0.12));
    pts.push(new THREE.Vector2(radius - 0.11, zm));
    pts.push(new THREE.Vector2(radius, zb - step * 0.12));
  }
  pts.push(new THREE.Vector2(radius, half));
  pts.push(new THREE.Vector2(radius * 0.28, half));
  const latheGeo = new THREE.LatheGeometry(pts, 40);
  latheGeo.rotateX(Math.PI / 2); // axis along Z locally
  g.add(new THREE.Mesh(latheGeo, matRim));

  // Recessed spoke wheel face + machined boss + 6 spokes
  g.add(makeCyl(radius * 0.78, radius * 0.78, width * 0.32, matHub, 32, "z"));
  g.add(makeCyl(radius * 0.34, radius * 0.34, width * 1.18, matRim, 24, "z"));
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const spoke = makeBox(radius * 0.62, 0.18, width * 0.56, matRim, Math.cos(ang) * radius * 0.46, Math.sin(ang) * radius * 0.46, 0);
    spoke.rotation.z = ang;
    g.add(spoke);
  }
  return g;
}

// ── 2. Floor Slabs, Columns & Open Hoistway Divider Beams ───────────────────
export function buildStructure(M) {
  const floors = new THREE.Group();
  const eastLobbySlabs = new THREE.Group();
  const cols = new THREE.Group();
  const rails = new THREE.Group();

  // Architectural floor plates around the open 3-car shaft (B through 20; open double-height lobby at 2)
  // East lobby slabs are grouped separately so shaft/pit cutaway shots can gently fade them for unobstructed views!
  const slabMatEast = M.slab.clone();
  slabMatEast.transparent = true;
  slabMatEast.opacity = 1;
  const trimMatEast = M.slabTrim.clone();
  trimMatEast.transparent = true;
  trimMatEast.opacity = 1;

  const hallCutDepth = 6.2; // crisp architectural landing apron, never blocking foreground camera dives

  for (const L of LEVELS) {
    if (L.id === "21") continue;
    const y = L.y - 0.34;
    if (L.id !== "2") {
      // Front lobby slab (East, toward N. Second St)
      eastLobbySlabs.add(makeBox(hallCutDepth, 0.68, BANK.z1 - BANK.z0 + 6.0, slabMatEast, BANK.hallX + hallCutDepth / 2, y, (BANK.z0 + BANK.z1) / 2));
      eastLobbySlabs.add(makeBox(0.14, 0.1, BANK.z1 - BANK.z0 + 6.0, trimMatEast, BANK.hallX + hallCutDepth, L.y + 0.02, (BANK.z0 + BANK.z1) / 2));
      // North & South wing slabs beside the shaft
      floors.add(makeBox(BANK.x1 - BANK.x0 + 3.2, 0.68, 3.2, M.slab, (BANK.x0 + BANK.x1) / 2 - 0.5, y, BANK.z1 + 1.6));
      floors.add(makeBox(BANK.x1 - BANK.x0 + 3.2, 0.68, 3.2, M.slab, (BANK.x0 + BANK.x1) / 2 - 0.5, y, BANK.z0 - 1.6));
    }
    // Car 3 Rear Service Hall slabs at 1R and 2R (West side)
    if (L.id === "1" || L.id === "2") {
      const c3 = CARS[2];
      const rearW = 6.5;
      const rearD = c3.hoist.z1 - c3.hoist.z0 + 2.0;
      const rearZ = (c3.hoist.z0 + c3.hoist.z1) / 2;
      floors.add(makeBox(rearW, 0.68, rearD, M.slab, BANK.rearX - rearW / 2, y, rearZ));
      floors.add(makeBox(0.14, 0.12, rearD, M.bronzeTrim, BANK.rearX - rearW, L.y + 0.02, rearZ));
    }
  }
  floors.add(eastLobbySlabs);

  // 4 Structural Steel I-Columns at shaft corners + 5" Divider Beams between cars (no interior walls!)
  const colH = BANK.colTop - BANK.colBottom;
  const colMid = (BANK.colTop + BANK.colBottom) / 2;
  for (const [cx, cz] of BANK.columns) {
    cols.add(makeBox(0.7, colH, 0.13, M.columnSteel, cx, colMid, cz - 0.28));
    cols.add(makeBox(0.7, colH, 0.13, M.columnSteel, cx, colMid, cz + 0.28));
    cols.add(makeBox(0.15, colH, 0.58, M.columnSteel, cx, colMid, cz));
  }
  // 5-inch steel divider beams spanning front-to-rear between Cars 1|2 and 2|3 at every floor
  for (const dz of BANK.dividerZ) {
    for (const L of LEVELS) {
      if (L.id === "21") continue;
      cols.add(makeBox(BANK.x1 - BANK.x0, 0.4, 0.4, M.bracketSteel, (BANK.x0 + BANK.x1) / 2, L.y - 0.24, dz));
    }
  }

  // 12 Steel T-Section Guide Rails (6 car rails + 6 counterweight rails) with bolted wall brackets
  for (const C of CARS) {
    const rBot = C.pitY + 0.2;
    const rTop = MR.y - 0.4;
    const rH = rTop - rBot;
    const rMid = (rTop + rBot) / 2;

    for (const r of C.carRails) {
      rails.add(makeBox(0.44, rH, 0.1, M.railSteel, r.x, rMid, r.z));
      rails.add(makeBox(0.12, rH, 0.34, M.stainless, r.x, rMid, r.z + (r.z < C.zc ? 0.14 : -0.14)));
      for (let y = rBot + 4; y < rTop - 2; y += 11.25) {
        rails.add(makeBox(0.54, 0.26, 0.34, M.bracketSteel, r.bx, y, r.bz));
      }
    }
    for (const r of C.cwtRails) {
      rails.add(makeBox(r.w, rH, r.d, M.railSteel, r.x, rMid, r.z));
      for (let y = rBot + 4; y < rTop - 2; y += 11.25) {
        rails.add(makeBox(Math.max(0.28, r.bw), 0.22, Math.max(0.28, r.bd), M.bracketSteel, r.bx, y, r.bz));
      }
    }
  }

  return {
    floors: tagInspect(floors, "shell"),
    columns: tagInspect(cols, "shell"),
    rails: tagInspect(rails, "car"),
    setEastSlabOpacity(op) {
      slabMatEast.opacity = op;
      trimMatEast.opacity = op;
      eastLobbySlabs.visible = op > 0.02;
    },
  };
}

// ── 3. Otis 18ATF Geared Traction Machine + 20 HP TAA20000E29 Motor + 1.6 A Brake ─
export function buildMachine(C, M) {
  const root = new THREE.Group();
  const mc = C.machine;
  const my = MR.y;

  // World basis so local +Z runs along machine bed (sheave -> worm gear -> brake -> motor -> PVT encoder)
  const dir = new THREE.Vector3(...mc.dir);
  const up = new THREE.Vector3(0, 1, 0);
  const side = new THREE.Vector3().crossVectors(up, dir).normalize();
  const basis = new THREE.Matrix4().makeBasis(side, up, dir);

  const local = new THREE.Group();
  local.position.set(mc.sheavePos[0], my, mc.sheavePos[2]);
  local.quaternion.setFromRotationMatrix(basis);
  root.add(local);

  // Structural steel I-beam bedplate with elastomer isolation pads
  const bedLen = 6.9;
  const bedW = 2.95;
  const bedCenterZ = 2.1;
  local.add(makeBox(bedW, 0.44, bedLen, M.gunmetal, 0, 0.22, bedCenterZ));
  local.add(makeBox(0.32, 0.28, bedLen + 0.3, M.columnSteel, -bedW * 0.4, 0.08, bedCenterZ));
  local.add(makeBox(0.32, 0.28, bedLen + 0.3, M.columnSteel, bedW * 0.4, 0.08, bedCenterZ));
  // Steel rope-slot curb frame on the floor directly beneath drive sheave
  local.add(makeBox(mc.sheaveR * 2 + 0.4, 0.14, 1.35, M.gunmetal, 0, 0.05, 0));

  const sheaveY = mc.sheaveY + 0.45;
  // Outboard pedestal bearing in front of sheave
  local.add(makeBox(0.72, sheaveY - 0.1, 0.56, M.otisBlueDark, 0, (sheaveY - 0.1) / 2 + 0.35, -0.78));
  local.add(makeCyl(0.36, 0.36, 0.66, M.gunmetal, 18, "z", 0, sheaveY, -0.78));

  // Grooved Traction Drive Sheave (ROTATES WITH CAR!)
  const sheavePivot = new THREE.Group();
  sheavePivot.position.set(0, sheaveY, 0);
  sheavePivot.add(buildGroovedSheave(mc.sheaveR, 0.96, 6, M.sheaveIron, M.otisBlueDark));
  sheavePivot.add(makeCyl(0.2, 0.2, 2.5, M.stainless, 18, "z", 0, 0, 0.45));
  local.add(sheavePivot);

  // Otis 18ATF Worm-Gear Case (Otis Blue hammered cast iron + cooling fins + 15L oil sight glass)
  const gearZ = 1.6;
  const gearH = 2.35;
  local.add(makeBox(1.85, gearH, 1.65, M.otisBlue, 0, 0.44 + gearH / 2, gearZ));
  local.add(makeCyl(0.86, 0.86, 1.55, M.otisBlue, 24, "z", 0, 0.44 + gearH, gearZ));
  for (let i = -3; i <= 3; i++) {
    local.add(makeBox(1.98, 0.08, 1.35, M.otisBlueDark, 0, 0.9 + (i + 3) * 0.28, gearZ));
  }
  // Bronze 15 L synthetic oil sight glass + top breather cap + silver TAB 20000A nameplate
  local.add(makeCyl(0.14, 0.14, 0.12, M.brassGlow, 16, "x", 0.95, 1.35, gearZ));
  local.add(makeCyl(0.11, 0.14, 0.28, M.stainless, 14, "y", 0, 0.44 + gearH + 0.95, gearZ));
  local.add(makeBox(0.04, 0.42, 0.62, M.stainless, 0.94, 2.05, gearZ));
  local.add(makeBox(0.04, 0.42, 0.62, M.stainless, -0.94, 2.05, gearZ));

  // Animated 1.6 A DC Class F Drum Brake (between worm shaft & 20 HP motor)
  const brakeZ = 2.95;
  const brakeAxisY = 1.38;
  const brakeDrum = makeCyl(0.58, 0.58, 0.56, M.brakeDrum, 28, "z", 0, brakeAxisY, brakeZ);
  local.add(brakeDrum);

  const leftBrakePivot = new THREE.Group();
  leftBrakePivot.position.set(-0.78, 0.52, brakeZ);
  leftBrakePivot.add(makeBox(0.16, 1.55, 0.48, M.gunmetal, 0, 0.78, 0));
  leftBrakePivot.add(makeBox(0.14, 0.78, 0.5, M.brakeShoe, 0.14, 0.85, 0));
  local.add(leftBrakePivot);

  const rightBrakePivot = new THREE.Group();
  rightBrakePivot.position.set(0.78, 0.52, brakeZ);
  rightBrakePivot.add(makeBox(0.16, 1.55, 0.48, M.gunmetal, 0, 0.78, 0));
  rightBrakePivot.add(makeBox(0.14, 0.78, 0.5, M.brakeShoe, -0.14, 0.85, 0));
  local.add(rightBrakePivot);

  // 1.6 A DC Brake Electromagnet Solenoid & Coil Springs on top
  local.add(makeBox(1.25, 0.48, 0.66, M.otisBlueDark, 0, 2.38, brakeZ));
  const brakeLampMat = M.brassGlow.clone();
  brakeLampMat.emissiveIntensity = 0.2;
  local.add(makeCyl(0.13, 0.13, 0.2, brakeLampMat, 14, "y", 0, 2.7, brakeZ));
  for (const s of [-0.45, 0.45]) {
    local.add(makeCyl(0.11, 0.11, 0.42, M.stainless, 12, "y", s, 2.15, brakeZ));
  }

  // Otis TAA20000E29 20 HP / 14.6 kW VVVF Motor (Otis Blue ribbed IEC 225 stator)
  const motorZ = 4.35;
  const motorR = 0.84;
  const motorLen = 1.85;
  local.add(makeCyl(motorR, motorR, motorLen, M.otisBlue, 28, "z", 0, brakeAxisY, motorZ));
  local.add(makeCyl(motorR * 0.92, motorR * 0.78, 0.24, M.otisBlueDark, 24, "z", 0, brakeAxisY, motorZ - motorLen / 2 - 0.1));
  local.add(makeCyl(motorR * 0.78, motorR * 0.92, 0.24, M.otisBlueDark, 24, "z", 0, brakeAxisY, motorZ + motorLen / 2 + 0.1));
  local.add(makeBox(1.55, 0.52, 1.45, M.otisBlueDark, 0, 0.66, motorZ));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const fin = makeBox(0.08, 0.18, motorLen * 0.88, M.otisBlueDark, Math.cos(a) * (motorR + 0.04), brakeAxisY + Math.sin(a) * (motorR + 0.04), motorZ);
    fin.rotation.z = a - Math.PI / 2;
    local.add(fin);
  }
  // 156 MGT Forced-Air Cooling Blower mounted atop motor (Terms 161-163)
  local.add(makeBox(0.74, 0.58, 0.82, M.gunmetal, 0, brakeAxisY + motorR + 0.34, motorZ - 0.15));
  local.add(makeCyl(0.28, 0.28, 0.42, M.otisBlueDark, 18, "x", 0.42, brakeAxisY + motorR + 0.34, motorZ - 0.15));
  // Motor junction box + silver CSA nameplate
  local.add(makeBox(0.32, 0.48, 0.54, M.otisBlueDark, -motorR - 0.15, brakeAxisY + 0.15, motorZ));
  local.add(makeBox(0.04, 0.38, 0.48, M.stainless, motorR + 0.06, brakeAxisY + 0.1, motorZ));

  // 1024 PPR PVT Quadrature Shaft Encoder on rear tail shaft (Terms 170-180)
  const pvtZ = motorZ + motorLen / 2 + 0.42;
  local.add(makeCyl(0.14, 0.14, 0.5, M.stainless, 14, "z", 0, brakeAxisY, pvtZ - 0.12));
  local.add(makeCyl(0.28, 0.28, 0.28, M.brassGlow, 20, "z", 0, brakeAxisY, pvtZ + 0.12));

  // Sub-floor Deflector Sheave (mounted below machine room slab)
  const deflPivot = new THREE.Group();
  deflPivot.position.set(mc.deflPos[0], mc.deflPos[1], mc.deflPos[2]);
  const deflMesh = buildGroovedSheave(mc.deflR, 0.92, 6, M.sheaveIron, M.gunmetal);
  if (mc.axis === "x") deflMesh.rotation.y = Math.PI / 2;
  deflPivot.add(deflMesh);
  root.add(deflPivot);

  // Target 2027 NEW ASME A17.1 Rope Gripper (UCMP — Hollister-Whitney / Bode)
  const ropeGripper = new THREE.Group();
  ropeGripper.position.set(C.xc, my + 0.02, C.zc);
  ropeGripper.add(makeBox(1.15, 0.96, 1.35, M.modSteel, 0, 0.48, 0));
  ropeGripper.add(makeBox(1.24, 0.2, 1.44, M.modAccent, 0, 0.86, 0));
  ropeGripper.add(makeCyl(0.22, 0.22, 0.72, M.stainless, 16, "y", 0, 1.28, 0));
  ropeGripper.visible = false;
  tagInspect(ropeGripper, "mod");
  root.add(ropeGripper);

  tagInspect(local, `machine${C.car}`);
  tagInspect(deflPivot, `machine${C.car}`);

  return {
    group: root,
    sheavePivot,
    deflPivot,
    brakeDrum,
    leftBrakePivot,
    rightBrakePivot,
    brakeLampMat,
    ropeGripper,
    setBrakeLift(lift) {
      const ang = lift * 0.22;
      leftBrakePivot.rotation.z = ang;
      rightBrakePivot.rotation.z = -ang;
      brakeLampMat.emissiveIntensity = 0.2 + lift * 2.4;
    },
    setSheaveAngle(rad) {
      sheavePivot.rotation.z = rad;
      deflPivot.rotation.z = mc.axis === "z" ? -rad * (mc.sheaveR / mc.deflR) : 0;
      if (mc.axis === "x") deflPivot.rotation.x = rad * (mc.sheaveR / mc.deflR);
      brakeDrum.rotation.z = rad * 18;
    },
  };
}

// ── 4. Otis Type E-CAR Safety Governor (500 FPM / 610 FPM Trip · 1/2" 8x21 Rope) ─
export function buildGovernor(C, M) {
  const g = new THREE.Group();
  const G = C.governor;
  const my = MR.y;

  g.add(makeBox(1.3, 0.22, 1.35, M.gunmetal, G.x, my + 0.11, G.z));
  g.add(makeBox(0.22, 1.45, 0.24, M.otisBlueDark, G.x, my + 0.9, G.z - 0.34));
  g.add(makeBox(0.22, 1.45, 0.24, M.otisBlueDark, G.x, my + 0.9, G.z + 0.34));

  const wheelPivot = new THREE.Group();
  wheelPivot.position.set(G.x, my + 1.45, G.z);
  wheelPivot.add(new THREE.Mesh(new THREE.TorusGeometry(G.R, 0.085, 12, 32), M.sheaveIron));
  wheelPivot.add(makeCyl(0.18, 0.18, 0.45, M.stainless, 14, "z"));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const sp = makeBox(G.R * 1.85, 0.08, 0.08, M.gunmetal);
    sp.rotation.z = a;
    wheelPivot.add(sp);
  }
  for (const s of [-1, 1]) {
    wheelPivot.add(makeBox(0.24, 0.24, 0.18, M.bronzeTrim, s * G.R * 0.55, 0.12, 0.12));
  }
  g.add(wheelPivot);

  // Brass O1S Overspeed Switch box (Terminals 114-115, circled on ADA21290T Sh. 2A!)
  g.add(makeBox(0.34, 0.38, 0.28, M.brassGlow, G.x + 0.54, my + 1.15, G.z + 0.36));

  // Full-height 1/2" 8x21 governor rope loop
  const ropeTop = my + 1.45;
  const ropeBot = C.pitY + 1.65;
  const ropeH = ropeTop - ropeBot;
  const ropeMid = (ropeTop + ropeBot) / 2;
  g.add(makeCyl(0.032, 0.032, ropeH, M.govRope, 8, "y", G.ropeX, ropeMid, G.ropeZ));
  g.add(makeCyl(0.032, 0.032, ropeH, M.govRope, 8, "y", G.ropeX2, ropeMid, G.ropeZ2));

  tagInspect(g, "governor");
  return {
    group: g,
    wheelPivot,
    setAngle(rad) {
      wheelPivot.rotation.z = rad;
    },
  };
}

// ── 5. Detailed Open Otis Elevonic E311VF Controller Cabinet (+ 2027 Mod Twin) ──
export function buildController(ctrl, M) {
  const root = new THREE.Group();
  root.position.set(ctrl.x, MR.y, ctrl.z);
  const { w, h, d } = ctrl;

  const legacy = new THREE.Group();
  root.add(legacy);

  // Steel cabinet outer shell (doors open West toward -X!)
  const t = 0.09;
  legacy.add(makeBox(t, h, d, M.cabinetBlue, w / 2 - t / 2, h / 2, 0));
  legacy.add(makeBox(w, t, d, M.cabinetBlue, 0, h - t / 2, 0));
  legacy.add(makeBox(w, 0.24, d, M.gunmetal, 0, 0.12, 0));
  legacy.add(makeBox(w, h, t, M.cabinetBlue, 0, h / 2, -d / 2 + t / 2));
  legacy.add(makeBox(w, h, t, M.cabinetBlue, 0, h / 2, d / 2 - t / 2));
  legacy.add(makeBox(0.06, h - 0.5, d - 0.24, M.cabinetInterior, w / 2 - 0.18, h / 2 + 0.06, 0));

  const panelX = w / 2 - 0.24;

  // TOP SHELF: 7x Tubular Ceramic RDB Dynamic Braking Resistor Coils
  legacy.add(makeBox(w - 0.28, 0.08, d - 0.24, M.relayWhite, 0.04, h - 0.82, 0));
  const rdbMat = M.rdbCeramic.clone();
  for (let i = 0; i < 7; i++) {
    const rz = -d * 0.36 + (i / 6) * (d * 0.72);
    legacy.add(makeCyl(0.11, 0.11, 1.05, rdbMat, 14, "x", 0.08, h - 0.5, rz));
    legacy.add(makeCyl(0.15, 0.15, 0.08, M.stainlessDark, 14, "x", -0.42, h - 0.5, rz));
  }

  // UPPER-LEFT (+Z south): Galvanized DBSS / OVF VVVF Drive chassis + 4-digit red display
  const dbssW = 0.62, dbssH = 2.05, dbssD = 1.05;
  legacy.add(makeBox(dbssW, dbssH, dbssD, M.galvanized, panelX - dbssW / 2, 4.15, 0.72));
  legacy.add(makeBox(0.04, 0.14, 0.26, M.ledRed, panelX - dbssW - 0.01, 4.72, 0.85));

  // UPPER-RIGHT (-Z north): RCB-II Group Comm Board + MCB Motion Control Board + Relays
  legacy.add(makeBox(0.08, 1.15, 1.18, M.relayWhite, panelX - 0.06, 4.92, -0.68));
  legacy.add(makeBox(0.08, 0.88, 0.96, M.pcbGreen, panelX - 0.13, 4.92, -0.68));
  legacy.add(makeBox(0.05, 0.09, 0.09, M.ledRed, panelX - 0.18, 4.78, -0.45));
  legacy.add(makeBox(0.05, 0.09, 0.09, M.ledGreen, panelX - 0.18, 5.05, -0.82));

  legacy.add(makeBox(0.08, 1.05, 1.12, M.relayWhite, panelX - 0.06, 3.68, -0.68));
  legacy.add(makeBox(0.08, 0.82, 0.92, M.pcbGreen, panelX - 0.13, 3.68, -0.68));
  for (let r = 0; r < 8; r++) {
    legacy.add(makeBox(0.18, 0.2, 0.09, M.gunmetal, panelX - 0.22, 3.42, -1.06 + r * 0.11));
  }
  legacy.add(makeBox(0.24, 0.34, 0.26, M.relayWhite, panelX - 0.15, 3.55, -1.32));

  // CENTER RAIL: Multi-Car Interconnect Plug Rail (1P - 8P)
  legacy.add(makeBox(0.24, 0.28, 1.38, M.stainlessDark, panelX - 0.14, 2.86, -0.62));
  for (let p = 0; p < 8; p++) {
    const pz = -1.2 + p * 0.16;
    const isActive = ctrl.car === 1 || p < 6;
    legacy.add(makeBox(0.14, 0.14, 0.1, isActive ? M.cyanGlow : M.gunmetal, panelX - 0.28, 2.86, pz));
  }

  // LOWER RAILS: Field Terminal Strips 1-100 & 101-200
  legacy.add(makeBox(0.22, 0.26, 2.55, M.stainless, panelX - 0.14, 2.22, 0));
  legacy.add(makeBox(0.16, 0.12, 2.55, M.bronzeTrim, panelX - 0.26, 2.22, 0));

  // BOTTOM-LEFT (+Z): TRL 3-Coil Open-Core Golden Step-Up Line Transformer (208V -> 380V)
  for (let c = 0; c < 3; c++) {
    const cz = 0.28 + c * 0.44;
    legacy.add(makeCyl(0.19, 0.19, 0.82, M.copperCoil, 16, "y", 0.05, 0.74, cz));
    legacy.add(makeBox(0.46, 0.16, 0.34, M.gunmetal, 0.05, 0.34, cz));
    legacy.add(makeBox(0.46, 0.16, 0.34, M.gunmetal, 0.05, 1.14, cz));
  }
  legacy.add(makeBox(0.32, 0.32, 1.25, M.relayWhite, panelX - 0.2, 1.48, 0.72));

  // BOTTOM-RIGHT (-Z): CB1–CB12 Control Breakers + TRM / TRP Transformers
  legacy.add(makeBox(0.22, 0.32, 1.15, M.relayWhite, panelX - 0.16, 1.56, -0.68));
  for (let b = 0; b < 10; b++) {
    legacy.add(makeBox(0.12, 0.14, 0.07, M.gunmetal, panelX - 0.3, 1.56, -1.16 + b * 0.105));
  }
  legacy.add(makeBox(0.42, 0.56, 0.52, M.gunmetal, 0.06, 0.62, -0.45));
  legacy.add(makeBox(0.36, 0.46, 0.42, M.gunmetal, 0.06, 0.56, -1.02));

  // HINGED DOUBLE DOORS (swing cleanly open 112 deg!)
  const doorW = d / 2 - 0.04;
  const northDoorPivot = new THREE.Group();
  northDoorPivot.position.set(-w / 2, 0, -d / 2 + 0.05);
  northDoorPivot.add(makeBox(0.08, h - 0.28, doorW, M.cabinetBlue, 0, h / 2 + 0.04, doorW / 2));
  for (let lv = 0; lv < 6; lv++) {
    northDoorPivot.add(makeBox(0.1, 0.05, doorW * 0.65, M.gunmetal, -0.02, 0.65 + lv * 0.14, doorW / 2));
  }
  legacy.add(northDoorPivot);

  const southDoorPivot = new THREE.Group();
  southDoorPivot.position.set(-w / 2, 0, d / 2 - 0.05);
  southDoorPivot.add(makeBox(0.08, h - 0.28, doorW, M.cabinetBlue, 0, h / 2 + 0.04, -doorW / 2));
  for (let lv = 0; lv < 6; lv++) {
    southDoorPivot.add(makeBox(0.1, 0.05, doorW * 0.65, M.gunmetal, -0.02, 0.65 + lv * 0.14, -doorW / 2));
  }
  legacy.add(southDoorPivot);

  // TARGET 2027 NON-PROPRIETARY MODERNIZATION TWIN CABINET (MCE / GAL / Smartrise)
  const modCab = new THREE.Group();
  modCab.add(makeBox(w * 0.94, h * 0.98, d * 0.94, M.modSteel, 0, h * 0.49, 0));
  modCab.add(makeBox(0.06, h * 0.86, 0.08, M.modAccent, -w * 0.48, h * 0.5, -d * 0.38));
  modCab.add(makeBox(0.06, 0.78, 1.25, M.cyanGlow, -w * 0.48, 4.65, 0.1));
  modCab.add(makeBox(0.85, 1.35, 1.1, M.stainlessDark, -w * 0.1, 0.72, 0.65));
  modCab.visible = false;
  tagInspect(modCab, "mod");
  root.add(modCab);

  tagInspect(legacy, `controller${ctrl.car}`);

  return {
    group: root,
    legacy,
    modCab,
    rdbMat,
    setDoorOpen(open) {
      const ang = open * 1.98;
      northDoorPivot.rotation.y = ang;
      southDoorPivot.rotation.y = -ang;
    },
    setRdbGlow(v) {
      rdbMat.emissiveIntensity = v * 2.6;
    },
    setModState(mix) {
      if (mix < 0.02) {
        legacy.visible = true;
        modCab.visible = false;
        modCab.position.y = 0;
      } else if (mix > 0.92) {
        legacy.visible = false;
        modCab.visible = true;
        modCab.position.y = 0;
      } else {
        legacy.visible = mix < 0.55;
        modCab.visible = mix >= 0.35;
        modCab.position.y = (1 - Math.min(1, (mix - 0.35) / 0.55)) * 2.5;
      }
    },
  };
}

// ── 6. Animated 3-Car 1P–8P Proprietary RCB Group Ring Conduit + Traveling Pulses ─
export function buildGroupRing(M) {
  const g = new THREE.Group();
  const c1 = MR.controllers[0];
  const c2 = MR.controllers[1];
  const c3 = MR.controllers[2];
  const yBus = MR.y + 7.25;
  const xBus = c1.x - 0.25;

  const pts = [
    new THREE.Vector3(xBus, MR.y + 2.86, c1.z),
    new THREE.Vector3(xBus, yBus, c1.z),
    new THREE.Vector3(xBus, yBus, c2.z),
    new THREE.Vector3(xBus, yBus, c3.z),
    new THREE.Vector3(xBus, MR.y + 2.86, c3.z),
  ];
  const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.08);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.065, 8, false), M.cyanGlow);
  tube.userData.noShadow = true;
  g.add(tube);

  g.add(makeCyl(0.055, 0.055, yBus - (MR.y + 2.86), M.cyanGlow, 8, "y", xBus, (yBus + MR.y + 2.86) / 2, c2.z));

  const beads = [];
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), M.brassGlow);
    b.userData.noShadow = true;
    g.add(b);
    beads.push(b);
  }

  return {
    group: g,
    update(phase, visible) {
      g.visible = visible;
      if (!visible) return;
      for (let i = 0; i < beads.length; i++) {
        const u = (phase + i / beads.length) % 1;
        beads[i].position.copy(curve.getPointAt(u));
      }
    },
  };
}

// ── 7. Detailed Elevator Car + Sling + AT400 Door Operator + Counterweight + Ropes ─
export function buildCarAssembly(C, M) {
  const root = new THREE.Group();
  const P = C.plat;
  const carW = P.x1 - P.x0;
  const carD = P.z1 - P.z0;
  const cabH = 8.4;

  const carGroup = new THREE.Group();
  carGroup.position.set(C.xc, C.parkY, C.zc);
  root.add(carGroup);

  // Platform + toe-guard apron (always solid, even in backside cutaway mode!)
  const carSillGroup = new THREE.Group();
  carSillGroup.add(makeBox(carW, 0.45, carD, M.gunmetal, 0, -0.22, 0));
  carSillGroup.add(makeBox(0.28, 0.1, C.front.z1 - C.front.z0 + 0.4, M.stainless, carW / 2 - 0.08, 0.04, (C.front.z0 + C.front.z1) / 2 - C.zc));
  carSillGroup.add(makeBox(0.06, 2.35, C.front.z1 - C.front.z0, M.stainlessDark, carW / 2 - 0.04, -1.4, (C.front.z0 + C.front.z1) / 2 - C.zc));
  carGroup.add(carSillGroup);

  // Warm Architectural Cab Enclosure + Glowing Interior Ceiling Cove (grouped so backside macro shots can cleanly cutaway!)
  const cabShellGroup = new THREE.Group();
  const wallT = 0.14;
  cabShellGroup.add(makeBox(carW - 0.2, cabH, wallT, M.cabWallWarm, 0, cabH / 2, -carD / 2 + wallT / 2));
  cabShellGroup.add(makeBox(carW - 0.2, cabH, wallT, M.cabWallWarm, 0, cabH / 2, carD / 2 - wallT / 2));
  cabShellGroup.add(makeBox(carW, cabH, 0.05, M.stainlessDark, 0, cabH / 2, -carD / 2 - 0.02));
  cabShellGroup.add(makeBox(carW, cabH, 0.05, M.stainlessDark, 0, cabH / 2, carD / 2 + 0.02));

  if (!C.rear) {
    cabShellGroup.add(makeBox(wallT, cabH, carD, M.cabWallWarm, -carW / 2 + wallT / 2, cabH / 2, 0));
    cabShellGroup.add(makeBox(0.05, cabH, carD, M.stainlessDark, -carW / 2 - 0.02, cabH / 2, 0));
  } else {
    cabShellGroup.add(makeBox(0.18, cabH, 1.15, M.stainlessDark, -carW / 2 + 0.09, cabH / 2, -carD / 2 + 0.58));
    cabShellGroup.add(makeBox(0.18, cabH, 1.15, M.stainlessDark, -carW / 2 + 0.09, cabH / 2, carD / 2 - 0.58));
    cabShellGroup.add(makeBox(0.18, 1.35, carD, M.stainlessDark, -carW / 2 + 0.09, cabH - 0.68, 0));
  }
  cabShellGroup.add(makeBox(carW, 0.24, carD, M.gunmetal, 0, cabH + 0.12, 0));
  cabShellGroup.add(makeBox(carW * 0.72, 0.08, carD * 0.72, M.cabCeilingGlow, 0, cabH - 0.04, 0));
  // Subtle illuminated exterior brass status band on crosshead so each car reads clearly through frosted glass!
  const carBadgeMat = M.brassGlow;

  // 2015 Innovation Industries COP (WD1001 Rev L) stainless column on front strike jamb
  const copZ = C.front.stack > 0 ? C.front.z0 - C.zc - 0.45 : C.front.z1 - C.zc + 0.45;
  cabShellGroup.add(makeBox(0.1, 4.4, 0.72, M.stainless, carW / 2 - 0.16, 4.1, copZ));
  cabShellGroup.add(makeBox(0.12, 0.35, 0.48, M.brassGlow, carW / 2 - 0.16, 5.75, copZ));
  for (let b = 0; b < 8; b++) {
    cabShellGroup.add(makeBox(0.12, 0.12, 0.12, M.brassGlow, carW / 2 - 0.16, 2.5 + b * 0.32, copZ - 0.12));
    cabShellGroup.add(makeBox(0.12, 0.12, 0.12, M.brassGlow, carW / 2 - 0.16, 2.5 + b * 0.32, copZ + 0.12));
  }
  carGroup.add(cabShellGroup);

  // Structural Steel Car Sling (Crosshead + 6 Hitch Springs + Stiles + Under-Car Safety Plank + Safeties)
  const crossY = cabH + 1.55;
  const railSpan = Math.abs(C.carRails[1].z - C.carRails[0].z);
  const slingGroup = new THREE.Group();
  slingGroup.add(makeBox(0.95, 0.78, railSpan + 0.35, M.stainless, 0, crossY, 0));
  slingGroup.add(makeBox(1.0, 0.12, railSpan * 0.65, carBadgeMat, 0, crossY + 0.05, 0));
  for (let i = 0; i < EQUIPMENT.hoistRopes; i++) {
    const off = (i - (EQUIPMENT.hoistRopes - 1) / 2) * 0.13;
    slingGroup.add(makeCyl(0.055, 0.055, 0.65, M.bronzeTrim, 10, "y", C.machine.axis === "x" ? off : 0, crossY + 0.68, C.machine.axis === "z" ? off : 0));
  }
  for (const s of [-1, 1]) {
    const sz = s * (railSpan / 2 - 0.18);
    slingGroup.add(makeBox(0.45, crossY + 1.85, 0.24, M.stainlessDark, 0, (crossY - 1.5) / 2, sz));
    for (const gy of [crossY + 0.42, -1.35]) {
      slingGroup.add(makeBox(0.55, 0.38, 0.42, M.gunmetal, 0, gy, sz + s * 0.16));
      slingGroup.add(makeCyl(0.18, 0.18, 0.12, M.brassGlow, 14, "x", 0, gy, sz + s * 0.22));
    }
    slingGroup.add(makeBox(0.52, 0.56, 0.48, M.oilBuffer, 0, -1.25, sz));
  }
  slingGroup.add(makeBox(0.85, 0.62, railSpan + 0.2, M.stainlessDark, 0, -1.25, 0));
  carGroup.add(slingGroup);

  // ── Detailed Car-Top Otis AT400 110 VDC Door Opener + Belt Tensioner + Expanding Clutch ──
  const frontDoorW = C.front.z1 - C.front.z0;
  const frontDoorZc = (C.front.z0 + C.front.z1) / 2 - C.zc;
  const pwF = frontDoorW / 2 + 0.08;
  const fStack = C.front.stack;
  const fSlowClosedZ = frontDoorZc + fStack * (pwF * 0.48);
  const fFastClosedZ = frontDoorZc - fStack * (pwF * 0.48);
  const fStrokeSlow = (pwF - 0.14) * 0.92;
  const fStrokeFast = fStrokeSlow * 2.0;

  function buildAT400Rig(sideSign, doorW, doorZc, stackDir, pw, fastClosedZ) {
    const rig = new THREE.Group();
    const opX = sideSign * (carW / 2 - 0.34);
    const beamLen = doorW + pw + 0.45;
    const beamZc = doorZc + stackDir * (pw * 0.42);
    const beltY = cabH + 0.52;

    // Extruded steel AT400 header beam & car-door hanger track
    rig.add(makeBox(0.32, 0.36, beamLen, M.stainlessDark, opX, cabH + 0.32, beamZc));
    rig.add(makeBox(0.14, 0.14, beamLen, M.railSteel, opX + sideSign * 0.18, 7.62, beamZc));

    // Otis Blue 110 VDC AT400 Drive Motor + Gearbox + Drive Pulley (at stack end of header)
    const motorZ = beamZc + stackDir * (beamLen * 0.36);
    const tensZ = beamZc - stackDir * (beamLen * 0.42);
    const motorGrp = new THREE.Group();
    motorGrp.position.set(opX - sideSign * 0.24, beltY + 0.14, motorZ);
    motorGrp.add(makeBox(0.58, 0.54, 0.72, M.otisBlueDark, 0, 0, 0));
    motorGrp.add(makeCyl(0.24, 0.24, 0.78, M.otisBlue, 18, "z", -sideSign * 0.08, 0.06, -stackDir * 0.42));
    // Motor cooling ribs + encoder end-cap
    for (let f = -2; f <= 2; f++) {
      motorGrp.add(makeCyl(0.265, 0.265, 0.035, M.otisBlueDark, 16, "z", -sideSign * 0.08, 0.06, -stackDir * (0.42 + f * 0.13)));
    }
    motorGrp.add(makeBox(0.24, 0.22, 0.24, M.gunmetal, 0, 0.34, 0)); // DC terminal junction box
    rig.add(motorGrp);

    // Rotating Drive Timing Pulley (machined steel + brass spokes so spin reads unmistakably!)
    const pulleyR = 0.17;
    const drivePulley = new THREE.Group();
    drivePulley.position.set(opX + sideSign * 0.12, beltY + 0.12, motorZ);
    drivePulley.add(makeCyl(pulleyR, pulleyR, 0.14, M.sheaveIron, 20, "x"));
    drivePulley.add(makeBox(0.16, pulleyR * 1.5, 0.04, M.bronzeTrim, 0, 0, 0));
    drivePulley.add(makeBox(0.16, 0.04, pulleyR * 1.5, M.bronzeTrim, 0, 0, 0));
    drivePulley.add(makeCyl(0.05, 0.05, 0.22, M.stainless, 12, "x"));
    rig.add(drivePulley);

    // Spring-Loaded Belt Tensioner Bracket + Adjusting Bolt + Rotating Idler Pulley (strike end!)
    const tensGrp = new THREE.Group();
    tensGrp.position.set(opX + sideSign * 0.12, beltY + 0.12, tensZ);
    tensGrp.add(makeBox(0.18, 0.28, 0.36, M.gunmetal, -sideSign * 0.04, 0, -stackDir * 0.14));
    // Visible brass tensioning spring coils + threaded adjusting screw
    tensGrp.add(makeCyl(0.03, 0.03, 0.44, M.stainless, 10, "z", -sideSign * 0.02, 0, -stackDir * 0.36));
    for (let c = 0; c < 6; c++) {
      tensGrp.add(makeCyl(0.065, 0.065, 0.03, M.brassGlow, 12, "z", -sideSign * 0.02, 0, -stackDir * (0.22 + c * 0.05)));
    }
    const tensPulley = new THREE.Group();
    tensPulley.add(makeCyl(pulleyR * 0.88, pulleyR * 0.88, 0.14, M.sheaveIron, 20, "x"));
    tensPulley.add(makeBox(0.16, pulleyR * 1.35, 0.04, M.brassGlow, 0, 0, 0));
    tensPulley.add(makeBox(0.16, 0.04, pulleyR * 1.35, M.brassGlow, 0, 0, 0));
    tensPulley.add(makeCyl(0.045, 0.045, 0.22, M.stainless, 12, "x"));
    tensGrp.add(tensPulley);
    rig.add(tensGrp);

    // Toothed Rubber Drive Belt (upper + lower belt runs with animated UV texture!)
    const beltSpan = Math.abs(motorZ - tensZ);
    const beltMidZ = (motorZ + tensZ) / 2;
    const beltMat = M.toothedBelt.clone();
    beltMat.map = M.toothedBelt.map.clone();
    beltMat.map.needsUpdate = true;
    const beltTop = makeBox(0.09, 0.04, beltSpan, beltMat, opX + sideSign * 0.12, beltY + 0.12 + pulleyR - 0.02, beltMidZ);
    const beltBot = makeBox(0.09, 0.04, beltSpan, beltMat, opX + sideSign * 0.12, beltY + 0.12 - pulleyR + 0.02, beltMidZ);
    rig.add(beltTop, beltBot);

    // Moving Belt Drive Clamp + Drop Arm coupled to Fast Car Door Hanger!
    const clampGrp = new THREE.Group();
    const clampClosedZ = fastClosedZ + stackDir * 0.12;
    clampGrp.position.set(opX + sideSign * 0.14, 0, clampClosedZ);
    clampGrp.add(makeBox(0.16, 0.22, 0.34, M.bronzeTrim, 0, beltY + 0.12 - pulleyR + 0.02, 0));
    clampGrp.add(makeBox(0.1, 1.35, 0.16, M.stainless, sideSign * 0.08, 7.95, 0));
    // Two car-door hanger rollers rolling along the car-door track
    const carRollA = makeCyl(0.11, 0.11, 0.08, M.stainless, 16, "x", sideSign * 0.04, 7.75, -0.45);
    const carRollB = makeCyl(0.11, 0.11, 0.08, M.stainless, 16, "x", sideSign * 0.04, 7.75, 0.45);
    clampGrp.add(carRollA, carRollB);
    rig.add(clampGrp);

    // Mechanical Expanding Door Clutch (Open cutaway frame so twin cyan vanes & hall pickup rollers read clearly from inside shaft!)
    const clutchGrp = new THREE.Group();
    const clutchClosedZ = fastClosedZ + stackDir * 0.14;
    clutchGrp.position.set(sideSign * (carW / 2 + 0.04), 6.38, clutchClosedZ);
    // Open top & bottom carrier linkage bars (NO solid middle slab occluding the pickup rollers!)
    clutchGrp.add(makeBox(0.08, 0.10, 0.64, M.bronzeTrim, 0, 0.56, 0));
    clutchGrp.add(makeBox(0.08, 0.10, 0.64, M.bronzeTrim, 0, -0.56, 0));
    // Twin vertical expanding/squeezing clutch vanes (vivid cyan steel blades — unmistakable!)
    const vaneA = new THREE.Group();
    vaneA.add(makeBox(0.11, 1.22, 0.06, M.cyanGlow, sideSign * 0.03, 0, 0));
    const vaneB = new THREE.Group();
    vaneB.add(makeBox(0.11, 1.22, 0.06, M.cyanGlow, sideSign * 0.03, 0, 0));
    clutchGrp.add(vaneA, vaneB);
    rig.add(clutchGrp);

    tagInspect(motorGrp, "at400Opener");
    tagInspect(tensGrp, "at400Opener");
    tagInspect(drivePulley, "at400Opener");
    tagInspect(clampGrp, "at400Opener");
    tagInspect(clutchGrp, "doorClutch");

    function update(open, squeeze = 0) {
      const fastMove = stackDir * ((pw - 0.14) * 0.92 * 2.0) * open;
      const rot = (fastMove / pulleyR) * stackDir;
      drivePulley.rotation.x = rot;
      tensPulley.rotation.x = rot;
      beltMat.map.offset.x = (fastMove * 0.65) % 1;
      clampGrp.position.z = clampClosedZ + fastMove;
      carRollA.rotation.x = fastMove / 0.11;
      carRollB.rotation.x = fastMove / 0.11;
      clutchGrp.position.z = clutchClosedZ + fastMove;
      // Twin vanes stand wide open (±0.285 ft) around pickup rollers at squeeze=0, squeeze inward (±0.185 ft) at squeeze=1!
      const halfGap = 0.285 - Math.max(0, Math.min(1, squeeze)) * 0.10;
      vaneA.position.z = -halfGap;
      vaneB.position.z = halfGap;
    }
    update(0, 0);
    return { group: rig, update };
  }

  const at400FrontRig = buildAT400Rig(1, frontDoorW, frontDoorZc, fStack, pwF, fFastClosedZ);
  carGroup.add(at400FrontRig.group);

  // Car-top TES/TCI inspection box & PTD sensor
  cabShellGroup.add(makeBox(0.45, 0.62, 0.38, M.gunmetal, -0.5, cabH + 0.55, -0.8));
  cabShellGroup.add(makeCyl(0.08, 0.08, 0.1, M.ledRed, 12, "y", -0.5, cabH + 0.9, -0.8));
  cabShellGroup.add(makeBox(0.32, 0.52, 0.34, M.brassGlow, -0.95, cabH + 0.6, -railSpan / 2 + 0.55));

  // Animated 2-speed telescoping Front Car Door Panels + Lambda IR Light Curtain
  const frontSlow = makeBox(0.07, 7.2, pwF, M.stainless, carW / 2 - 0.05, 3.6, fSlowClosedZ);
  const frontFast = new THREE.Group();
  frontFast.position.set(carW / 2 - 0.13, 3.6, fFastClosedZ);
  frontFast.add(makeBox(0.07, 7.2, pwF, M.stainless, 0, 0, 0));
  // Lambda IR detector edge along leading edge of fast car door
  frontFast.add(makeBox(0.09, 6.9, 0.06, M.gunmetal, 0.03, -0.1, -fStack * (pwF / 2 - 0.03)));
  frontFast.add(makeBox(0.04, 6.6, 0.025, M.ledRed, 0.07, -0.1, -fStack * (pwF / 2 - 0.03)));
  cabShellGroup.add(frontSlow, frontFast);

  // Car 3 Dual Rear Door + Rear Otis AT400 (RDOCB) for 1R & 2R Service Hall
  let rearSlow = null, rearFast = null, rSlowClosedZ = 0, rFastClosedZ = 0, rStack = 1, pwR = 1.5, at400RearRig = null;
  if (C.rear) {
    const rearW = C.rear.z1 - C.rear.z0;
    const rearZc = (C.rear.z0 + C.rear.z1) / 2 - C.zc;
    pwR = rearW / 2 + 0.08;
    rStack = C.rear.stack;
    rSlowClosedZ = rearZc + rStack * (pwR * 0.48);
    rFastClosedZ = rearZc - rStack * (pwR * 0.48);
    at400RearRig = buildAT400Rig(-1, rearW, rearZc, rStack, pwR, rFastClosedZ);
    carGroup.add(at400RearRig.group);
    rearSlow = makeBox(0.07, 7.2, pwR, M.stainless, -carW / 2 + 0.05, 3.6, rSlowClosedZ);
    rearFast = makeBox(0.07, 7.2, pwR, M.stainless, -carW / 2 + 0.13, 3.6, rFastClosedZ);
    cabShellGroup.add(rearSlow, rearFast);
  }

  // COUNTERWEIGHT ASSEMBLY (Frame + 14 Chamfered Cast-Iron Filler Weights + Brass Edge Highlight)
  const cwtGroup = new THREE.Group();
  const K = C.cwt;
  cwtGroup.position.set(K.x, C.cwtYAt(C.parkY), K.z);
  cwtGroup.add(makeBox(K.w, 0.45, K.d, M.stainlessDark, 0, K.h - 0.22, 0));
  cwtGroup.add(makeBox(K.w, 0.45, K.d, M.stainlessDark, 0, 0.22, 0));
  cwtGroup.add(makeBox(K.w + 0.04, 0.14, K.d + 0.04, M.cyanGlow, 0, K.h - 0.22, 0)); // crisp top marker so cwt pops during pass-by!
  if (K.along === "z") {
    cwtGroup.add(makeBox(K.w, K.h, 0.22, M.stainlessDark, 0, K.h / 2, -K.d / 2 + 0.11));
    cwtGroup.add(makeBox(K.w, K.h, 0.22, M.stainlessDark, 0, K.h / 2, K.d / 2 - 0.11));
  } else {
    cwtGroup.add(makeBox(0.22, K.h, K.d, M.stainlessDark, -K.w / 2 + 0.11, K.h / 2, 0));
    cwtGroup.add(makeBox(0.22, K.h, K.d, M.stainlessDark, K.w / 2 - 0.11, K.h / 2, 0));
  }
  for (let i = 0; i < 14; i++) {
    const wy = 0.72 + i * 0.72;
    cwtGroup.add(makeBox(K.along === "z" ? K.w * 0.86 : K.w - 0.48, 0.56, K.along === "z" ? K.d - 0.48 : K.d * 0.86, M.cwtIron, 0, wy, 0));
  }
  root.add(cwtGroup);

  // DYNAMIC HOIST ROPES (6 individual steel strands on car side & cwt side)
  const ropesGroup = new THREE.Group();
  const mc = C.machine;
  const sheaveTopY = MR.y + mc.sheaveY + 0.45;
  const carRopes = [];
  const cwtRopes = [];
  for (let i = 0; i < EQUIPMENT.hoistRopes; i++) {
    const off = (i - (EQUIPMENT.hoistRopes - 1) / 2) * 0.13;
    const rc = makeCyl(0.028, 0.028, 1.0, M.steelRope, 6, "y", mc.axis === "x" ? C.xc + off : C.xc, 0, mc.axis === "z" ? C.zc + off : C.zc);
    rc.userData.noShadow = true;
    ropesGroup.add(rc);
    carRopes.push(rc);

    const rw = makeCyl(0.028, 0.028, 1.0, M.steelRope, 6, "y", mc.axis === "x" ? K.x + off : K.x, 0, mc.axis === "z" ? K.z + off : K.z);
    rw.userData.noShadow = true;
    ropesGroup.add(rw);
    cwtRopes.push(rw);

    const fx = mc.farPos[0] + (mc.axis === "x" ? off : 0);
    const fz = mc.farPos[1] + (mc.axis === "z" ? off : 0);
    const dropLen = sheaveTopY - mc.deflPos[1];
    const seg = makeCyl(0.028, 0.028, dropLen, M.steelRope, 6, "y", fx, (sheaveTopY + mc.deflPos[1]) / 2, fz);
    seg.userData.noShadow = true;
    ropesGroup.add(seg);
  }
  root.add(ropesGroup);

  // DYNAMIC FLEXING CATENARY TRAVELING CABLE
  const midY = (C.lowY + C.highY) / 2;
  root.add(makeBox(0.32, 0.85, 0.62, M.gunmetal, C.tc.jx - 0.18, midY + 0.4, C.tc.jz));
  const tcCylA = makeCyl(0.065, 0.065, 1, M.rubberCable, 8, "y");
  const tcCylB = makeCyl(0.065, 0.065, 1, M.rubberCable, 8, "y");
  const tcLoopTorus = new THREE.Mesh(
    new THREE.TorusGeometry(Math.max(0.45, Math.hypot(C.tc.jx - C.tc.x, C.tc.jz - C.tc.z) / 2), 0.065, 8, 18, Math.PI),
    M.rubberCable,
  );
  tcLoopTorus.rotation.z = Math.PI;
  tcLoopTorus.rotation.y = Math.atan2(-(C.tc.jz - C.tc.z), C.tc.jx - C.tc.x);
  root.add(tcCylA, tcCylB, tcLoopTorus);

  // COMPENSATION CHAIN LOOP
  const compCylA = makeCyl(0.04, 0.04, 1, M.gunmetal, 6, "y");
  const compCylB = makeCyl(0.04, 0.04, 1, M.gunmetal, 6, "y");
  compCylA.userData.noShadow = true;
  compCylB.userData.noShadow = true;
  root.add(compCylA, compCylB);

  // TARGET 2027 CEDES APS / ELGO ABSOLUTE MAGNETIC TAPE
  const tapeH = MR.y - C.pitY - 2;
  const cedesTape = makeBox(0.05, tapeH, 0.28, M.modAccent, C.xc - 1.15, (MR.y + C.pitY) / 2, C.carRails[0].z + 0.55);
  cedesTape.visible = false;
  cedesTape.userData.noShadow = true;
  root.add(cedesTape);

  tagInspect(carSillGroup, "car");
  tagInspect(cabShellGroup, "car");
  tagInspect(slingGroup, "car");
  tagInspect(cwtGroup, "car");

  function setPosition(carY) {
    carGroup.position.y = carY;
    const cwtY = C.cwtYAt(carY);
    cwtGroup.position.y = cwtY;

    const hitchY = carY + crossY + 0.72;
    const cLen = Math.max(0.5, sheaveTopY - hitchY);
    for (const rc of carRopes) {
      rc.scale.y = cLen;
      rc.position.y = hitchY + cLen / 2;
    }
    const cwtTop = cwtY + K.h;
    const wLen = Math.max(0.5, mc.deflPos[1] - cwtTop);
    for (const rw of cwtRopes) {
      rw.scale.y = wLen;
      rw.position.y = cwtTop + wLen / 2;
    }

    const loopY = Math.min(midY, carY) - 5.5;
    const lenA = Math.max(0.5, midY - loopY);
    tcCylA.scale.y = lenA;
    tcCylA.position.set(C.tc.jx, loopY + lenA / 2, C.tc.jz);
    const carBot = carY - 1.4;
    const lenB = Math.max(0.5, carBot - loopY);
    tcCylB.scale.y = lenB;
    tcCylB.position.set(C.tc.x, loopY + lenB / 2, C.tc.z);
    tcLoopTorus.position.set((C.tc.jx + C.tc.x) / 2, loopY, (C.tc.jz + C.tc.z) / 2);

    const pitLoopY = C.pitY + 1.8;
    const compLenA = Math.max(0.5, carY - 1.5 - pitLoopY);
    compCylA.scale.y = compLenA;
    compCylA.position.set(C.xc - 0.4, pitLoopY + compLenA / 2, C.zc);
    const compLenB = Math.max(0.5, cwtY - pitLoopY);
    compCylB.scale.y = compLenB;
    compCylB.position.set(K.x, pitLoopY + compLenB / 2, K.z);
  }

  function setDoors(frontOpen, rearOpen = 0, frontSqueeze = null, rearSqueeze = null) {
    const fSq = frontSqueeze !== null ? frontSqueeze : Math.min(1, frontOpen * 4);
    const rSq = rearSqueeze !== null ? rearSqueeze : Math.min(1, rearOpen * 4);
    frontSlow.position.z = fSlowClosedZ + fStrokeSlow * frontOpen * fStack;
    frontFast.position.z = fFastClosedZ + fStrokeFast * frontOpen * fStack;
    at400FrontRig.update(frontOpen, fSq);

    if (rearSlow && rearFast && at400RearRig) {
      const rStrokeSlow = (pwR - 0.14) * 0.92;
      rearSlow.position.z = rSlowClosedZ + rStrokeSlow * rearOpen * rStack;
      rearFast.position.z = rFastClosedZ + rStrokeSlow * 2.0 * rearOpen * rStack;
      at400RearRig.update(rearOpen, rSq);
    }
  }

  function setCabCutaway(hideShell) {
    cabShellGroup.visible = !hideShell;
    slingGroup.visible = !hideShell;
    if (at400RearRig) at400RearRig.group.visible = !hideShell;
  }

  setPosition(C.parkY);
  setDoors(0, 0, 0, 0);

  return { group: root, carGroup, cwtGroup, ropesGroup, cedesTape, setPosition, setDoors, setCabCutaway };
}

// ── 8. Hall Entrances, Full Backside Door Hardware, Rollers, 2:1 Relating Cable,
//       Spirator Spring Tensioner, Interlock Hook/Keeper/DS Switch & ADA LED Lanterns ──
export function buildEntrances(M) {
  const root = new THREE.Group();
  const frontGroup = new THREE.Group();
  const rearGroup = new THREE.Group();
  root.add(frontGroup, rearGroup);

  const animatedDoors = new Map();
  const HERO_FLOORS = new Set(["B", "1", "2", "9", "13", "14"]);
  // Full backside museum-grade mechanical rig on Car 3 Floor 13 Front & Car 3 Floor 2 Rear!
  const DETAIL_KEYS = new Set(["3-13-front", "3-2-rear", "2-9-front"]);

  for (const C of CARS) {
    for (const o of C.openings) {
      const isFront = o.side === "front";
      const targetParent = isFront ? frontGroup : rearGroup;
      const d = isFront ? C.front : C.rear;
      const s = isFront ? 1 : -1; // +1 = front wall (+X); hoistway side is -s!
      const wx = isFront ? BANK.wallFront : BANK.wallRear;
      const y = o.y;
      const dz = d.z1 - d.z0;
      const zc = (d.z0 + d.z1) / 2;
      const pw = dz / 2 + 0.08;
      const dir = d.stack; // +1 = opens toward +Z, -1 = opens toward -Z
      const strikeZ = dir > 0 ? d.z0 : d.z1;
      const stackZ = dir > 0 ? d.z1 : d.z0;
      const strokeSlow = (pw - 0.14) * 0.92;
      const strokeFast = strokeSlow * 2.0;

      const ent = new THREE.Group();
      const key = `${C.car}-${o.level}-${o.side}`;
      const isDetail = DETAIL_KEYS.has(key);

      // Hall frame (jambs & head) + grooved aluminum hoistway sill
      ent.add(makeBox(0.92, 7.35, 0.28, M.gunmetal, wx, y + 3.68, d.z0 - 0.14));
      ent.add(makeBox(0.92, 7.35, 0.28, M.gunmetal, wx, y + 3.68, d.z1 + 0.14));
      ent.add(makeBox(0.92, 0.36, dz + 0.56, M.gunmetal, wx, y + 7.52, zc));
      ent.add(makeBox(0.56, 0.12, dz + 0.56, M.stainless, wx - s * 0.56, y - 0.04, zc));

      const slowZ = zc + dir * (pw * 0.48);
      const fastZ = zc - dir * (pw * 0.48);

      // Hall-side ADA LED arrival lantern
      const lanternMat = M.brassGlow.clone();
      lanternMat.emissiveIntensity = 0.24;
      ent.add(makeBox(0.14, 0.36, 0.92, M.gunmetal, wx + s * 0.52, y + 8.15, zc));
      ent.add(makeBox(0.08, 0.2, 0.64, lanternMat, wx + s * 0.58, y + 8.15, zc));

      if (!isDetail) {
        // Lightweight standard floor entrance (fast rendering across all 55 landings)
        ent.add(makeBox(0.16, 0.42, dz + pw + 0.2, M.stainlessDark, wx - s * 0.64, y + 7.55, zc + dir * pw * 0.48));
        const lockZ = strikeZ + dir * 0.32;
        ent.add(makeBox(0.18, 0.34, 0.46, M.bronzeTrim, wx - s * 0.78, y + 7.05, lockZ));
        const pSlow = makeBox(0.06, 7.2, pw, M.stainless, wx - s * 0.50, y + 3.6, slowZ);
        const pFast = makeBox(0.06, 7.2, pw, M.stainless, wx - s * 0.62, y + 3.6, fastZ);
        ent.add(pSlow, pFast);

        if (HERO_FLOORS.has(o.level)) {
          const beak = makeBox(0.14, 0.14, 0.42, M.brassGlow, wx - s * 0.84, y + 7.05, lockZ);
          ent.add(beak);
          animatedDoors.set(key, {
            setOpen(open) {
              pSlow.position.z = slowZ + strokeSlow * open * dir;
              pFast.position.z = fastZ + strokeFast * open * dir;
              beak.rotation.x = open > 0.02 ? Math.min(1, open * 4) * 0.55 : 0;
              lanternMat.emissiveIntensity = 0.24 + open * 2.2;
            },
          });
        }
        tagInspect(ent, "car");
      } else {
        // ═══════════════════════════════════════════════════════════════════════
        // FULL BACKSIDE HOISTWAY ENTRANCE MECHANISM (Fig 5 & Fig 6 in 3D PBR!)
        // Every single door component built & rigged from entrance.mjs geometry!
        // ═══════════════════════════════════════════════════════════════════════
        const trackLen = dz + pw + 0.7;
        const trackZc = zc + dir * (pw * 0.54);
        const strikeStrutZ = strikeZ - dir * 0.18;
        const stackStrutZ = stackZ + dir * (pw + 0.36);

        // 1. Structural Vertical Struts, Header Plate, Sill Support Angle & Smooth Fascia Plate
        const frameGrp = new THREE.Group();
        frameGrp.add(makeBox(0.24, 9.6, 0.24, M.columnSteel, wx - s * 0.26, y + 4.8, strikeStrutZ));
        frameGrp.add(makeBox(0.24, 9.6, 0.24, M.columnSteel, wx - s * 0.26, y + 4.8, stackStrutZ));
        frameGrp.add(makeBox(0.10, 1.55, trackLen + 0.3, M.gunmetal, wx - s * 0.30, y + 7.95, trackZc));
        // Sill support angle & smooth hoistway fascia plate below sill
        frameGrp.add(makeBox(0.26, 0.24, dz + 0.56, M.columnSteel, wx - s * 0.48, y - 0.18, zc));
        frameGrp.add(makeBox(0.05, 2.6, dz + 0.56, M.stainlessDark, wx - s * 0.56, y - 1.38, zc));
        // Grooved sill channels
        frameGrp.add(makeBox(0.05, 0.06, trackLen, M.gunmetal, wx - s * 0.36, y + 0.02, trackZc));
        frameGrp.add(makeBox(0.05, 0.06, trackLen, M.gunmetal, wx - s * 0.47, y + 0.02, trackZc));
        // Dual Steel Hanger Tracks (Slow track nearer wall, Fast track nearer hoistway!)
        const trackY = y + 7.56;
        const slowTrackX = wx - s * 0.40;
        const fastTrackX = wx - s * 0.51;
        frameGrp.add(makeBox(0.08, 0.12, trackLen, M.railSteel, slowTrackX, trackY, trackZc));
        frameGrp.add(makeBox(0.08, 0.12, trackLen, M.railSteel, fastTrackX, trackY, trackZc));
        tagInspect(frameGrp, "doorRollers");
        ent.add(frameGrp);

        // 2. Slow Panel + Bolted Hanger Plate + 2× Hanger Rollers + 2× Eccentric Up-Thrust Rollers + 2× Sill Gibs + Relating Sheave!
        const slowGrp = new THREE.Group();
        slowGrp.position.set(0, 0, slowZ);
        const slowX = wx - s * 0.36;
        slowGrp.add(makeBox(0.065, 7.05, pw, M.stainless, slowX, y + 3.58, 0));
        // Horizontal stiffener ribs on backside of panel
        for (const ry of [1.8, 3.5, 5.2]) {
          slowGrp.add(makeBox(0.04, 0.06, pw - 0.12, M.stainlessDark, slowX - s * 0.045, y + ry, 0));
        }
        // Bottom door gibs riding inside sill groove
        for (const gz of [-pw * 0.34, pw * 0.34]) {
          slowGrp.add(makeBox(0.05, 0.14, 0.18, M.bronzeTrim, slowX, y + 0.04, gz));
        }
        // Slow Hanger Plate + Tall Relating-Sheave Mounting Ear (on stack side)
        const slowPlateX = slowTrackX - s * 0.02;
        slowGrp.add(makeBox(0.05, 0.96, pw - 0.1, M.stainlessDark, slowPlateX, y + 7.42, 0));
        const rsLocalZ = dir * (pw * 0.40);
        slowGrp.add(makeBox(0.05, 0.58, 0.42, M.stainlessDark, slowPlateX, y + 8.05, rsLocalZ));
        // 2× Hanger Rollers ON TOP of slow track + 2× Eccentric Up-Thrust Rollers BENEATH slow track
        const rollR = 0.135;
        const upR = 0.065;
        const slowRollers = [];
        const slowUpthrusts = [];
        for (const rz of [-pw * 0.32, pw * 0.32]) {
          const rGrp = new THREE.Group();
          rGrp.position.set(slowTrackX - s * 0.04, trackY + 0.06 + rollR, rz);
          rGrp.add(makeCyl(rollR, rollR, 0.07, M.stainless, 20, "x"));
          rGrp.add(makeBox(0.08, rollR * 1.4, 0.03, M.bronzeTrim, 0, 0, 0));
          rGrp.add(makeCyl(0.04, 0.04, 0.11, M.gunmetal, 10, "x"));
          slowGrp.add(rGrp);
          slowRollers.push(rGrp);

          const uGrp = new THREE.Group();
          uGrp.position.set(slowTrackX - s * 0.04, trackY - 0.06 - upR, rz);
          uGrp.add(makeCyl(upR, upR, 0.06, M.bronzeTrim, 14, "x"));
          slowGrp.add(uGrp);
          slowUpthrusts.push(uGrp);
        }
        // Rotating Brass 2:1 Relating Sheave mounted on the Slow Panel Hanger Ear!
        const rsR = 0.125;
        const rsY = y + 8.10;
        const rsX = slowPlateX - s * 0.08;
        const relSheave = new THREE.Group();
        relSheave.position.set(rsX, rsY, rsLocalZ);
        relSheave.add(makeCyl(rsR, rsR, 0.075, M.bronzeTrim, 22, "x"));
        relSheave.add(makeBox(0.09, rsR * 1.45, 0.03, M.gunmetal, 0, 0, 0));
        relSheave.add(makeCyl(0.035, 0.035, 0.12, M.stainless, 12, "x"));
        tagInspect(relSheave, "doorRelating");
        slowGrp.add(relSheave);
        tagInspect(slowGrp, "doorRollers");
        tagInspect(relSheave, "doorRelating");
        ent.add(slowGrp);

        // 3. Fast Panel + Hanger Plate + 2× Rollers + 2× Up-Thrusts + Gibs + Keeper + Twin Pickup Rollers + Lugs!
        const fastGrp = new THREE.Group();
        fastGrp.position.set(0, 0, fastZ);
        const fastX = wx - s * 0.47;
        fastGrp.add(makeBox(0.065, 7.05, pw, M.stainless, fastX, y + 3.58, 0));
        for (const ry of [1.8, 3.5, 5.2]) {
          fastGrp.add(makeBox(0.04, 0.06, pw - 0.12, M.stainlessDark, fastX - s * 0.045, y + ry, 0));
        }
        for (const gz of [-pw * 0.34, pw * 0.34]) {
          fastGrp.add(makeBox(0.05, 0.14, 0.18, M.bronzeTrim, fastX, y + 0.04, gz));
        }
        const fastPlateX = fastTrackX - s * 0.02;
        fastGrp.add(makeBox(0.05, 0.96, pw - 0.1, M.stainlessDark, fastPlateX, y + 7.42, 0));
        // Spirator Tensioner Ear on Fast Hanger
        const spEarLocalZ = dir * 0.22;
        fastGrp.add(makeBox(0.06, 0.56, 0.30, M.stainlessDark, fastPlateX, y + 8.05, spEarLocalZ));
        fastGrp.add(makeBox(0.10, 0.12, 0.12, M.brassGlow, fastPlateX - s * 0.06, y + 8.20, spEarLocalZ));
        // Relating-Cable Fast Drive Lug reaching back from Fast Hanger to lower relating cable plane!
        const relLugLocalZ = -dir * (pw * 0.32);
        const relLug = makeBox(Math.abs(fastPlateX - rsX) + 0.08, 0.11, 0.14, M.brassGlow, (fastPlateX + rsX) / 2, rsY - rsR, relLugLocalZ);
        tagInspect(relLug, "doorRelating");
        fastGrp.add(relLug);
        // 2× Hanger Rollers + 2× Up-Thrust Rollers on Fast Track
        const fastRollers = [];
        const fastUpthrusts = [];
        for (const rz of [-pw * 0.32, pw * 0.32]) {
          const rGrp = new THREE.Group();
          rGrp.position.set(fastTrackX - s * 0.04, trackY + 0.06 + rollR, rz);
          rGrp.add(makeCyl(rollR, rollR, 0.07, M.stainless, 20, "x"));
          rGrp.add(makeBox(0.08, rollR * 1.4, 0.03, M.brassGlow, 0, 0, 0));
          rGrp.add(makeCyl(0.04, 0.04, 0.11, M.gunmetal, 10, "x"));
          fastGrp.add(rGrp);
          fastRollers.push(rGrp);

          const uGrp = new THREE.Group();
          uGrp.position.set(fastTrackX - s * 0.04, trackY - 0.06 - upR, rz);
          uGrp.add(makeCyl(upR, upR, 0.06, M.bronzeTrim, 14, "x"));
          fastGrp.add(uGrp);
          fastUpthrusts.push(uGrp);
        }

        // Interlock Keeper Catch mounted on Fast Hanger (strike end)
        const keeperLocalZ = -dir * (pw * 0.42);
        const keeper = makeBox(0.14, 0.16, 0.18, M.stainless, fastPlateX - s * 0.08, y + 7.02, keeperLocalZ);
        tagInspect(keeper, "doorInterlock");
        fastGrp.add(keeper);

        // Twin Pickup Rollers + Pivoting Unlock Release Lever mounted on Fast Hanger (straddled by car clutch vanes!)
        const pickupGrp = new THREE.Group();
        const pickupLocalZ = dir * 0.14;
        pickupGrp.position.set(fastPlateX - s * 0.06, y + 6.38, pickupLocalZ);
        pickupGrp.add(makeBox(0.06, 0.42, 0.56, M.gunmetal, s * 0.04, 0, 0));
        // Fixed pickup roller
        const pickFixed = makeCyl(0.095, 0.095, 0.09, M.brassGlow, 16, "x", -s * 0.03, 0, dir * 0.14);
        // Pivoting unlock pickup roller on lever arm linked up toward interlock!
        const pickLever = new THREE.Group();
        pickLever.position.set(-s * 0.03, 0.24, -dir * 0.14);
        pickLever.add(makeBox(0.05, 0.34, 0.07, M.bronzeTrim, 0, -0.10, 0));
        pickLever.add(makeCyl(0.095, 0.095, 0.09, M.brassGlow, 16, "x", 0, -0.24, 0));
        pickupGrp.add(pickFixed, pickLever);
        tagInspect(pickupGrp, "doorClutch");
        fastGrp.add(pickupGrp);

        tagInspect(fastGrp, "doorRollers");
        tagInspect(relLug, "doorRelating");
        tagInspect(keeper, "doorInterlock");
        tagInspect(pickupGrp, "doorClutch");
        ent.add(fastGrp);

        // 4. Live Dynamic 2:1 Relating Cable Strands (Upper: Strike Anchor -> Slow Sheave; Lower: Slow Sheave -> Fast Lug!)
        const relAnchorZ = strikeStrutZ + dir * 0.16;
        const relAnchor = makeBox(0.12, 0.12, 0.14, M.brassGlow, rsX, rsY + rsR, relAnchorZ);
        const relUpCyl = makeCyl(0.018, 0.018, 1.0, M.brassGlow, 8, "z", rsX, rsY + rsR, 0);
        const relLoCyl = makeCyl(0.018, 0.018, 1.0, M.brassGlow, 8, "z", rsX, rsY - rsR, 0);
        relUpCyl.userData.noShadow = true;
        relLoCyl.userData.noShadow = true;
        tagInspect(relAnchor, "doorRelating");
        tagInspect(relUpCyl, "doorRelating");
        tagInspect(relLoCyl, "doorRelating");
        ent.add(relAnchor, relUpCyl, relLoCyl);

        // 5. Spirator Door Closer / Coiled Spring Tensioner Drum + Live Tensioner Cable!
        const spR = 0.22;
        const spY = y + 8.42;
        const spZ = strikeZ + dir * 0.12;
        const spX = fastPlateX - s * 0.08;
        const spirGrp = new THREE.Group();
        spirGrp.add(makeBox(0.24, 0.14, 0.18, M.gunmetal, (wx - s * 0.30 + spX) / 2, spY + spR + 0.06, spZ));
        const spirDrum = new THREE.Group();
        spirDrum.position.set(spX, spY, spZ);
        // Gunmetal drum rim + exposed coiled clock-spring face on hoistway side!
        spirDrum.add(makeCyl(spR, spR, 0.13, M.gunmetal, 24, "x"));
        const faceDisc = new THREE.Mesh(new THREE.CircleGeometry(spR * 0.92, 24), M.spiratorFace);
        faceDisc.position.x = -s * 0.068;
        faceDisc.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2;
        spirDrum.add(faceDisc);
        spirGrp.add(spirDrum);
        const spirCable = makeCyl(0.017, 0.017, 1.0, M.steelRope, 8, "z", spX, spY - spR, 0);
        spirCable.userData.noShadow = true;
        spirGrp.add(spirCable);
        tagInspect(spirGrp, "doorSpirator");
        ent.add(spirGrp);

        // 6. Interlock Assembly on Strike Strut (Pivoting Hook/Beak + Cutaway 110 VAC DS Electrical Contact Switch!)
        const ilX = fastPlateX - s * 0.09;
        const ilZ = strikeStrutZ + dir * 0.20;
        const ilGrp = new THREE.Group();
        ilGrp.position.set(ilX, y + 7.12, ilZ);
        // Cutaway housing
        ilGrp.add(makeBox(0.18, 0.52, 0.36, M.gunmetal, s * 0.04, 0, 0));
        // Pivoting Brass Interlock Hook (Beak) reaching out over the Keeper!
        const hookPivot = new THREE.Group();
        hookPivot.position.set(-s * 0.02, 0.12, 0);
        hookPivot.add(makeBox(0.07, 0.08, 0.34, M.brassGlow, 0, 0, dir * 0.15));
        hookPivot.add(makeBox(0.07, 0.20, 0.09, M.brassGlow, 0, -0.10, dir * 0.29)); // sloped nose catches keeper!
        ilGrp.add(hookPivot);
        // Cutaway 110 VAC DS Electrical Contact Switch (2 brass posts + moving contact bridge + live status LED!)
        ilGrp.add(makeCyl(0.025, 0.025, 0.08, M.brassGlow, 10, "x", -s * 0.04, -0.12, -0.08));
        ilGrp.add(makeCyl(0.025, 0.025, 0.08, M.brassGlow, 10, "x", -s * 0.04, -0.12, 0.08));
        const dsBridge = makeBox(0.06, 0.04, 0.22, M.copperCoil, -s * 0.06, -0.12, 0);
        const dsLedMat = M.ledGreen.clone();
        const dsLed = makeBox(0.08, 0.11, 0.24, dsLedMat, -s * 0.05, -0.22, 0);
        ilGrp.add(dsBridge, dsLed);
        tagInspect(ilGrp, "doorInterlock");
        ent.add(ilGrp);

        function updateDetail(open, unlock = null) {
          const u = unlock !== null ? Math.max(0, Math.min(1, unlock)) : (open > 0.01 ? Math.min(1, open * 5) : 0);
          const slowMove = strokeSlow * open * dir;
          const fastMove = strokeFast * open * dir;

          slowGrp.position.z = slowZ + slowMove;
          fastGrp.position.z = fastZ + fastMove;

          // Spin all 4 hanger rollers & 4 anti-lift up-thrust rollers proportionally to travel!
          const slowSpin = (slowMove / rollR);
          const fastSpin = (fastMove / rollR);
          for (const r of slowRollers) r.rotation.x = slowSpin;
          for (const uR of slowUpthrusts) uR.rotation.x = -(slowMove / upR);
          for (const r of fastRollers) r.rotation.x = fastSpin;
          for (const uR of fastUpthrusts) uR.rotation.x = -(fastMove / upR);

          // Spin 2:1 Relating Sheave & update exact upper/lower steel cable strands!
          relSheave.rotation.x = slowMove / rsR;
          const rsWorldZ = slowZ + rsLocalZ + slowMove;
          const lugWorldZ = fastZ + relLugLocalZ + fastMove;
          const upLen = Math.max(0.05, Math.abs(rsWorldZ - relAnchorZ));
          relUpCyl.scale.z = upLen;
          relUpCyl.position.z = (relAnchorZ + rsWorldZ) / 2;
          const loLen = Math.max(0.05, Math.abs(rsWorldZ - lugWorldZ));
          relLoCyl.scale.z = loLen;
          relLoCyl.position.z = (rsWorldZ + lugWorldZ) / 2;

          // Wind Spirator Spring Tensioner Drum & stretch live tension cable to Fast Hanger Ear!
          spirDrum.rotation.x = (fastMove / spR) * dir;
          const earWorldZ = fastZ + spEarLocalZ + fastMove;
          const spLen = Math.max(0.05, Math.abs(earWorldZ - spZ));
          spirCable.scale.z = spLen;
          spirCable.position.z = (spZ + earWorldZ) / 2;

          // Pickup roller lever lifts Interlock Hook off Keeper & breaks the 110 VAC DS Contact Switch!
          pickLever.rotation.x = -dir * u * 0.42;
          hookPivot.rotation.x = -dir * u * 0.62;
          dsBridge.position.y = -0.12 + u * 0.11;
          if (u > 0.25) {
            dsLedMat.color.setHex(0xff5a1f);
            dsLedMat.emissive.setHex(0xff3b10);
            dsLedMat.emissiveIntensity = 1.6;
          } else {
            dsLedMat.color.setHex(0x1fd16c);
            dsLedMat.emissive.setHex(0x12a854);
            dsLedMat.emissiveIntensity = 1.45;
          }

          lanternMat.emissiveIntensity = 0.24 + open * 2.2;
        }

        updateDetail(0, 0);
        animatedDoors.set(key, { setOpen: updateDetail });
      }

      targetParent.add(ent);
    }
  }

  for (const L of LEVELS) {
    if (L.id === "2" || L.id === "20" || L.id === "21") continue;
    frontGroup.add(makeBox(0.1, 0.95, 0.44, M.stainless, BANK.wallFront + 0.52, L.y + 3.85, BANK.callZ));
    frontGroup.add(makeCyl(0.05, 0.05, 0.06, M.brassGlow, 10, "x", BANK.wallFront + 0.58, L.y + 4.02, BANK.callZ));
    frontGroup.add(makeCyl(0.05, 0.05, 0.06, M.brassGlow, 10, "x", BANK.wallFront + 0.58, L.y + 3.7, BANK.callZ));
  }
  frontGroup.add(makeBox(0.12, 1.5, 1.05, M.stainless, BANK.wallFront + 0.52, 4.3, BANK.fireZ));
  frontGroup.add(makeBox(0.06, 0.24, 0.24, M.ledRed, BANK.wallFront + 0.58, 4.7, BANK.fireZ));

  return {
    group: root,
    frontGroup,
    rearGroup,
    setDoorOpen(car, level, side, open, unlock = null) {
      const h = animatedDoors.get(`${car}-${level}-${side}`);
      if (h) h.setOpen(open, unlock);
    },
    resetAllDoors() {
      for (const h of animatedDoors.values()) h.setOpen(0, 0);
    },
  };
}

// ── 9. Detailed Pits (Car 2 Deeper Basement Pit, Oil Buffers, Tail Sheave, 7LS, PES) ─
export function buildPits(M) {
  const root = new THREE.Group();
  const tailSheaves = [];

  for (const C of CARS) {
    const pit = new THREE.Group();
    const H = C.hoist;
    const K = C.cwt;
    const G = C.governor;
    const py = C.pitY;

    // Pit concrete sump slab & back lip
    pit.add(makeBox(H.x1 - H.x0 + 0.4, 0.75, H.z1 - H.z0 + 0.4, M.mrFloor, (H.x0 + H.x1) / 2, py - 0.38, (H.z0 + H.z1) / 2));

    // Car Oil Buffer (BFS) — heavy red-oxide cast cylinder, chrome piston, strike cap & switch
    pit.add(makeBox(1.15, 0.28, 1.15, M.gunmetal, C.xc, py + 0.14, C.zc));
    pit.add(makeCyl(0.36, 0.4, 2.35, M.oilBuffer, 20, "y", C.xc, py + 1.45, C.zc));
    pit.add(makeCyl(0.24, 0.24, 0.95, M.stainless, 18, "y", C.xc, py + 2.9, C.zc));
    pit.add(makeCyl(0.48, 0.48, 0.18, M.gunmetal, 20, "y", C.xc, py + 3.4, C.zc));
    pit.add(makeBox(0.22, 0.26, 0.24, M.brassGlow, C.xc + 0.46, py + 2.15, C.zc));

    // Counterweight Oil Buffer (CWBS)
    pit.add(makeBox(0.84, 0.24, 0.84, M.gunmetal, K.x, py + 0.12, K.z));
    pit.add(makeCyl(0.28, 0.3, 1.85, M.oilBuffer, 18, "y", K.x, py + 1.15, K.z));
    pit.add(makeCyl(0.18, 0.18, 0.65, M.stainless, 16, "y", K.x, py + 2.25, K.z));
    pit.add(makeBox(0.18, 0.22, 0.2, M.brassGlow, K.x + 0.36, py + 1.55, K.z));

    // Weighted Governor Tail (Tension) Sheave (SPINS WITH CAR!)
    const tsPivot = new THREE.Group();
    tsPivot.position.set(G.x, py + 1.65, G.z);
    tsPivot.add(new THREE.Mesh(new THREE.TorusGeometry(G.R * 0.92, 0.08, 10, 28), M.sheaveIron));
    tsPivot.add(makeBox(G.R * 1.7, 0.08, 0.08, M.gunmetal));
    tsPivot.add(makeBox(0.08, G.R * 1.7, 0.08, M.gunmetal));
    pit.add(tsPivot);
    tailSheaves.push(tsPivot);
    pit.add(makeBox(0.22, 2.2, 0.22, M.columnSteel, G.x, py + 1.1, G.z + 0.42));
    pit.add(makeBox(0.64, 0.72, 0.58, M.cwtIron, G.x, py + 0.95, G.z + 0.55));

    // PES Red Pit Stop Switch + 7LS Bottom Final Limit Switch
    pit.add(makeBox(0.18, 0.56, 0.38, M.ledRed, BANK.wallFront - 0.62, C.lowY - 2.0, H.z0 + 0.55));
    pit.add(makeBox(0.28, 0.44, 0.3, M.brassGlow, C.carRails[0].bx, C.lowY - 1.1, C.carRails[0].bz));

    // Steel Pit Access Ladder
    const ldH = C.lowY - py;
    pit.add(makeBox(0.08, ldH, 0.08, M.stainlessDark, BANK.wallFront - 0.58, py + ldH / 2, H.z1 - 0.35));
    pit.add(makeBox(0.08, ldH, 0.08, M.stainlessDark, BANK.wallFront - 0.58, py + ldH / 2, H.z1 - 1.55));
    for (let r = 0.9; r < ldH; r += 1.0) {
      pit.add(makeBox(0.05, 0.05, 1.2, M.stainless, BANK.wallFront - 0.58, py + r, H.z1 - 0.95));
    }

    root.add(pit);
  }

  tagInspect(root, "pit");
  return {
    group: root,
    tailSheaves,
    setAngle(carIdx, rad) {
      if (tailSheaves[carIdx]) tailSheaves[carIdx].rotation.z = rad;
    },
  };
}

// ── 10. 110 VAC Hardwired MVS Safety Chain Circuit Overlay ──────────────────
export function buildSafetyChainOverlay(M) {
  const g = new THREE.Group();
  const c3 = CARS[2];
  const pts = [
    new THREE.Vector3(MR.controllers[2].x - 0.8, MR.y + 3.6, c3.zc),
    new THREE.Vector3(c3.governor.x + 0.5, MR.y + 1.2, c3.governor.z),
    new THREE.Vector3(BANK.wallFront - 0.9, LEVEL_Y["19"] + 8.5, c3.zc),
    new THREE.Vector3(BANK.wallFront - 0.9, LEVEL_Y["13"] + 7.0, c3.front.z1 - 0.3),
    new THREE.Vector3(BANK.wallFront - 0.9, LEVEL_Y["1"] + 7.0, c3.front.z1 - 0.3),
    new THREE.Vector3(BANK.wallFront - 0.9, c3.pitY + 2.2, c3.zc),
    new THREE.Vector3(c3.xc, c3.pitY + 2.2, c3.zc),
  ];
  const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.05);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 120, 0.09, 8, false), M.safetyAmber);
  tube.userData.noShadow = true;
  g.add(tube);

  const pulses = [];
  for (let i = 0; i < 12; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), M.brassGlow);
    p.userData.noShadow = true;
    g.add(p);
    pulses.push(p);
  }
  g.visible = false;

  return {
    group: g,
    update(phase, intensity) {
      g.visible = intensity > 0.02;
      if (!g.visible) return;
      M.safetyAmber.opacity = Math.min(0.95, intensity);
      for (let i = 0; i < pulses.length; i++) {
        const u = (phase + i / pulses.length) % 1;
        pulses[i].position.copy(curve.getPointAt(u));
      }
    },
  };
}
