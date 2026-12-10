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

// Precision 3D Helical Compression Coil Spring (true TubeGeometry along 3D helix)
function makeHelicalSpring(radius, length, turns, wireR, mat, axis = "z", x = 0, y = 0, z = 0) {
  const pts = [];
  const samples = Math.max(36, Math.round(turns * 14));
  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    const ang = u * turns * Math.PI * 2;
    const ca = Math.cos(ang) * radius;
    const sa = Math.sin(ang) * radius;
    const ax = (u - 0.5) * length;
    if (axis === "z") pts.push(new THREE.Vector3(ca, sa, ax));
    else if (axis === "y") pts.push(new THREE.Vector3(ca, ax, sa));
    else pts.push(new THREE.Vector3(ax, ca, sa));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, samples, wireR, 7, false);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}

// Machined Flanged Cogged Timing Pulley (axis along X locally; twin flanges + 3D cog teeth + spoked hub)
function buildFlangedPulley(radius, width, teeth, matRim, matFlange, matSpoke, matHub) {
  const g = new THREE.Group();
  const innerR = radius - 0.012;
  g.add(makeCyl(innerR, innerR, width, matRim, 24, "x"));
  // Twin oversized steel belt-retaining side flanges
  const flR = radius + 0.024;
  g.add(makeCyl(flR, flR, 0.018, matFlange, 24, "x", -(width / 2 + 0.008), 0, 0));
  g.add(makeCyl(flR, flR, 0.018, matFlange, 24, "x", width / 2 + 0.008, 0, 0));
  // 3D radial cog teeth around pulley perimeter
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const tooth = makeBox(width * 0.94, 0.024, 0.022, matHub, 0, Math.cos(a) * radius, Math.sin(a) * radius);
    tooth.rotation.x = a;
    g.add(tooth);
  }
  // Spoked rotation cross & raised shaft boss + hex locknut
  g.add(makeBox(width + 0.044, radius * 1.48, 0.032, matSpoke, 0, 0, 0));
  g.add(makeBox(width + 0.044, 0.032, radius * 1.48, matSpoke, 0, 0, 0));
  g.add(makeCyl(radius * 0.34, radius * 0.34, width + 0.068, matFlange, 16, "x"));
  g.add(makeCyl(radius * 0.2, radius * 0.2, width + 0.1, matHub, 6, "x"));
  return g;
}

// Precision Grooved Polyurethane/Rubber-Tired Ball-Bearing Hanger Roller (axis along X locally)
function buildGroovedRoller(outerR, width, matTire, matHub, matSpoke, matAxle) {
  const g = new THREE.Group();
  // Twin outer tire rims + recessed center track groove
  const rimW = width * 0.34;
  g.add(makeCyl(outerR, outerR, rimW, matTire, 22, "x", -(width * 0.33), 0, 0));
  g.add(makeCyl(outerR, outerR, rimW, matTire, 22, "x", width * 0.33, 0, 0));
  g.add(makeCyl(outerR * 0.84, outerR * 0.84, width * 0.34, matTire, 22, "x", 0, 0, 0));
  // Machined steel bearing race & spoke rotation index bar
  g.add(makeCyl(outerR * 0.62, outerR * 0.62, width * 1.06, matHub, 18, "x"));
  g.add(makeBox(width * 1.16, outerR * 1.12, 0.024, matSpoke, 0, 0, 0));
  g.add(makeBox(width * 1.16, 0.024, outerR * 1.12, matSpoke, 0, 0, 0));
  // Hex axle bolt
  g.add(makeCyl(outerR * 0.28, outerR * 0.28, width * 1.45, matAxle, 6, "x"));
  return g;
}

// Timing belt run with unified Z-aligned UV mapping on ALL faces so belt cogs track physical travel identically from +X & -X!
function makeBeltRun(w, h, len, mat, x, y, z) {
  const geo = new THREE.BoxGeometry(w, h, len);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const pz = pos.getZ(i);
    const py = pos.getY(i);
    uv.setXY(i, (pz + len / 2) / len, (py + h / 2) / h);
  }
  uv.needsUpdate = true;
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}

// Solid 3D 180° Curved Toothed Timing Belt Wrap hugging drive or tensioner pulley with seamless scrolling UVs!
// Direction u=0->1 always follows the +(stackDir * beltTravel) direction:
//   isDrive=true:  bottom (-pi/2) -> outer (+stackDir) nose -> top (+pi/2)
//   isDrive=false: top (+pi/2) -> outer (-stackDir) nose -> bottom (-pi/2)
function makeBeltWrap(rInner, beltW, beltThick, stackDir, isDrive, mat) {
  const rOuter = rInner + beltThick;
  const segs = 20;
  const hx = beltW / 2;
  const positions = [];
  const uvs = [];
  const indices = [];

  function pushQuad(p0, p1, p2, p3, u0, u1, v0, v1) {
    const base = positions.length / 3;
    positions.push(...p0, ...p1, ...p2, ...p3);
    uvs.push(u0, v0, u1, v0, u1, v1, u0, v1);
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  for (let i = 0; i < segs; i++) {
    const u0 = i / segs;
    const u1 = (i + 1) / segs;
    const phi0 = isDrive ? -Math.PI / 2 + u0 * Math.PI : Math.PI / 2 - u0 * Math.PI;
    const phi1 = isDrive ? -Math.PI / 2 + u1 * Math.PI : Math.PI / 2 - u1 * Math.PI;
    const zSign = isDrive ? stackDir : -stackDir;

    const yo0 = rOuter * Math.sin(phi0), zo0 = zSign * rOuter * Math.cos(phi0);
    const yo1 = rOuter * Math.sin(phi1), zo1 = zSign * rOuter * Math.cos(phi1);
    const yi0 = rInner * Math.sin(phi0), zi0 = zSign * rInner * Math.cos(phi0);
    const yi1 = rInner * Math.sin(phi1), zi1 = zSign * rInner * Math.cos(phi1);

    // Outer back face of curved belt
    pushQuad([-hx, yo0, zo0], [-hx, yo1, zo1], [hx, yo1, zo1], [hx, yo0, zo0], u0, u1, 0, 1);
    // Inner toothed face of curved belt
    pushQuad([hx, yi0, zi0], [hx, yi1, zi1], [-hx, yi1, zi1], [-hx, yi0, zi0], u0, u1, 0, 1);
    // +X & -X visible belt edges (carrying molded cog profile + Kevlar brass stripe!)
    pushQuad([hx, yi0, zi0], [hx, yi1, zi1], [hx, yo1, zo1], [hx, yo0, zo0], u0, u1, 0, 1);
    pushQuad([-hx, yo0, zo0], [-hx, yo1, zo1], [-hx, yi1, zi1], [-hx, yi0, zi0], u0, u1, 0, 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

// Articulated 2D Linkage Tie-Bar positioned live between exact (y0, z0) and (y1, z1) clevis pins in an X plane
function makeLinkBar(thickX, thickY, mat, x = 0) {
  const geo = new THREE.BoxGeometry(thickX, thickY, 1.0);
  const m = new THREE.Mesh(geo, mat);
  m.position.x = x;
  return m;
}
function updateLinkBar(mesh, y0, z0, y1, z1) {
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.max(0.01, Math.hypot(dy, dz));
  mesh.scale.z = len;
  mesh.position.y = (y0 + y1) / 2;
  mesh.position.z = (z0 + z1) / 2;
  mesh.rotation.x = -Math.atan2(dy, dz);
}

// Crowned Machined Steel Hanger Track (lower flat anti-lift flange + crowned upper ridge + hex standoffs + rubber bumpers)
function buildCrownedTrack(length, matRail, matBracket, matRubber, x, y, zc, s, standoffs = 5) {
  const g = new THREE.Group();
  // Lower flat flange (up-thrust rollers ride cleanly beneath!)
  g.add(makeBox(0.085, 0.055, length, matRail, x, y - 0.025, zc));
  // Raised crowned upper running rail (grooved hanger rollers straddle cleanly on top!)
  g.add(makeBox(0.046, 0.068, length, matRail, x, y + 0.026, zc));
  // Bolted standoff spacers tying track back to header plate
  for (let i = 0; i < standoffs; i++) {
    const u = standoffs === 1 ? 0.5 : i / (standoffs - 1);
    const sz = zc - length * 0.44 + u * (length * 0.88);
    g.add(makeBox(0.11, 0.14, 0.11, matBracket, x + s * 0.065, y - 0.01, sz));
    g.add(makeCyl(0.024, 0.024, 0.05, matRail, 6, "x", x - s * 0.03, y - 0.02, sz));
  }
  // Cushioned rubber end-stop bumpers at strike & stack ends of track
  for (const end of [-1, 1]) {
    const bz = zc + end * (length / 2 - 0.05);
    g.add(makeBox(0.095, 0.17, 0.075, matBracket, x, y + 0.05, bz));
    g.add(makeBox(0.07, 0.12, 0.055, matRubber, x, y + 0.05, bz - end * 0.05));
  }
  return g;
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

  // Platform + front (and Car 3 rear) extruded car sills & toe-guard aprons (always solid!)
  const carSillGroup = new THREE.Group();
  carSillGroup.add(makeBox(carW, 0.45, carD, M.gunmetal, 0, -0.22, 0));
  const fSillLen = C.front.z1 - C.front.z0 + 0.4;
  const fSillZc = (C.front.z0 + C.front.z1) / 2 - C.zc;
  carSillGroup.add(makeBox(0.28, 0.1, fSillLen, M.sillAlum, carW / 2 - 0.08, 0.04, fSillZc));
  carSillGroup.add(makeBox(0.06, 2.35, C.front.z1 - C.front.z0, M.stainlessDark, carW / 2 - 0.04, -1.4, fSillZc));
  if (C.rear) {
    const rSillLen = C.rear.z1 - C.rear.z0 + 0.4;
    const rSillZc = (C.rear.z0 + C.rear.z1) / 2 - C.zc;
    carSillGroup.add(makeBox(0.28, 0.1, rSillLen, M.sillAlum, -carW / 2 + 0.08, 0.04, rSillZc));
    carSillGroup.add(makeBox(0.06, 2.35, C.rear.z1 - C.rear.z0, M.stainlessDark, -carW / 2 + 0.04, -1.4, rSillZc));
  }
  carGroup.add(carSillGroup);

  // Warm Architectural Cab Enclosure + Glowing Interior Ceiling Cove (grouped so backside macro shots can cleanly cutaway!)
  const cabShellGroup = new THREE.Group();
  const wallT = 0.14;
  cabShellGroup.add(makeBox(carW - 0.2, cabH, wallT, M.cabWallWarm, 0, cabH / 2, -carD / 2 + wallT / 2));
  cabShellGroup.add(makeBox(carW - 0.2, cabH, wallT, M.cabWallWarm, 0, cabH / 2, carD / 2 - wallT / 2));
  cabShellGroup.add(makeBox(carW, cabH, 0.05, M.stainlessDark, 0, cabH / 2, -carD / 2 - 0.02));
  cabShellGroup.add(makeBox(carW, cabH, 0.05, M.stainlessDark, 0, cabH / 2, carD / 2 + 0.02));

  // Front cab return walls & upper car-door transom backing plate positioned strictly BEHIND car tracks (x = carW/2 - 0.24)
  // so both 2-speed car doors (-0.16 inner slow & -0.06 outer fast) slide 100% clear with ZERO overlap!
  const fZ0Rel = C.front.z0 - C.zc;
  const fZ1Rel = C.front.z1 - C.zc;
  const fNorthRet = Math.max(0.05, fZ0Rel - (-carD / 2));
  const fSouthRet = Math.max(0.05, carD / 2 - fZ1Rel);
  if (fNorthRet > 0.08) {
    cabShellGroup.add(makeBox(0.07, cabH, fNorthRet, M.stainlessDark, carW / 2 - 0.24, cabH / 2, -carD / 2 + fNorthRet / 2));
  }
  if (fSouthRet > 0.08) {
    cabShellGroup.add(makeBox(0.07, cabH, fSouthRet, M.stainlessDark, carW / 2 - 0.24, cabH / 2, carD / 2 - fSouthRet / 2));
  }
  cabShellGroup.add(makeBox(0.07, cabH - 7.12, carD - 0.08, M.gunmetal, carW / 2 - 0.24, 7.12 + (cabH - 7.12) / 2, 0));

  if (!C.rear) {
    cabShellGroup.add(makeBox(wallT, cabH, carD, M.cabWallWarm, -carW / 2 + wallT / 2, cabH / 2, 0));
    cabShellGroup.add(makeBox(0.05, cabH, carD, M.stainlessDark, -carW / 2 - 0.02, cabH / 2, 0));
  } else {
    const rZ0Rel = C.rear.z0 - C.zc;
    const rZ1Rel = C.rear.z1 - C.zc;
    const rNorthRet = Math.max(0.05, rZ0Rel - (-carD / 2));
    const rSouthRet = Math.max(0.05, carD / 2 - rZ1Rel);
    if (rNorthRet > 0.08) {
      cabShellGroup.add(makeBox(0.07, cabH, rNorthRet, M.stainlessDark, -carW / 2 + 0.24, cabH / 2, -carD / 2 + rNorthRet / 2));
    }
    if (rSouthRet > 0.08) {
      cabShellGroup.add(makeBox(0.07, cabH, rSouthRet, M.stainlessDark, -carW / 2 + 0.24, cabH / 2, carD / 2 - rSouthRet / 2));
    }
    cabShellGroup.add(makeBox(0.07, cabH - 7.12, carD - 0.08, M.gunmetal, -carW / 2 + 0.24, 7.12 + (cabH - 7.12) / 2, 0));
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

  // ── Detailed Car-Top Otis AT400 110 VDC Door Opener + DOCB + Helical Tensioner +
  //    2-Speed Car Door Tracks/Relating/GS Switch + Articulated Scissor Clutch ──
  const frontDoorW = C.front.z1 - C.front.z0;
  const frontDoorZc = (C.front.z0 + C.front.z1) / 2 - C.zc;
  const pwF = frontDoorW / 2 + 0.08;
  const fStack = C.front.stack;
  const fSlowClosedZ = frontDoorZc + fStack * (pwF * 0.48);
  const fFastClosedZ = frontDoorZc - fStack * (pwF * 0.48);
  const fStrokeSlow = (pwF - 0.14) * 0.92;
  const fStrokeFast = fStrokeSlow * 2.0;

  function buildAT400Rig(sideSign, doorW, doorZc, stackDir, pw, fastClosedZ, slowClosedZ) {
    const rig = new THREE.Group();
    const isRear = sideSign < 0;
    const opX = sideSign * (carW / 2 - 0.28);
    const beamLen = doorW + pw + 0.56;
    const beamZc = doorZc + stackDir * (pw * 0.45);
    const headerY = cabH + 0.30; // 8.70 ft (cleanly above hall header top 8.68!)
    const pulleyY = headerY + 0.44; // 9.14 ft (gives 0.071 ft crisp daylight beneath lower belt run!)
    const pulleyR = 0.165;
    const tensPulleyR = pulleyR; // Matched pitch radius -> 100% tangent upper & lower belt runs!
    const beltX = opX + sideSign * 0.12;
    const motorZ = beamZc + stackDir * (beamLen * 0.37);
    const tensZ = beamZc - stackDir * (beamLen * 0.41);

    // 1. Extruded Steel AT400 Structural Header C-Channel + 3 Bolted Canopy Stanchion Gussets
    const chassisGrp = new THREE.Group();
    chassisGrp.add(makeBox(0.26, 0.18, beamLen, M.stainlessDark, opX, headerY, beamZc));
    chassisGrp.add(makeBox(0.30, 0.04, beamLen + 0.04, M.gunmetal, opX, headerY + 0.10, beamZc));
    chassisGrp.add(makeBox(0.30, 0.04, beamLen + 0.04, M.gunmetal, opX, headerY - 0.10, beamZc));
    // Linear guide rail rib along header for belt drive carriage (top at headerY + 0.17 = 8.87, clear of beltBot at 8.94!)
    chassisGrp.add(makeBox(0.06, 0.055, beamLen * 0.92, M.railSteel, beltX, headerY + 0.142, beamZc));
    for (const u of [-0.40, 0.0, 0.40]) {
      const sz = beamZc + u * beamLen;
      chassisGrp.add(makeBox(0.24, 0.20, 0.14, M.gunmetal, opX - sideSign * 0.06, cabH + 0.20, sz));
      chassisGrp.add(makeBox(0.36, 0.04, 0.22, M.columnSteel, opX - sideSign * 0.08, cabH + 0.11, sz));
      chassisGrp.add(makeCyl(0.022, 0.022, 0.07, M.stainless, 6, "y", opX - sideSign * 0.16, cabH + 0.14, sz));
    }
    rig.add(chassisGrp);

    // 2. Otis AT400 Electronic Controller / Inverter Box (DOCB front / RDOCB rear)
    const docbGrp = new THREE.Group();
    const docbX = opX - sideSign * 0.68;
    const docbZ = beamZc - stackDir * 0.42;
    const docbY = cabH + 0.62;
    docbGrp.position.set(docbX, docbY, docbZ);
    // Bolted steel mounting feet + brushed aluminum heatsink backplate + chassis
    docbGrp.add(makeBox(0.42, 0.05, 1.04, M.gunmetal, 0, -0.34, 0));
    docbGrp.add(makeBox(0.34, 0.62, 0.96, M.gunmetal, 0, 0, 0));
    for (let f = -4; f <= 4; f++) {
      docbGrp.add(makeBox(0.06, 0.56, 0.035, M.stainlessDark, -sideSign * 0.19, 0, f * 0.095));
    }
    // Crisp Otis AT400 DOCB / RDOCB procedural faceplate facing outward (+sideSign)
    const facePlane = new THREE.Mesh(new THREE.PlaneGeometry(0.90, 0.56), isRear ? M.rdocbFace : M.docbFace);
    facePlane.position.set(sideSign * 0.175, 0, 0);
    facePlane.rotation.y = sideSign > 0 ? Math.PI / 2 : -Math.PI / 2;
    docbGrp.add(facePlane);
    // Live diagnostic LEDs: PWR (green), RUN (cyan when belt active), DOL (amber at full open)
    const pwrLed = makeBox(0.03, 0.045, 0.045, M.ledGreen, sideSign * 0.18, -0.18, -stackDir * 0.30);
    const runLedMat = M.cyanGlow.clone();
    runLedMat.emissiveIntensity = 0.25;
    const runLed = makeBox(0.03, 0.045, 0.045, runLedMat, sideSign * 0.18, -0.18, -stackDir * 0.15);
    const dolLedMat = M.brassGlow.clone();
    dolLedMat.emissiveIntensity = 0.2;
    const dolLed = makeBox(0.03, 0.045, 0.045, dolLedMat, sideSign * 0.18, -0.18, 0);
    docbGrp.add(pwrLed, runLed, dolLed);
    // Multi-pin terminal plug block on bottom edge
    docbGrp.add(makeBox(0.14, 0.09, 0.42, M.phenolic, sideSign * 0.12, -0.31, stackDir * 0.18));

    // 3. Otis AT400 110 VDC Drive Motor + Cast-Iron Right-Angle Gearbox + Rear Optical Encoder Cap
    const motorGrp = new THREE.Group();
    const motX = opX - sideSign * 0.30;
    motorGrp.position.set(motX, pulleyY, motorZ);
    // Bolted steel mounting pedestal & gusset bracket seated solidly on AT400 header
    motorGrp.add(makeBox(0.46, 0.12, 0.72, M.columnSteel, 0, -0.38, 0));
    motorGrp.add(makeBox(0.44, 0.12, 0.58, M.gunmetal, 0, -0.26, 0));
    // Cast-iron right-angle worm/planetary reduction gearbox housing + flange bolts
    motorGrp.add(makeBox(0.44, 0.46, 0.54, M.otisBlueDark, 0, 0.02, 0));
    motorGrp.add(makeCyl(0.18, 0.18, 0.48, M.gunmetal, 18, "x", sideSign * 0.08, 0, 0));
    motorGrp.add(makeCyl(0.075, 0.075, 0.48, M.stainless, 14, "x", sideSign * 0.24, 0, 0)); // Drive shaft collar out to pulley
    motorGrp.add(makeCyl(0.04, 0.04, 0.05, M.brassMachined, 6, "z", 0, -0.10, stackDir * 0.28)); // Gearbox oil plug
    // Ribbed Otis Blue 110 VDC Drive Motor Barrel + 7 radial cooling ribs + Rear Optical Encoder Cap
    const barrelZ = -stackDir * 0.52;
    motorGrp.add(makeCyl(0.22, 0.22, 0.68, M.otisBlue, 22, "z", -sideSign * 0.06, 0.02, barrelZ));
    for (let f = -3; f <= 3; f++) {
      motorGrp.add(makeCyl(0.242, 0.242, 0.025, M.otisBlueDark, 20, "z", -sideSign * 0.06, 0.02, barrelZ + f * 0.086));
    }
    // Rear brushed-aluminum closed-loop optical shaft encoder housing + brass cable gland
    motorGrp.add(makeCyl(0.15, 0.17, 0.15, M.stainless, 18, "z", -sideSign * 0.06, 0.02, barrelZ - stackDir * 0.40));
    motorGrp.add(makeCyl(0.042, 0.042, 0.085, M.brassMachined, 10, "z", -sideSign * 0.06, 0.02, barrelZ - stackDir * 0.50));
    // Cast motor junction box atop barrel
    motorGrp.add(makeBox(0.22, 0.16, 0.26, M.gunmetal, -sideSign * 0.06, 0.28, barrelZ + stackDir * 0.08));
    rig.add(motorGrp);

    // Curved Flexible Armored Conduit linking DOCB Controller Box -> AT400 Motor Junction Box!
    const condCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(docbX, docbY + 0.30, docbZ + stackDir * 0.35),
      new THREE.Vector3((docbX + motX) / 2 - sideSign * 0.15, docbY + 0.50, (docbZ + motorZ) / 2),
      new THREE.Vector3(motX - sideSign * 0.06, pulleyY + 0.32, motorZ + barrelZ + stackDir * 0.08),
    ]);
    const conduit = new THREE.Mesh(new THREE.TubeGeometry(condCurve, 22, 0.026, 8, false), M.stainlessDark);

    // 4. Machined Flanged Cogged Drive Timing Pulley (12 3D teeth + twin steel retaining flanges + spoked hub!)
    const drivePulley = buildFlangedPulley(pulleyR, 0.12, 12, M.sheaveIron, M.stainless, M.brassMachined, M.gunmetal);
    drivePulley.position.set(beltX, pulleyY, motorZ);
    rig.add(drivePulley);

    // 5. Precision Spring-Loaded Belt Tensioner Assembly (inboard U-channel housing + slide carriage +
    //    security lock bolt + threaded leadscrew + 3D HELICAL COIL SPRING + Matched Flanged Idler Pulley!)
    const tensGrp = new THREE.Group();
    tensGrp.position.set(beltX, pulleyY, tensZ);
    // Vertical support riser tying tensioner U-channel solidly down to AT400 header beam
    tensGrp.add(makeBox(0.18, 0.24, 0.44, M.columnSteel, -sideSign * 0.07, -0.26, -stackDir * 0.28));
    // Fixed U-channel mounting bracket bolted to strike end of header (offset cleanly behind pulley face)
    tensGrp.add(makeBox(0.18, 0.30, 0.09, M.columnSteel, -sideSign * 0.08, 0, -stackDir * 0.48));
    tensGrp.add(makeBox(0.16, 0.045, 0.48, M.gunmetal, -sideSign * 0.08, 0.135, -stackDir * 0.25));
    tensGrp.add(makeBox(0.16, 0.045, 0.48, M.gunmetal, -sideSign * 0.08, -0.135, -stackDir * 0.25));
    // Sliding machined tensioner carriage block + hex security lock bolt (sits behind pulley so pulley face is 100% open!)
    tensGrp.add(makeBox(0.13, 0.18, 0.16, M.stainlessDark, -sideSign * 0.08, 0, -stackDir * 0.06));
    tensGrp.add(makeCyl(0.032, 0.032, 0.07, M.stainless, 6, "x", -sideSign * 0.15, 0.06, -stackDir * 0.07));
    // Threaded stainless tension adjusting leadscrew + brass adjusting nut + stainless jam locknut
    tensGrp.add(makeCyl(0.022, 0.022, 0.64, M.stainless, 10, "z", -sideSign * 0.08, 0, -stackDir * 0.38));
    tensGrp.add(makeCyl(0.046, 0.046, 0.05, M.brassMachined, 6, "z", -sideSign * 0.08, 0, -stackDir * 0.56));
    tensGrp.add(makeCyl(0.042, 0.042, 0.04, M.stainless, 6, "z", -sideSign * 0.08, 0, -stackDir * 0.64));
    // TRUE 3D Helical Compression Spring seated around leadscrew between endplate and sliding carriage!
    tensGrp.add(makeHelicalSpring(0.058, 0.29, 6.5, 0.013, M.brassGlow, "z", -sideSign * 0.08, 0, -stackDir * 0.30));
    // Matched-radius Flanged Grooved Idler Pulley on sealed bearing axle
    const tensPulley = buildFlangedPulley(tensPulleyR, 0.12, 12, M.sheaveIron, M.stainless, M.brassGlow, M.gunmetal);
    tensGrp.add(tensPulley);
    rig.add(tensGrp);

    // 6. Seamless Continuous Closed-Loop Toothed Timing Belt (Opposite-scrolling unified-UV runs +
    //    TRUE 3D Solid Textured 180° Curved Toothed Belt Wraps around BOTH matched pulleys!)
    const beltSpan = Math.abs(motorZ - tensZ);
    const beltMidZ = (motorZ + tensZ) / 2;
    const beltPitchDensity = 2.4;
    const beltRepeat = Math.max(4, Math.round(beltSpan * beltPitchDensity));
    const beltMatTop = M.toothedBelt.clone();
    beltMatTop.map = M.toothedBelt.map.clone();
    beltMatTop.map.repeat.set(beltRepeat, 1);
    beltMatTop.map.needsUpdate = true;

    const beltMatBot = M.toothedBelt.clone();
    beltMatBot.map = M.toothedBelt.map.clone();
    beltMatBot.map.repeat.set(beltRepeat, 1);
    beltMatBot.map.needsUpdate = true;

    const beltThick = 0.034;
    const beltW = 0.095;
    const beltTopY = pulleyY + pulleyR + beltThick * 0.5;
    const beltBotY = pulleyY - pulleyR - beltThick * 0.5;
    const beltTop = makeBeltRun(beltW, beltThick, beltSpan, beltMatTop, beltX, beltTopY, beltMidZ);
    const beltBot = makeBeltRun(beltW, beltThick, beltSpan, beltMatBot, beltX, beltBotY, beltMidZ);

    const wrapArcLen = Math.PI * (pulleyR + beltThick * 0.5);
    const wrapRepeat = Math.max(1.2, wrapArcLen * beltPitchDensity);
    const wrapMatDrive = M.toothedBelt.clone();
    wrapMatDrive.map = M.toothedBelt.map.clone();
    wrapMatDrive.map.repeat.set(wrapRepeat, 1);
    wrapMatDrive.map.needsUpdate = true;
    const wrapDrive = makeBeltWrap(pulleyR, beltW, beltThick, stackDir, true, wrapMatDrive);
    wrapDrive.position.set(beltX, pulleyY, motorZ);

    const wrapMatTens = M.toothedBelt.clone();
    wrapMatTens.map = M.toothedBelt.map.clone();
    wrapMatTens.map.repeat.set(wrapRepeat, 1);
    wrapMatTens.map.needsUpdate = true;
    const wrapTens = makeBeltWrap(tensPulleyR, beltW, beltThick, stackDir, false, wrapMatTens);
    wrapTens.position.set(beltX, pulleyY, tensZ);

    rig.add(beltTop, beltBot, wrapDrive, wrapTens);

    // 7. Door Open Limit (DOL, Terms 50-51 / 52) & Door Close Limit (DCL) Roller-Arm Microswitches
    //    Mounted inboard beside the linear guide carriage track (strictly BELOW lower belt run — ZERO belt collision!)
    const limitGrp = new THREE.Group();
    const fastStrokeMax = (pw - 0.14) * 0.92 * 2.0;
    const clampClosedZ = fastClosedZ + stackDir * 0.15;
    const dclZ = clampClosedZ - stackDir * 0.22;
    const dolZ = clampClosedZ + stackDir * (fastStrokeMax + 0.22);

    function makeLimitSwitch(zPos, isOpenEnd) {
      const sw = new THREE.Group();
      sw.position.set(beltX - sideSign * 0.12, headerY + 0.14, zPos);
      sw.add(makeBox(0.09, 0.10, 0.14, M.gunmetal, 0, 0, 0));
      const armPivot = new THREE.Group();
      armPivot.position.set(sideSign * 0.03, 0.02, isOpenEnd ? -stackDir * 0.05 : stackDir * 0.05);
      // Horizontal roller arm reaching out toward carriage cam striker dog (stays at y = headerY + 0.16, clear of beltBot at +0.24!)
      armPivot.add(makeBox(0.085, 0.022, 0.022, M.stainless, sideSign * 0.04, 0, 0));
      armPivot.add(makeCyl(0.024, 0.024, 0.032, M.brassMachined, 12, "y", sideSign * 0.085, 0, 0));
      sw.add(armPivot);
      const ledMat = M.ledGreen.clone();
      sw.add(makeBox(0.022, 0.034, 0.034, ledMat, -sideSign * 0.05, 0, 0));
      limitGrp.add(sw);
      return { armPivot, ledMat };
    }
    const dclSw = makeLimitSwitch(dclZ, false);
    const dolSw = makeLimitSwitch(dolZ, true);
    rig.add(limitGrp);

    // 8. Toothed Belt Drive Clamp Carriage + Linear Guide Shoe + Cam Striker + Stepped Coupler Drive Arm!
    //    Moves through a real ~1.2" lost-motion stroke to actuate the Scissor Clutch BEFORE dragging the door!
    const clampGrp = new THREE.Group();
    clampGrp.position.set(beltX, 0, clampClosedZ);
    // Split bronze toothed belt clamp gripping lower belt run cleanly in free air with 4 stainless hex bolts
    clampGrp.add(makeBox(0.15, 0.14, 0.30, M.brassMachined, 0, beltBotY, 0));
    clampGrp.add(makeBox(0.17, 0.045, 0.28, M.gunmetal, 0, beltBotY - 0.08, 0));
    for (const bz of [-0.09, 0.09]) {
      clampGrp.add(makeCyl(0.017, 0.017, 0.19, M.stainless, 6, "x", 0, beltBotY + 0.028, bz));
      clampGrp.add(makeCyl(0.017, 0.017, 0.19, M.stainless, 6, "x", 0, beltBotY - 0.028, bz));
    }
    // Vertical steel carriage web tying belt clamp down onto linear guide shoe (headerY + 0.142) + DCL/DOL cam striker
    clampGrp.add(makeBox(0.11, beltBotY - (headerY + 0.142), 0.18, M.stainlessDark, 0, (beltBotY + headerY + 0.142) / 2, 0));
    clampGrp.add(makeBox(0.14, 0.095, 0.28, M.gunmetal, 0, headerY + 0.142, 0));
    clampGrp.add(makeBox(0.07, 0.045, 0.22, M.brassMachined, -sideSign * 0.07, headerY + 0.145, 0)); // DCL/DOL cam striker
    // Machined drive yoke stepping cleanly to car-door coupler plane
    clampGrp.add(makeBox(0.24, 0.07, 0.12, M.stainless, sideSign * 0.11, headerY - 0.02, 0));
    rig.add(clampGrp);

    // Compact Stepped Gunmetal & Brass Lost-Motion Clutch Coupler Linkage (belt yoke -> turnbuckle -> clutch cam slider!)
    const pushrodX = sideSign * (carW / 2 + 0.005);
    const clutchPushrod = makeLinkBar(0.026, 0.026, M.gunmetal, pushrodX);
    const pushrodTopClevis = makeCyl(0.030, 0.030, 0.072, M.brassMachined, 12, "x", pushrodX, headerY - 0.02, clampClosedZ);
    const pushrodTurnbuckle = makeCyl(0.024, 0.024, 0.16, M.brassMachined, 6, "y", pushrodX, (headerY + 6.92) / 2, clampClosedZ);
    rig.add(clutchPushrod, pushrodTopClevis, pushrodTurnbuckle);

    // 9. Complete 2-Speed Car-Door Tracks, Hangers, 4× Grooved Rollers, 4× Up-Thrusts,
    //    Car-Door 2:1 V-Grooved Relating Cable & Sheave, Car Gate Switch (GS/RGS), Clutch Mount Plate & Roof DOCB!
    //    AUTHENTIC 2-SPEED STACKING: Car FAST panel is OUTER (hoistway-side, carW/2 - 0.06) so the Clutch bolts
    //    directly onto the Fast door leaf and NEVER passes through the Slow door leaf (inner cab-side, carW/2 - 0.16)!
    const carDoorHardware = new THREE.Group();
    carDoorHardware.add(docbGrp, conduit);
    const carTrackY = 7.56;
    const carFastTrackX = sideSign * (carW / 2 - 0.06); // OUTER (hoistway-side) — carries Clutch!
    const carSlowTrackX = sideSign * (carW / 2 - 0.16); // INNER (cab-side) — telescopes cleanly behind Fast leaf!
    carDoorHardware.add(buildCrownedTrack(beamLen, M.railSteel, M.gunmetal, M.rubberTire, carFastTrackX, carTrackY, beamZc, -sideSign, 5));
    carDoorHardware.add(buildCrownedTrack(beamLen, M.railSteel, M.gunmetal, M.rubberTire, carSlowTrackX, carTrackY, beamZc, -sideSign, 5));

    // Car Fast Hanger Plate (OUTER) + 2× Grooved Rollers + 2× Up-Thrusts + GS Striker Blade + Clutch Backing Mount + Car 2:1 Lug
    const carRollR = 0.115;
    const carUpR = 0.055;
    const carFastHanger = new THREE.Group();
    carFastHanger.position.set(0, 0, fastClosedZ);
    carFastHanger.add(makeBox(0.042, 0.72, pw - 0.12, M.stainlessDark, carFastTrackX - sideSign * 0.042, 7.36, 0));
    // Machined clutch mounting bracket & upper hanger coupler yoke bolted directly onto Fast car leaf (Stage 06 grounding!)
    carFastHanger.add(makeBox(0.048, 1.32, 0.78, M.stainlessDark, sideSign * (carW / 2 - 0.015), 6.36, stackDir * 0.15));
    carFastHanger.add(makeBox(0.085, 0.14, 0.24, M.gunmetal, sideSign * (carW / 2 - 0.025), 7.82, stackDir * 0.15));
    const carFastRollers = [];
    const carFastUps = [];
    for (const rz of [-pw * 0.32, pw * 0.32]) {
      const r = buildGroovedRoller(carRollR, 0.065, M.rubberTire, M.stainless, M.brassMachined, M.gunmetal);
      r.position.set(carFastTrackX, carTrackY + 0.055 + carRollR, rz);
      carFastHanger.add(r);
      carFastRollers.push(r);
      const u = makeCyl(carUpR, carUpR, 0.055, M.rubberTire, 14, "x", carFastTrackX, carTrackY - 0.055 - carUpR, rz);
      carFastHanger.add(u);
      carFastHanger.add(makeCyl(carUpR * 0.56, carUpR * 0.56, 0.072, M.brassMachined, 6, "x", carFastTrackX, carTrackY - 0.055 - carUpR, rz));
      carFastUps.push(u);
    }
    // Car Gate Switch (GS / RGS) insulated contact blade bolted to strike end of Car Fast Hanger
    const gsBladeLocalZ = -stackDir * (pw * 0.42);
    carFastHanger.add(makeBox(0.06, 0.09, 0.14, M.phenolic, carFastTrackX - sideSign * 0.06, 8.02, gsBladeLocalZ));
    carFastHanger.add(makeBox(0.05, 0.04, 0.16, M.copperCoil, carFastTrackX - sideSign * 0.07, 8.06, gsBladeLocalZ - stackDir * 0.06));
    // Car-Door 2:1 Relating Fast Drive Lug + solid vertical ear
    const cRelLugZ = -stackDir * (pw * 0.30);
    const cRelX = sideSign * (carW / 2 - 0.11);
    const cRelY = 8.06;
    const cRelR = 0.095;
    carFastHanger.add(makeBox(0.042, 0.46, 0.20, M.stainlessDark, carFastTrackX - sideSign * 0.042, 7.82, cRelLugZ));
    carFastHanger.add(makeBox(0.11, 0.08, 0.11, M.brassMachined, cRelX, cRelY - cRelR, cRelLugZ));
    carDoorHardware.add(carFastHanger);

    // Car Slow Hanger Plate (INNER cab-side) + 2× Rollers + 2× Up-Thrusts + V-Grooved Car 2:1 Sheave w/ 180° Rope Wrap
    const carSlowHanger = new THREE.Group();
    carSlowHanger.position.set(0, 0, slowClosedZ);
    carSlowHanger.add(makeBox(0.042, 0.72, pw - 0.12, M.stainlessDark, carSlowTrackX - sideSign * 0.042, 7.36, 0));
    const carSlowRollers = [];
    const carSlowUps = [];
    for (const rz of [-pw * 0.32, pw * 0.32]) {
      const r = buildGroovedRoller(carRollR, 0.065, M.rubberTire, M.stainless, M.bronzeTrim, M.gunmetal);
      r.position.set(carSlowTrackX, carTrackY + 0.055 + carRollR, rz);
      carSlowHanger.add(r);
      carSlowRollers.push(r);
      const u = makeCyl(carUpR, carUpR, 0.055, M.rubberTire, 14, "x", carSlowTrackX, carTrackY - 0.055 - carUpR, rz);
      carSlowHanger.add(u);
      carSlowHanger.add(makeCyl(carUpR * 0.56, carUpR * 0.56, 0.072, M.bronzeTrim, 6, "x", carSlowTrackX, carTrackY - 0.055 - carUpR, rz));
      carSlowUps.push(u);
    }
    const cRsLocalZ = stackDir * (pw * 0.38);
    carSlowHanger.add(makeBox(0.045, 0.48, 0.28, M.stainlessDark, carSlowTrackX + sideSign * 0.03, 7.94, cRsLocalZ));
    const carRelSheaveGrp = new THREE.Group();
    carRelSheaveGrp.position.set(cRelX, cRelY, cRsLocalZ);
    const carRelSheave = new THREE.Group();
    carRelSheave.add(makeCyl(cRelR, cRelR, 0.02, M.brassMachined, 22, "x", -0.022, 0, 0));
    carRelSheave.add(makeCyl(cRelR, cRelR, 0.02, M.brassMachined, 22, "x", 0.022, 0, 0));
    carRelSheave.add(makeCyl(cRelR * 0.80, cRelR * 0.80, 0.03, M.bronzeTrim, 22, "x", 0, 0, 0));
    carRelSheave.add(makeBox(0.075, cRelR * 1.45, 0.022, M.gunmetal, 0, 0, 0));
    carRelSheave.add(makeBox(0.075, 0.022, cRelR * 1.45, M.gunmetal, 0, 0, 0));
    carRelSheave.add(makeCyl(0.028, 0.028, 0.095, M.stainless, 6, "x"));
    carRelSheaveGrp.add(carRelSheave);
    const cRelWrapGeo = new THREE.TorusGeometry(cRelR * 0.94, 0.013, 8, 20, Math.PI);
    cRelWrapGeo.rotateZ(-Math.PI / 2);
    cRelWrapGeo.rotateY(stackDir > 0 ? -Math.PI / 2 : Math.PI / 2);
    carRelSheaveGrp.add(new THREE.Mesh(cRelWrapGeo, M.steelRope));
    carRelSheaveGrp.add(makeCyl(0.014, 0.014, 0.09, M.stainless, 8, "x", 0, 0, stackDir * (cRelR + 0.028)));
    carSlowHanger.add(carRelSheaveGrp);
    carDoorHardware.add(carSlowHanger);

    // Car-Door 2:1 Relating Cable Strands + Strike Anchor
    const cRelAnchorZ = doorZc - stackDir * (doorW / 2 + 0.12);
    carDoorHardware.add(makeBox(0.09, 0.09, 0.10, M.brassMachined, cRelX, cRelY + cRelR, cRelAnchorZ));
    const cRelUp = makeCyl(0.013, 0.013, 1.0, M.steelRope, 6, "z", cRelX, cRelY + cRelR, 0);
    const cRelLo = makeCyl(0.013, 0.013, 1.0, M.steelRope, 6, "z", cRelX, cRelY - cRelR, 0);
    cRelUp.userData.noShadow = true;
    cRelLo.userData.noShadow = true;
    carDoorHardware.add(cRelUp, cRelLo);

    // Car Gate Switch (GS / RGS, Terms 97-98 / 99-100) Stationary Switch Block at strike end
    const gsBox = new THREE.Group();
    const gsZ = fastClosedZ + gsBladeLocalZ - stackDir * 0.12;
    gsBox.position.set(carFastTrackX - sideSign * 0.07, 8.06, gsZ);
    gsBox.add(makeBox(0.14, 0.22, 0.22, M.phenolic, 0, 0, 0));
    gsBox.add(makeBox(0.08, 0.04, 0.12, M.brassMachined, 0, 0.03, stackDir * 0.07));
    gsBox.add(makeBox(0.08, 0.04, 0.12, M.brassMachined, 0, -0.03, stackDir * 0.07));
    const gsLedMat = M.ledGreen.clone();
    gsBox.add(makeBox(0.04, 0.06, 0.10, gsLedMat, sideSign * 0.08, 0, 0));
    carDoorHardware.add(gsBox);
    rig.add(carDoorHardware);

    // 10. Articulated Scissor-Linkage Expanding/Clamping Car-Door Clutch (Open Cutaway Frame!)
    //     Sits centered dead-on the Hall Pickup Rollers (clutchClosedZ = fastClosedZ + stackDir * 0.15, y = 6.36).
    //     Features: 4 articulated parallelogram scissor link bars on 8 stainless clevis pins,
    //     central lost-motion cam slide block, 3D helical return spring, and twin bevelled cyan clutch vanes
    //     with 30° upper & lower lead-in ramps so the vanes never snag at 500 FPM!
    const clutchGrp = new THREE.Group();
    const clutchY = 6.36;
    const clutchClosedZ = fastClosedZ + stackDir * 0.15;
    clutchGrp.position.set(sideSign * (carW / 2 + 0.035), clutchY, clutchClosedZ);

    // Open upper & lower machined guide tracks (ZERO solid center plate occluding pickup rollers!)
    clutchGrp.add(makeBox(0.07, 0.075, 0.72, M.gunmetal, -sideSign * 0.01, 0.56, 0));
    clutchGrp.add(makeBox(0.07, 0.075, 0.72, M.gunmetal, -sideSign * 0.01, -0.56, 0));
    // Central lost-motion actuator cam slider + 3D helical clutch return spring
    const camSlider = new THREE.Group();
    camSlider.add(makeBox(0.09, 0.14, 0.12, M.brassMachined, -sideSign * 0.01, 0.56, 0));
    camSlider.add(makeCyl(0.028, 0.028, 0.11, M.stainless, 10, "x", -sideSign * 0.01, 0.56, 0));
    clutchGrp.add(camSlider);
    clutchGrp.add(makeHelicalSpring(0.028, 0.18, 5, 0.008, M.springSteel, "z", -sideSign * 0.01, 0.45, stackDir * 0.16));

    // Twin Bevelled Cyan-Edged Steel Clutch Vanes with 30° upper/lower lead-in ramps!
    function makeClutchVane() {
      const vg = new THREE.Group();
      // Bold vivid cyan vertical skate blade (clearly visible from BOTH inside shaft -X and exterior +X!)
      vg.add(makeBox(0.115, 1.02, 0.060, M.cyanGlow, sideSign * 0.015, 0, 0));
      // Slim recessed brushed stainless structural spine (narrower than cyan blade so it never occludes it!)
      vg.add(makeBox(0.036, 1.04, 0.028, M.stainless, -sideSign * 0.028, 0, 0));
      // 30° Tapered upper & lower lead-in ramps (prevent snagging hall rollers during 500 FPM travel!)
      const topRamp = makeBox(0.105, 0.16, 0.056, M.cyanGlow, sideSign * 0.008, 0.56, 0);
      topRamp.rotation.z = sideSign * 0.34;
      const botRamp = makeBox(0.105, 0.16, 0.056, M.cyanGlow, sideSign * 0.008, -0.56, 0);
      botRamp.rotation.z = -sideSign * 0.34;
      vg.add(topRamp, botRamp);
      // Upper & lower machined brass scissor clevis pins
      vg.add(makeCyl(0.026, 0.026, 0.12, M.brassMachined, 10, "x", -sideSign * 0.015, 0.44, 0));
      vg.add(makeCyl(0.026, 0.026, 0.12, M.brassMachined, 10, "x", -sideSign * 0.015, -0.44, 0));
      return vg;
    }
    const vaneA = makeClutchVane(); // -stackDir (Unlock Pickup Roller side!)
    const vaneB = makeClutchVane(); // +stackDir (Fixed Pickup Roller side!)
    clutchGrp.add(vaneA, vaneB);

    // 4 Articulated Parallelogram Scissor Link Bars connecting central guide pivots to Vanes A & B!
    const scLinkX = -sideSign * 0.02;
    const scUpperA = makeLinkBar(0.032, 0.042, M.brassMachined, scLinkX);
    const scUpperB = makeLinkBar(0.032, 0.042, M.brassMachined, scLinkX);
    const scLowerA = makeLinkBar(0.032, 0.042, M.brassMachined, scLinkX);
    const scLowerB = makeLinkBar(0.032, 0.042, M.brassMachined, scLinkX);
    // Center lower pivot pin
    clutchGrp.add(makeCyl(0.028, 0.028, 0.11, M.stainless, 10, "x", scLinkX, -0.56, 0));
    clutchGrp.add(scUpperA, scUpperB, scLowerA, scLowerB);
    rig.add(clutchGrp);

    // Granular Click-to-Inspect Tags for every door opener sub-assembly
    tagInspect(chassisGrp, "at400Opener");
    tagInspect(docbGrp, "at400Opener");
    tagInspect(motorGrp, "at400Opener");
    tagInspect(conduit, "at400Opener");
    tagInspect(drivePulley, "at400Opener");
    tagInspect(beltTop, "at400Opener");
    tagInspect(beltBot, "at400Opener");
    tagInspect(wrapDrive, "at400Opener");
    tagInspect(wrapTens, "at400Tensioner");
    tagInspect(clampGrp, "at400Opener");
    tagInspect(tensGrp, "at400Tensioner");
    tagInspect(limitGrp, "carGateSwitch");
    tagInspect(gsBox, "carGateSwitch");
    tagInspect(carFastHanger, "at400Opener");
    tagInspect(carSlowHanger, "at400Opener");
    tagInspect(clutchGrp, "doorClutch");
    tagInspect(clutchPushrod, "doorClutch");
    tagInspect(pushrodTurnbuckle, "doorClutch");

    function update(open, squeeze = 0, unlock = null) {
      const sq = Math.max(0, Math.min(1, squeeze));
      const unl = unlock !== null ? Math.max(0, Math.min(1, unlock)) : sq;
      const slowMove = stackDir * ((pw - 0.14) * 0.92) * open;
      const fastMove = slowMove * 2.0;

      // Authentic lost-motion belt pre-stroke (~1.2" belt travel drives clutch clamp & unlock BEFORE door slides!)
      const lostMotion = stackDir * (0.045 * sq + 0.055 * unl);
      const beltTravel = fastMove + lostMotion;

      // True physical pulley rotation & opposite-scrolling unified-UV belt teeth + synchronized 180° curved wraps!
      drivePulley.rotation.x = -beltTravel / pulleyR;
      tensPulley.rotation.x = -beltTravel / tensPulleyR;
      const uvShift = (beltTravel / beltSpan) * beltRepeat;
      beltMatBot.map.offset.x = -uvShift;
      beltMatTop.map.offset.x = uvShift;
      const wrapShift = ((stackDir * beltTravel) / wrapArcLen) * wrapRepeat;
      wrapMatDrive.map.offset.x = -wrapShift;
      wrapMatTens.map.offset.x = -wrapShift;

      // Moving Belt Drive Carriage
      const clampWorldZ = clampClosedZ + beltTravel;
      clampGrp.position.z = clampWorldZ;

      // Car-Door 2-Speed Hangers, Grooved Rollers, Up-Thrusts & Car 2:1 Relating Cable!
      carFastHanger.position.z = fastClosedZ + fastMove;
      carSlowHanger.position.z = slowClosedZ + slowMove;
      for (const r of carFastRollers) r.rotation.x = fastMove / carRollR;
      for (const u of carFastUps) u.rotation.x = -(fastMove / carUpR);
      for (const r of carSlowRollers) r.rotation.x = slowMove / carRollR;
      for (const u of carSlowUps) u.rotation.x = -(slowMove / carUpR);
      carRelSheave.rotation.x = -slowMove / cRelR;
      const cRsZ = slowClosedZ + cRsLocalZ + slowMove;
      const cLugZ = fastClosedZ + cRelLugZ + fastMove;
      const cUpLen = Math.max(0.04, Math.abs(cRsZ - cRelAnchorZ));
      cRelUp.scale.z = cUpLen;
      cRelUp.position.z = (cRelAnchorZ + cRsZ) / 2;
      const cLoLen = Math.max(0.04, Math.abs(cRsZ - cLugZ));
      cRelLo.scale.z = cLoLen;
      cRelLo.position.z = (cRsZ + cLugZ) / 2;

      // Live DOL / DCL Microswitch Roller Arms (horizontal deflection around Y) & Car Gate Switch (GS) LED!
      const atClosed = open < 0.03;
      const atOpen = open > 0.92;
      dclSw.armPivot.rotation.y = atClosed ? -sideSign * stackDir * 0.42 : 0;
      dclSw.ledMat.color.setHex(atClosed ? 0x4ae090 : 0x3b4454);
      dclSw.ledMat.emissive.setHex(atClosed ? 0x36cf7d : 0x10141c);
      dolSw.armPivot.rotation.y = atOpen ? sideSign * stackDir * 0.42 : 0;
      dolSw.ledMat.color.setHex(atOpen ? 0xf0c878 : 0x3b4454);
      dolSw.ledMat.emissive.setHex(atOpen ? 0xd4a24c : 0x10141c);
      gsLedMat.color.setHex(atClosed ? 0x1fd16c : 0xff5a1f);
      gsLedMat.emissive.setHex(atClosed ? 0x12a854 : 0xff3b10);

      // DOCB live diagnostic LEDs (RUN glows bright cyan during clamp/unlock/slide; DOL glows brass at full open)
      const activeDrive = (open > 0.01 && open < 0.99) || (sq > 0.05 && sq < 0.99) || (unl > 0.05 && unl < 0.99);
      runLedMat.emissiveIntensity = activeDrive ? 2.4 : 0.25;
      dolLedMat.emissiveIntensity = atOpen ? 2.2 : 0.2;

      // Articulated Scissor-Linkage Car-Door Clutch (Two-Stage Clamp + Physical Roller Push!)
      const clutchWorldZ = clutchClosedZ + fastMove;
      clutchGrp.position.z = clutchWorldZ;
      camSlider.position.z = lostMotion * 0.9;

      // Vane B (+stackDir, Fixed Roller side): clears wide (+0.32) -> kisses Fixed Roller (+0.236) at sq=1
      // Vane A (-stackDir, Unlock Roller side): clears wide (-0.32) -> kisses Unlock Roller (-0.236) at sq=1 ->
      //   pushes Unlock Roller inward (-0.146) at unl=1 with ZERO air gap!
      const zVaneB = stackDir * (0.32 - sq * 0.084);
      const zVaneA = -stackDir * (0.32 - sq * 0.084 - unl * 0.090);
      vaneA.position.z = zVaneA;
      vaneB.position.z = zVaneB;

      // Update all 4 Articulated Scissor Parallelogram Link Bars to lock dead-on their clevis pins!
      const camZ = camSlider.position.z;
      updateLinkBar(scUpperA, 0.56, camZ, 0.44, zVaneA);
      updateLinkBar(scUpperB, 0.56, camZ, 0.44, zVaneB);
      updateLinkBar(scLowerA, -0.56, 0, -0.44, zVaneA);
      updateLinkBar(scLowerB, -0.56, 0, -0.44, zVaneB);

      // Update Stepped Clutch Coupler Linkage & Brass Turnbuckle connecting Belt Carriage Yoke -> Clutch Cam Slider!
      const topY = headerY - 0.02;
      const botY = clutchY + 0.56;
      const botZ = clutchWorldZ + camZ;
      pushrodTopClevis.position.z = clampWorldZ;
      updateLinkBar(clutchPushrod, topY, clampWorldZ, botY, botZ);
      pushrodTurnbuckle.position.set(pushrodX, (topY + botY) / 2, (clampWorldZ + botZ) / 2);
      pushrodTurnbuckle.rotation.x = Math.atan2(botZ - clampWorldZ, topY - botY);
    }
    update(0, 0, 0);
    return {
      group: rig,
      update,
      setHardwareVisible(vis) {
        carDoorHardware.visible = vis;
      },
    };
  }

  const at400FrontRig = buildAT400Rig(1, frontDoorW, frontDoorZc, fStack, pwF, fFastClosedZ, fSlowClosedZ);
  carGroup.add(at400FrontRig.group);

  // Car-top TES/TCI inspection box & PTD sensor
  cabShellGroup.add(makeBox(0.45, 0.62, 0.38, M.gunmetal, -0.5, cabH + 0.55, -0.8));
  cabShellGroup.add(makeCyl(0.08, 0.08, 0.1, M.ledRed, 12, "y", -0.5, cabH + 0.9, -0.8));
  cabShellGroup.add(makeBox(0.32, 0.52, 0.34, M.brassGlow, -0.95, cabH + 0.6, -railSpan / 2 + 0.55));

  // Animated 2-speed telescoping Front Car Door Panels + Sill Gibs + Lambda IR Light Curtain
  // AUTHENTIC 2-SPEED ORDER: Fast leaf is OUTER (carW/2 - 0.06, hoistway-side, carries Clutch!); Slow leaf is INNER (carW/2 - 0.16, cab-side)!
  const frontSlow = new THREE.Group();
  frontSlow.position.set(carW / 2 - 0.16, 3.6, fSlowClosedZ);
  frontSlow.add(makeBox(0.065, 7.1, pwF, M.stainless, 0, 0, 0));
  for (const gz of [-pwF * 0.34, pwF * 0.34]) {
    frontSlow.add(makeBox(0.045, 0.12, 0.16, M.bronzeTrim, 0, -3.56, gz));
  }
  const frontFast = new THREE.Group();
  frontFast.position.set(carW / 2 - 0.06, 3.6, fFastClosedZ);
  frontFast.add(makeBox(0.065, 7.1, pwF, M.stainless, 0, 0, 0));
  for (const gz of [-pwF * 0.34, pwF * 0.34]) {
    frontFast.add(makeBox(0.045, 0.12, 0.16, M.bronzeTrim, 0, -3.56, gz));
  }
  // Lambda IR detector edge along leading edge of fast car door (Terms 82-83)
  frontFast.add(makeBox(0.09, 6.9, 0.06, M.gunmetal, 0.03, -0.05, -fStack * (pwF / 2 - 0.03)));
  frontFast.add(makeBox(0.035, 6.6, 0.025, M.ledRed, 0.075, -0.05, -fStack * (pwF / 2 - 0.03)));
  cabShellGroup.add(frontSlow, frontFast);

  // Car 3 Dual Rear Door + Rear Otis AT400 (RDOCB) for 1R & 2R Service Hall
  // Fast leaf OUTER (-carW/2 + 0.06, hoistway-side, carries Rear Clutch!), Slow leaf INNER (-carW/2 + 0.16, cab-side), both with bottom sill gibs!
  let rearSlow = null, rearFast = null, rSlowClosedZ = 0, rFastClosedZ = 0, rStack = 1, pwR = 1.5, at400RearRig = null;
  if (C.rear) {
    const rearW = C.rear.z1 - C.rear.z0;
    const rearZc = (C.rear.z0 + C.rear.z1) / 2 - C.zc;
    pwR = rearW / 2 + 0.08;
    rStack = C.rear.stack;
    rSlowClosedZ = rearZc + rStack * (pwR * 0.48);
    rFastClosedZ = rearZc - rStack * (pwR * 0.48);
    at400RearRig = buildAT400Rig(-1, rearW, rearZc, rStack, pwR, rFastClosedZ, rSlowClosedZ);
    carGroup.add(at400RearRig.group);
    rearSlow = new THREE.Group();
    rearSlow.position.set(-carW / 2 + 0.16, 3.6, rSlowClosedZ);
    rearSlow.add(makeBox(0.065, 7.1, pwR, M.stainless, 0, 0, 0));
    for (const gz of [-pwR * 0.34, pwR * 0.34]) {
      rearSlow.add(makeBox(0.045, 0.12, 0.16, M.bronzeTrim, 0, -3.56, gz));
    }
    rearFast = new THREE.Group();
    rearFast.position.set(-carW / 2 + 0.06, 3.6, rFastClosedZ);
    rearFast.add(makeBox(0.065, 7.1, pwR, M.stainless, 0, 0, 0));
    for (const gz of [-pwR * 0.34, pwR * 0.34]) {
      rearFast.add(makeBox(0.045, 0.12, 0.16, M.bronzeTrim, 0, -3.56, gz));
    }
    rearFast.add(makeBox(0.09, 6.9, 0.06, M.gunmetal, -0.03, -0.05, -rStack * (pwR / 2 - 0.03)));
    rearFast.add(makeBox(0.035, 6.6, 0.025, M.ledRed, -0.075, -0.05, -rStack * (pwR / 2 - 0.03)));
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

  function setDoors(frontOpen, rearOpen = 0, frontSqueeze = null, rearSqueeze = null, frontUnlock = null, rearUnlock = null) {
    const fSq = frontSqueeze !== null ? frontSqueeze : Math.min(1, frontOpen * 4);
    const fUnl = frontUnlock !== null ? frontUnlock : (frontOpen > 0.01 ? Math.min(1, frontOpen * 5) : 0);
    const rSq = rearSqueeze !== null ? rearSqueeze : Math.min(1, rearOpen * 4);
    const rUnl = rearUnlock !== null ? rearUnlock : (rearOpen > 0.01 ? Math.min(1, rearOpen * 5) : 0);
    frontSlow.position.z = fSlowClosedZ + fStrokeSlow * frontOpen * fStack;
    frontFast.position.z = fFastClosedZ + fStrokeFast * frontOpen * fStack;
    at400FrontRig.update(frontOpen, fSq, fUnl);

    if (rearSlow && rearFast && at400RearRig) {
      const rStrokeSlow = (pwR - 0.14) * 0.92;
      rearSlow.position.z = rSlowClosedZ + rStrokeSlow * rearOpen * rStack;
      rearFast.position.z = rFastClosedZ + rStrokeSlow * 2.0 * rearOpen * rStack;
      at400RearRig.update(rearOpen, rSq, rUnl);
    }
  }

  function setCabCutaway(hideShell) {
    cabShellGroup.visible = !hideShell;
    slingGroup.visible = !hideShell;
    at400FrontRig.setHardwareVisible(!hideShell);
    if (at400RearRig) at400RearRig.group.visible = !hideShell;
  }

  setPosition(C.parkY);
  setDoors(0, 0, 0, 0, 0, 0);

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
  // Full backside museum-grade mechanical rig on Car 3 Floor 13 Front, Car 3 Floor 2 Rear (s=-1),
  // Car 2 Floor 9 Front, and Car 1 Floor 14 Front (dir=-1 north-stacking)!
  const DETAIL_KEYS = new Set(["3-13-front", "3-2-rear", "2-9-front", "1-14-front"]);

  for (const C of CARS) {
    for (const o of C.openings) {
      const isFront = o.side === "front";
      const targetParent = isFront ? frontGroup : rearGroup;
      const d = isFront ? C.front : C.rear;
      const s = isFront ? 1 : -1; // +1 = front wall (+X); hoistway side is -s!
      const wx = isFront ? BANK.wallFront : BANK.wallRear;
      // Code-authentic entrance mechanical datum referenced to each car's actual platform edge
      // (front: 3.167 + 0.708 = 3.875 === BANK.wallFront; Car 3 rear: -2.583 - 0.708 = -3.291,
      // keeping <=1.25" sill clearance and 0.000 ft clutch-to-pickup X alignment on BOTH front & rear!)
      const platEdge = isFront ? C.plat.x1 : C.plat.x0;
      const doorDatumX = platEdge + s * 0.708;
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

      // Lobby-side entrance frame (jambs & transom head) sits strictly OUTSIDE the sliding door pocket
      // (frameInX = doorDatumX - s*0.24 clears slow panel at -s*0.325 -> ZERO jambs slicing sliding panels!)
      const frameInX = doorDatumX - s * 0.24;
      const frameOutX = wx + s * 0.46;
      const frameDepth = Math.abs(frameOutX - frameInX);
      const frameCx = (frameInX + frameOutX) / 2;
      ent.add(makeBox(frameDepth, 7.35, 0.28, M.gunmetal, frameCx, y + 3.68, d.z0 - 0.14));
      ent.add(makeBox(frameDepth, 7.35, 0.28, M.gunmetal, frameCx, y + 3.68, d.z1 + 0.14));
      ent.add(makeBox(frameDepth, 0.36, dz + 0.56, M.gunmetal, frameCx, y + 7.52, zc));
      if (!isDetail) {
        ent.add(makeBox(0.56, 0.12, dz + 0.56, M.sillAlum, doorDatumX - s * 0.56, y - 0.04, zc));
      }

      const slowZ = zc + dir * (pw * 0.48);
      const fastZ = zc - dir * (pw * 0.48);

      // Hall-side ADA LED arrival lantern
      const lanternMat = M.brassGlow.clone();
      lanternMat.emissiveIntensity = 0.24;
      ent.add(makeBox(0.14, 0.36, 0.92, M.gunmetal, wx + s * 0.52, y + 8.15, zc));
      ent.add(makeBox(0.08, 0.2, 0.64, lanternMat, wx + s * 0.58, y + 8.15, zc));

      if (!isDetail) {
        // Lightweight standard floor entrance (fast rendering across all 55 landings)
        ent.add(makeBox(0.16, 0.42, dz + pw + 0.2, M.stainlessDark, doorDatumX - s * 0.64, y + 7.55, zc + dir * pw * 0.48));
        const lockZ = strikeZ + dir * 0.32;
        ent.add(makeBox(0.18, 0.34, 0.46, M.bronzeTrim, doorDatumX - s * 0.78, y + 7.05, lockZ));
        const pSlow = makeBox(0.06, 7.2, pw, M.stainless, doorDatumX - s * 0.50, y + 3.6, slowZ);
        const pFast = makeBox(0.06, 7.2, pw, M.stainless, doorDatumX - s * 0.62, y + 3.6, fastZ);
        ent.add(pSlow, pFast);

        if (HERO_FLOORS.has(o.level)) {
          const beak = makeBox(0.14, 0.14, 0.42, M.brassGlow, doorDatumX - s * 0.84, y + 7.05, lockZ);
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
        // FULL BACKSIDE HOISTWAY ENTRANCE MECHANISM (Ultra-Granular 3D PBR!)
        // Every single 2-speed door & hoistway component physically coupled:
        //   - C-channel struts, bolted gussets, header box, sill angle & smooth fascia
        //   - Extruded twin-groove satin aluminum sill (zero Z-fighting) + 4 brass door gibs & steel fire tabs
        //   - Dual crowned steel hanger tracks + standoffs + 4 rubber end-stop bumpers
        //   - Recessed backside door panels + Z-stiffeners + UL 1-1/2 HR fire tag + astragal + meeting-edge bumpers
        //   - Slotted leveling hanger plates + 4 grooved poly-tired rollers + 4 eccentric up-thrusts (stationary hex studs!)
        //   - 2:1 relating cable + strike turnbuckle/helical tensioner + 180° wrapped V-grooved brass sheave + guard pin + fast ear
        //   - Windowed spirator clock-spring closer reel (stationary arbor + ratchet preload collar) + coaxial wire drum + fairlead
        //   - Twin rubber-tired pickup rollers -> L-bellcrank -> physical vertical tie-rod ->
        //     pivoting interlock latch arm (L-hook + torsion spring + copper DS bridge) -> U-pocket keeper & cutaway 110VAC DS switch + outer-strut EMT conduit!
        // ═══════════════════════════════════════════════════════════════════════
        const trackLen = dz + pw + 0.72;
        const trackZc = zc + dir * (pw * 0.54);
        const strikeStrutZ = strikeZ - dir * 0.22;
        const stackStrutZ = stackZ + dir * (pw + 0.36);

        // 1. Structural C-Channel Vertical Struts, Bolted Gussets, Header Box, Twin-Groove Sill & Smooth Fascia
        const frameGrp = new THREE.Group();
        for (const strutZ of [strikeStrutZ, stackStrutZ]) {
          // Formed C-channel vertical strut with mounting gussets
          frameGrp.add(makeBox(0.24, 9.6, 0.06, M.columnSteel, doorDatumX - s * 0.26, y + 4.8, strutZ - 0.10));
          frameGrp.add(makeBox(0.24, 9.6, 0.06, M.columnSteel, doorDatumX - s * 0.26, y + 4.8, strutZ + 0.10));
          frameGrp.add(makeBox(0.06, 9.6, 0.24, M.columnSteel, doorDatumX - s * 0.16, y + 4.8, strutZ));
          // Top & bottom bolted gusset brackets
          frameGrp.add(makeBox(0.32, 0.36, 0.30, M.gunmetal, doorDatumX - s * 0.28, y + 0.12, strutZ));
          frameGrp.add(makeBox(0.32, 0.36, 0.30, M.gunmetal, doorDatumX - s * 0.28, y + 8.58, strutZ));
        }
        // Formed steel Header Box Channel with upper/lower flanges & mounting bolts
        frameGrp.add(makeBox(0.11, 1.56, trackLen + 0.34, M.gunmetal, doorDatumX - s * 0.29, y + 7.90, trackZc));
        frameGrp.add(makeBox(0.18, 0.06, trackLen + 0.34, M.columnSteel, doorDatumX - s * 0.32, y + 8.68, trackZc));
        frameGrp.add(makeBox(0.18, 0.06, trackLen + 0.34, M.columnSteel, doorDatumX - s * 0.32, y + 7.12, trackZc));

        // Extruded Satin-Aluminum Twin-Groove Hoistway Sill, Steel Support Angle & Smooth Fascia Apron (ZERO Z-fighting!)
        const slowX = doorDatumX - s * 0.325;
        const fastX = doorDatumX - s * 0.46;
        // Solid sill base plate below grooves (top surface strictly at y - 0.015 -> zero coplanar overlap!)
        frameGrp.add(makeBox(0.34, 0.07, trackLen, M.sillAlum, (slowX + fastX) / 2, y - 0.05, trackZc));
        frameGrp.add(makeBox(0.28, 0.22, dz + 0.62, M.columnSteel, doorDatumX - s * 0.46, y - 0.20, zc));
        frameGrp.add(makeBox(0.05, 2.65, dz + 0.62, M.stainlessDark, doorDatumX - s * 0.58, y - 1.42, zc));
        // 3 Raised extruded aluminum guide ribs framing 2 deep dark recessed sill grooves!
        frameGrp.add(makeBox(0.052, 0.058, trackLen, M.sillAlum, slowX + s * 0.064, y + 0.014, trackZc));
        frameGrp.add(makeBox(0.052, 0.058, trackLen, M.sillAlum, (slowX + fastX) / 2, y + 0.014, trackZc));
        frameGrp.add(makeBox(0.062, 0.062, trackLen, M.sillAlum, fastX - s * 0.069, y + 0.016, trackZc));
        // Deep dark recessed sill guide channels where the 4 brass door gibs glide
        frameGrp.add(makeBox(0.072, 0.018, trackLen, M.sillGroove, slowX, y - 0.008, trackZc));
        frameGrp.add(makeBox(0.072, 0.018, trackLen, M.sillGroove, fastX, y - 0.008, trackZc));

        // Dual Crowned Machined Steel Hanger Tracks (Slow nearer wall, Fast nearer hoistway) w/ standoffs & rubber bumpers!
        const trackY = y + 7.56;
        const slowTrackX = doorDatumX - s * 0.38;
        const fastTrackX = doorDatumX - s * 0.515;
        frameGrp.add(buildCrownedTrack(trackLen, M.railSteel, M.gunmetal, M.rubberTire, slowTrackX, trackY, trackZc, s, 6));
        frameGrp.add(buildCrownedTrack(trackLen, M.railSteel, M.gunmetal, M.rubberTire, fastTrackX, trackY, trackZc, s, 6));
        // Strike jamb rubber door closer bumper
        frameGrp.add(makeBox(0.14, 0.24, 0.07, M.rubberTire, fastX, y + 3.6, strikeZ - dir * 0.03));
        tagInspect(frameGrp, "doorRollers");
        ent.add(frameGrp);

        // Helper to build a realistic hoistway backside door panel (recessed stiles, Z-stiffeners, gibs + fire tabs + meeting bumpers)
        function addBacksidePanel(parent, px, isFastPanel) {
          // Main hollow-metal door leaf (authentic ~1/2" running clearance above sill deck so brass door gibs & fire tabs read cleanly!)
          parent.add(makeBox(0.055, 6.98, pw, M.stainless, px, y + 3.61, 0));
          // Folded perimeter steel stiles & top/bottom return channels on hoistway backside
          parent.add(makeBox(0.035, 6.98, 0.11, M.stainlessDark, px - s * 0.035, y + 3.61, -pw / 2 + 0.055));
          parent.add(makeBox(0.035, 6.98, 0.11, M.stainlessDark, px - s * 0.035, y + 3.61, pw / 2 - 0.055));
          parent.add(makeBox(0.035, 0.14, pw, M.stainlessDark, px - s * 0.035, y + 7.03, 0));
          parent.add(makeBox(0.035, 0.10, pw, M.stainlessDark, px - s * 0.035, y + 0.17, 0));
          // 3 Stamped Z-channel horizontal reinforcing stiffeners
          for (const ry of [1.85, 3.65, 5.35]) {
            parent.add(makeBox(0.042, 0.095, pw - 0.18, M.stainlessDark, px - s * 0.038, y + ry, 0));
            parent.add(makeBox(0.02, 0.03, pw - 0.18, M.gunmetal, px - s * 0.055, y + ry, 0));
          }
          // Leading-edge sight-guard astragal lip + meeting-edge rubber bumper + UL fire tag
          if (isFastPanel) {
            parent.add(makeBox(0.10, 7.02, 0.055, M.gunmetal, px - s * 0.02, y + 3.58, -dir * (pw / 2 + 0.015)));
            parent.add(makeBox(0.04, 0.18, 0.04, M.rubberTire, px + s * 0.035, y + 3.58, dir * (pw / 2 - 0.04)));
            // Riveted UL 1-1/2 HR B-Label Fire-Rating Data Plate cleanly framed below clutch
            const tagPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.21), M.fireTag);
            tagPlane.position.set(px - s * 0.032, y + 4.85, dir * 0.18);
            tagPlane.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2;
            parent.add(tagPlane);
          } else {
            parent.add(makeBox(0.04, 0.18, 0.04, M.rubberTire, px - s * 0.035, y + 3.58, -dir * (pw / 2 - 0.04)));
          }
          // 2× Bottom Door Gibs (machined brass guide shoes seated inside dark sill grooves!) + Steel Fire-Tab Retainers
          for (const gz of [-pw * 0.34, pw * 0.34]) {
            parent.add(makeBox(0.090, 0.095, 0.28, M.gunmetal, px - s * 0.024, y + 0.195, gz));
            parent.add(makeBox(0.072, 0.155, 0.23, M.brassGlow, px - s * 0.020, y + 0.078, gz)); // brass gib drops cleanly into sill groove!
            parent.add(makeBox(0.068, 0.115, 0.095, M.stainless, px - s * 0.022, y + 0.095, gz + dir * 0.165)); // steel fire-tab retainer!
          }
        }

        // 2. Slow Panel + Slotted Hanger Plate (BEHIND rollers!) + Leveling Bolts + 2× Grooved Rollers + 2× Eccentric Up-Thrusts + V-Grooved 2:1 Relating Sheave!
        const slowGrp = new THREE.Group();
        slowGrp.position.set(0, 0, slowZ);
        addBacksidePanel(slowGrp, slowX, false);

        const slowPlateX = slowTrackX + s * 0.048; // Behind rollers so all 4 rollers sit 100% unobstructed in front!
        slowGrp.add(makeBox(0.044, 0.78, pw - 0.10, M.stainlessDark, slowPlateX, y + 7.36, 0));
        // Vertical slotted leveling bolts & locknuts joining hanger plate to door top channel
        for (const bz of [-pw * 0.36, 0, pw * 0.36]) {
          slowGrp.add(makeBox(0.08, 0.16, 0.09, M.gunmetal, slowPlateX - s * 0.02, y + 7.06, bz));
          slowGrp.add(makeCyl(0.022, 0.022, 0.09, M.stainless, 6, "x", slowPlateX - s * 0.04, y + 7.10, bz));
        }
        // Tall Relating-Sheave Mounting Ear on stack end of Slow Hanger
        const rsLocalZ = dir * (pw * 0.40);
        const rsR = 0.115;
        const rsY = y + 8.04; // lower cable 7.925 (clears rollers at 7.87!), upper cable 8.155 (clears spirator at 8.27!)
        const rsX = slowTrackX - s * 0.045;
        slowGrp.add(makeBox(0.046, 0.56, 0.36, M.stainlessDark, slowPlateX, y + 7.98, rsLocalZ));

        // 2× Grooved Poly-Tired Hanger Rollers ON TOP of Slow Track + 2× Eccentric Up-Thrust Rollers (stationary offset hex studs!) BENEATH!
        const rollR = 0.132;
        const upR = 0.062;
        const slowRollers = [];
        const slowUpthrusts = [];
        for (const rz of [-pw * 0.32, pw * 0.32]) {
          const rGrp = buildGroovedRoller(rollR, 0.072, M.rubberTire, M.stainless, M.brassMachined, M.gunmetal);
          rGrp.position.set(slowTrackX, trackY + 0.058 + rollR, rz);
          slowGrp.add(rGrp);
          slowRollers.push(rGrp);

          const uY = trackY - 0.054 - upR;
          const uTire = makeCyl(upR, upR, 0.064, M.rubberTire, 16, "x", slowTrackX, uY, rz);
          slowGrp.add(uTire);
          // Stationary offset brass hex eccentric adjusting stud (does not spin with outer tire!)
          slowGrp.add(makeCyl(upR * 0.58, upR * 0.58, 0.084, M.brassGlow, 6, "x", slowTrackX, uY - 0.008, rz));
          slowUpthrusts.push(uTire);
        }

        // Precision V-Grooved Brass 2:1 Relating Sheave + 180° Wrapped Cable Arc + Anti-Jump Keeper Guard Pin!
        const relSheaveGrp = new THREE.Group();
        relSheaveGrp.position.set(rsX, rsY, rsLocalZ);
        const relSheave = new THREE.Group();
        relSheave.add(makeCyl(rsR, rsR, 0.022, M.brassMachined, 24, "x", -0.026, 0, 0));
        relSheave.add(makeCyl(rsR, rsR, 0.022, M.brassMachined, 24, "x", 0.026, 0, 0));
        relSheave.add(makeCyl(rsR * 0.82, rsR * 0.82, 0.036, M.bronzeTrim, 24, "x", 0, 0, 0));
        relSheave.add(makeBox(0.088, rsR * 1.48, 0.026, M.gunmetal, 0, 0, 0));
        relSheave.add(makeBox(0.088, 0.026, rsR * 1.48, M.gunmetal, 0, 0, 0));
        relSheave.add(makeCyl(0.034, 0.034, 0.115, M.stainless, 6, "x"));
        relSheaveGrp.add(relSheave);
        // 180° Steel Wire Rope Arc seated continuously around the stack half of the V-grooved sheave!
        const relWrapGeo = new THREE.TorusGeometry(rsR * 0.94, 0.015, 8, 22, Math.PI);
        relWrapGeo.rotateZ(-Math.PI / 2);
        relWrapGeo.rotateY(dir > 0 ? -Math.PI / 2 : Math.PI / 2);
        const relWrapArc = new THREE.Mesh(relWrapGeo, M.brassGlow);
        relSheaveGrp.add(relWrapArc);
        // Anti-jump steel cable keeper guard pin outside the sheave rim
        relSheaveGrp.add(makeCyl(0.016, 0.016, 0.11, M.stainless, 8, "x", 0, 0, dir * (rsR + 0.032)));
        tagInspect(relSheaveGrp, "doorRelating");
        slowGrp.add(relSheaveGrp);
        tagInspect(slowGrp, "doorRollers");
        tagInspect(relSheaveGrp, "doorRelating");
        ent.add(slowGrp);

        // 3. Fast Panel + Slotted Hanger Plate (BEHIND rollers!) + 4 Rollers/Up-Thrusts + Spirator Ear + Relating Ear/Hitch +
        //    PHYSICALLY COUPLED Pickup Rollers -> Unlock Bellcrank -> Vertical Tie-Rod -> Interlock Latch Arm (L-Hook + Torsion Spring + DS Bridge)!
        const fastGrp = new THREE.Group();
        fastGrp.position.set(0, 0, fastZ);
        addBacksidePanel(fastGrp, fastX, true);

        const fastPlateX = fastTrackX + s * 0.048; // Behind fast track rollers so all 4 fast rollers/up-thrusts shine in front!
        fastGrp.add(makeBox(0.044, 0.78, pw - 0.10, M.stainlessDark, fastPlateX, y + 7.36, 0));
        for (const bz of [-pw * 0.36, 0, pw * 0.36]) {
          fastGrp.add(makeBox(0.08, 0.16, 0.09, M.gunmetal, fastPlateX - s * 0.02, y + 7.06, bz));
          fastGrp.add(makeCyl(0.022, 0.022, 0.09, M.stainless, 6, "x", fastPlateX - s * 0.04, y + 7.10, bz));
        }

        // Spirator Closer Clevis Ear on Fast Hanger (reaching cleanly up to spirator cable line y + 8.27!)
        const spR = 0.21;
        const spY = y + 8.48;
        const spCableY = spY - spR; // y + 8.27 (0.115 ft clear ABOVE upper relating cable!)
        const spX = fastTrackX - s * 0.08;
        const spEarLocalZ = dir * 0.26;
        fastGrp.add(makeBox(0.055, 0.62, 0.24, M.stainlessDark, fastPlateX, y + 8.06, spEarLocalZ));
        fastGrp.add(makeBox(0.11, 0.09, 0.12, M.brassMachined, (fastPlateX + spX) / 2, spCableY, spEarLocalZ));
        fastGrp.add(makeCyl(0.022, 0.022, 0.11, M.stainless, 10, "x", spX, spCableY, spEarLocalZ)); // swaged clevis pin

        // Relating-Cable Fast Drive Hitch Bracket, Solid Vertical Mounting Ear & Swaged Ferrule!
        const relLugLocalZ = -dir * (pw * 0.32);
        const relLug = new THREE.Group();
        // Solid vertical steel ear rising from fast hanger plate to support lower relating cable hitch (zero floating cube!)
        relLug.add(makeBox(0.048, 0.56, 0.24, M.stainlessDark, fastPlateX, y + 7.72, relLugLocalZ));
        relLug.add(makeCyl(0.018, 0.018, 0.08, M.stainless, 6, "x", fastPlateX - s * 0.02, y + 7.90, relLugLocalZ - 0.06));
        relLug.add(makeCyl(0.018, 0.018, 0.08, M.stainless, 6, "x", fastPlateX - s * 0.02, y + 7.90, relLugLocalZ + 0.06));
        relLug.add(makeBox(Math.abs(fastPlateX - rsX) + 0.08, 0.095, 0.15, M.brassMachined, (fastPlateX + rsX) / 2, rsY - rsR, relLugLocalZ));
        relLug.add(makeCyl(0.024, 0.024, 0.10, M.stainless, 8, "z", rsX, rsY - rsR, relLugLocalZ + dir * 0.09)); // swaged ferrule
        tagInspect(relLug, "doorRelating");
        fastGrp.add(relLug);

        // 2× Grooved Poly-Tired Hanger Rollers + 2× Eccentric Up-Thrust Rollers (stationary offset hex studs!) on Fast Track
        const fastRollers = [];
        const fastUpthrusts = [];
        for (const rz of [-pw * 0.32, pw * 0.32]) {
          const rGrp = buildGroovedRoller(rollR, 0.072, M.rubberTire, M.stainless, M.brassGlow, M.gunmetal);
          rGrp.position.set(fastTrackX, trackY + 0.058 + rollR, rz);
          fastGrp.add(rGrp);
          fastRollers.push(rGrp);

          const uY = trackY - 0.054 - upR;
          const uTire = makeCyl(upR, upR, 0.064, M.rubberTire, 16, "x", fastTrackX, uY, rz);
          fastGrp.add(uTire);
          fastGrp.add(makeCyl(upR * 0.58, upR * 0.58, 0.084, M.brassGlow, 6, "x", fastTrackX, uY - 0.008, rz));
          fastUpthrusts.push(uTire);
        }

        // ── PHYSICALLY COUPLED PICKUP ROLLER -> BELLCRANK -> VERTICAL TIE-ROD -> INTERLOCK LATCH ARM! ──
        // Mounted directly on the Moving Fast Hanger Plate so every single link stays physically pinned!
        const mechX = fastTrackX - s * 0.11; // Dead-center inside the Car Scissor Clutch vanes on BOTH front & rear!
        const pickBaseY = y + 6.36;
        const bellPivotY = y + 6.62;
        const bellPivotZ = dir * 0.02;
        const fixedRollerZ = dir * 0.28; // Midpoint between +0.02 and +0.28 is +0.15 == Car Clutch center!

        // Structural mounting sub-plate on Fast Door Panel for Pickup Rollers & Unlock Bellcrank
        const pickupGrp = new THREE.Group();
        pickupGrp.add(makeBox(0.05, 0.58, 0.62, M.gunmetal, fastPlateX - s * 0.02, y + 6.50, dir * 0.10));
        // Fixed Pickup Roller (rubber tire + machined brass hub + eccentric hex bolt!)
        const pickFixedGrp = new THREE.Group();
        pickFixedGrp.position.set(mechX, pickBaseY, fixedRollerZ);
        pickFixedGrp.add(makeCyl(0.088, 0.088, 0.082, M.rubberTire, 20, "x"));
        pickFixedGrp.add(makeCyl(0.056, 0.056, 0.092, M.brassGlow, 16, "x"));
        pickFixedGrp.add(makeCyl(0.026, 0.026, 0.12, M.stainless, 6, "x"));
        pickupGrp.add(pickFixedGrp);

        // L-Shaped Unlock Bellcrank Pivot + Lower Arm (carries Unlock Pickup Roller) + Horizontal Pull Arm!
        const pickLever = new THREE.Group();
        pickLever.position.set(mechX, bellPivotY, bellPivotZ);
        // Pivot axle boss & bolt
        pickLever.add(makeCyl(0.044, 0.044, 0.11, M.stainless, 14, "x"));
        // Lower vertical leg down to Unlock Pickup Roller (length 0.26)
        pickLever.add(makeBox(0.048, 0.28, 0.068, M.brassMachined, 0, -0.13, 0));
        // Pivoting Unlock Pickup Roller (rubber tire + machined brass hub + hex stud)
        pickLever.add(makeCyl(0.088, 0.088, 0.082, M.rubberTire, 20, "x", 0, -0.26, 0));
        pickLever.add(makeCyl(0.056, 0.056, 0.092, M.brassGlow, 16, "x", 0, -0.26, 0));
        pickLever.add(makeCyl(0.026, 0.026, 0.12, M.stainless, 6, "x", 0, -0.26, 0));
        // Horizontal pull-arm extending -dir * 0.24 toward strike side -> Lower Tie-Rod Clevis Pin!
        pickLever.add(makeBox(0.048, 0.068, 0.26, M.brassMachined, 0, 0, -dir * 0.12));
        pickLever.add(makeCyl(0.026, 0.026, 0.10, M.stainless, 10, "x", 0, 0, -dir * 0.24));
        pickupGrp.add(pickLever);
        tagInspect(pickupGrp, "doorClutch");
        fastGrp.add(pickupGrp);

        // Pivoting Interlock Latch Arm (L-Notched Beak/Hook + Torsion Return Spring + Counterweight Heel + Copper DS Bridge!)
        // Mounted at the strike top corner of Fast Hanger (`latchPivotZ = -dir * 0.42`, `latchPivotY = y + 7.20`)
        const latchPivotY = y + 7.20;
        const latchPivotZ = -dir * 0.42;
        const hookPivot = new THREE.Group();
        hookPivot.position.set(mechX, latchPivotY, latchPivotZ);
        // Pivot axle boss + helical torsion return spring wound around pivot shaft!
        hookPivot.add(makeCyl(0.046, 0.046, 0.12, M.stainless, 14, "x"));
        hookPivot.add(makeHelicalSpring(0.056, 0.08, 3.0, 0.008, M.springSteel, "x", 0, 0, 0));
        hookPivot.add(makeBox(0.052, 0.082, 0.62, M.brassGlow, 0, 0, -dir * 0.10));
        // Counterweight heel extending +dir * 0.20 to Upper Tie-Rod Clevis Pin (localZ = -dir * 0.22!)
        hookPivot.add(makeBox(0.072, 0.11, 0.10, M.gunmetal, 0, 0.01, dir * 0.19));
        hookPivot.add(makeCyl(0.026, 0.026, 0.11, M.stainless, 10, "x", 0, 0, dir * 0.20));
        // Crisp L-Notched Hardened Latch Hook Jaw at -dir * 0.305 — drops cleanly behind Stationary Keeper with 0.021 ft clearance!
        hookPivot.add(makeBox(0.064, 0.175, 0.072, M.brassGlow, 0, -0.088, -dir * 0.305));
        hookPivot.add(makeBox(0.060, 0.052, 0.045, M.brassMachined, 0, -0.155, -dir * 0.285)); // inward-catching hook toe!
        // Phenolic Insulator Carrier & Copper 110 VAC DS Contact Bridging Bar at -dir * 0.40 (dead-centered over DS prongs!)
        hookPivot.add(makeBox(0.074, 0.072, 0.12, M.phenolic, 0, 0.01, -dir * 0.40));
        hookPivot.add(makeBox(0.064, 0.036, 0.16, M.copperCoil, 0, -0.042, -dir * 0.40));
        tagInspect(hookPivot, "doorInterlock");
        fastGrp.add(hookPivot);

        // PHYSICAL Vertical Steel Connecting Tie-Rod linking Bellcrank Pull-Arm Pin -> Latch Arm Heel Pin!
        const tieRod = makeLinkBar(0.030, 0.036, M.springSteel, mechX);
        tagInspect(tieRod, "doorInterlock");
        fastGrp.add(tieRod);

        tagInspect(fastGrp, "doorRollers");
        tagInspect(relLug, "doorRelating");
        tagInspect(pickupGrp, "doorClutch");
        tagInspect(hookPivot, "doorInterlock");
        tagInspect(tieRod, "doorInterlock");
        ent.add(fastGrp);

        // 4. Live Dynamic 2:1 Relating Cable Strands + Strike-End Turnbuckle & Helical Cable Tensioner Spring!
        const relAnchorZ = strikeStrutZ + dir * 0.10;
        const relTensGrp = new THREE.Group();
        // Fixed strike-strut anchor bracket + threaded turnbuckle + 3D helical tensioner spring!
        relTensGrp.add(makeBox(0.11, 0.14, 0.12, M.gunmetal, rsX, rsY + rsR, relAnchorZ));
        relTensGrp.add(makeCyl(0.018, 0.018, 0.32, M.stainless, 8, "z", rsX, rsY + rsR, relAnchorZ + dir * 0.18));
        relTensGrp.add(makeHelicalSpring(0.038, 0.20, 5.5, 0.009, M.springSteel, "z", rsX, rsY + rsR, relAnchorZ + dir * 0.18));
        relTensGrp.add(makeCyl(0.034, 0.034, 0.06, M.brassMachined, 6, "z", rsX, rsY + rsR, relAnchorZ + dir * 0.32));
        const relCableStartZ = relAnchorZ + dir * 0.34;
        const relUpCyl = makeCyl(0.015, 0.015, 1.0, M.brassGlow, 8, "z", rsX, rsY + rsR, 0);
        const relLoCyl = makeCyl(0.015, 0.015, 1.0, M.brassGlow, 8, "z", rsX, rsY - rsR, 0);
        relUpCyl.userData.noShadow = true;
        relLoCyl.userData.noShadow = true;
        relTensGrp.add(relUpCyl, relLoCyl);
        tagInspect(relTensGrp, "doorRelating");
        ent.add(relTensGrp);

        // 5. Windowed Spirator Door Closer (Stationary Center Winding Arbor + Ratchet Preload Collar + Spinning Coiled Reel + Fairlead!)
        const spZ = strikeZ + dir * 0.08;
        const spirGrp = new THREE.Group();
        // Slotted steel header mounting bracket + ratchet preload locking pawl
        spirGrp.add(makeBox(0.26, 0.10, 0.22, M.columnSteel, (doorDatumX - s * 0.29 + spX) / 2, spY + spR + 0.05, spZ));
        spirGrp.add(makeBox(0.06, 0.34, 0.14, M.gunmetal, spX + s * 0.09, spY + 0.06, spZ));
        // Stationary center winding arbor shaft & hex locknut (stays rock-steady while spring drum turns around it!)
        spirGrp.add(makeCyl(0.036, 0.036, 0.19, M.stainless, 6, "x", spX - s * 0.01, spY, spZ));
        spirGrp.add(makeCyl(0.052, 0.052, 0.035, M.brassMachined, 6, "x", spX - s * 0.078, spY, spZ));
        // Preload tensioning ratchet pawl atop bezel
        spirGrp.add(makeBox(0.05, 0.055, 0.11, M.brassMachined, spX - s * 0.04, spY + spR + 0.025, spZ - dir * 0.06));
        const spirDrum = new THREE.Group();
        spirDrum.position.set(spX, spY, spZ);
        // Coaxial grooved wire take-up drum (rear half) with coiled stainless wire turns + front windowed spring housing!
        spirDrum.add(makeCyl(spR * 0.88, spR * 0.88, 0.06, M.steelRope, 24, "x", s * 0.045, 0, 0));
        spirDrum.add(makeCyl(spR, spR, 0.09, M.gunmetal, 28, "x", -s * 0.02, 0, 0));
        // Machined brass bezel rim framing the windowed coiled clock-spring!
        const bezel = new THREE.Mesh(new THREE.TorusGeometry(spR * 0.94, 0.018, 10, 28), M.brassMachined);
        bezel.rotation.y = Math.PI / 2;
        bezel.position.x = -s * 0.066;
        spirDrum.add(bezel);
        const faceDisc = new THREE.Mesh(new THREE.CircleGeometry(spR * 0.92, 28), M.spiratorFace);
        faceDisc.position.x = -s * 0.067;
        faceDisc.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2;
        spirDrum.add(faceDisc);
        spirGrp.add(spirDrum);
        // Brass fairlead guide pulley & mounting strap steering closer wire straight to Fast Hanger Ear!
        spirGrp.add(makeBox(0.04, 0.16, 0.06, M.gunmetal, spX + s * 0.04, spCableY - 0.02, spZ + dir * 0.22));
        spirGrp.add(makeCyl(0.042, 0.042, 0.05, M.brassMachined, 14, "x", spX, spCableY - 0.042, spZ + dir * 0.22));
        const spirCable = makeCyl(0.015, 0.015, 1.0, M.steelRope, 8, "z", spX, spCableY, 0);
        spirCable.userData.noShadow = true;
        spirGrp.add(spirCable);
        tagInspect(spirGrp, "doorSpirator");
        ent.add(spirGrp);

        // 6. Stationary Hoistway Interlock U-Pocket Keeper, Cutaway 110 VAC DS Switch Box & Outer-Strut EMT Conduit!
        const ilGrp = new THREE.Group();
        const keeperWorldZ = fastZ - dir * 0.625; // Crisp 0.021 ft clearance beside Latch Hook Jaw (-0.725)!
        const dsBoxWorldZ = fastZ - dir * 0.82;   // Dead-centered beneath Copper DS Contact Bridge (-0.82)!
        // Hardened Steel Stationary Keeper Catch bolted to header (vertical lock stop + bevelled closing ramp!)
        ilGrp.add(makeBox(0.18, 0.16, 0.12, M.columnSteel, (doorDatumX - s * 0.29 + mechX) / 2, y + 7.08, keeperWorldZ));
        ilGrp.add(makeBox(0.10, 0.13, 0.085, M.stainless, mechX, y + 7.07, keeperWorldZ));
        const ramp = makeBox(0.09, 0.065, 0.095, M.stainless, mechX, y + 7.07, keeperWorldZ + dir * 0.055);
        ramp.rotation.x = dir * 0.55;
        ilGrp.add(ramp);

        // Cutaway 110 VAC DS Electrical Contact Switch Box (Phenolic block + twin brass spring jaws + copper terminal screws + wire leads + live LED!)
        ilGrp.add(makeBox(0.16, 0.44, 0.28, M.gunmetal, mechX + s * 0.05, y + 7.04, dsBoxWorldZ));
        ilGrp.add(makeBox(0.12, 0.25, 0.24, M.phenolic, mechX + s * 0.01, y + 7.08, dsBoxWorldZ));
        // Twin stationary spring-loaded brass DS contact jaws protruding crisply into cutaway window (Terms 121-122 / 62-63)!
        ilGrp.add(makeBox(0.065, 0.085, 0.042, M.brassGlow, mechX - s * 0.025, y + 7.115, dsBoxWorldZ - 0.055));
        ilGrp.add(makeBox(0.065, 0.085, 0.042, M.brassGlow, mechX - s * 0.025, y + 7.115, dsBoxWorldZ + 0.055));
        ilGrp.add(makeCyl(0.024, 0.024, 0.06, M.copperCoil, 8, "x", mechX - s * 0.035, y + 7.02, dsBoxWorldZ - 0.055));
        ilGrp.add(makeCyl(0.024, 0.024, 0.06, M.copperCoil, 8, "x", mechX - s * 0.035, y + 7.02, dsBoxWorldZ + 0.055));
        // Live DS safety-chain status indicator lamp (emerald = LOCKED/CLOSED; glowing amber-red = UNLOCKED/OPEN!)
        const dsLedMat = M.ledGreen.clone();
        ilGrp.add(makeBox(0.075, 0.095, 0.22, dsLedMat, mechX - s * 0.02, y + 6.91, dsBoxWorldZ));

        // Armored 3/4" Steel EMT Hoistway Safety-Chain Conduit routed cleanly via horizontal nipple + 90° LB elbow
        // OUTSIDE the strike C-channel strut (conduitZ = strikeStrutZ - dir*0.14) — ZERO collision with Spirator or Relating Turnbuckle!
        const conduitZ = strikeStrutZ - dir * 0.14;
        const conduitX = mechX + s * 0.08;
        const nippleStart = dsBoxWorldZ - dir * 0.14;
        const nippleLen = Math.max(0.05, Math.abs(conduitZ - nippleStart));
        ilGrp.add(makeCyl(0.026, 0.026, nippleLen, M.stainlessDark, 10, "z", conduitX, y + 7.04, (nippleStart + conduitZ) / 2));
        ilGrp.add(makeCyl(0.040, 0.040, 0.06, M.brassMachined, 8, "z", conduitX, y + 7.04, nippleStart - dir * 0.02)); // box gland nut
        ilGrp.add(makeBox(0.085, 0.10, 0.10, M.gunmetal, conduitX, y + 7.04, conduitZ)); // 90° cast-iron LB conduit elbow!
        ilGrp.add(makeCyl(0.030, 0.030, 2.52, M.stainlessDark, 10, "y", conduitX, y + 8.32, conduitZ));
        for (const cy of [7.62, 8.48, 9.28]) {
          ilGrp.add(makeBox(0.09, 0.06, 0.09, M.gunmetal, conduitX, y + cy, conduitZ));
        }
        tagInspect(ilGrp, "doorInterlock");
        ent.add(ilGrp);

        function updateDetail(open, unlock = null) {
          const u = unlock !== null ? Math.max(0, Math.min(1, unlock)) : (open > 0.01 ? Math.min(1, open * 5) : 0);
          const slowMove = strokeSlow * open * dir;
          const fastMove = strokeFast * open * dir;

          slowGrp.position.z = slowZ + slowMove;
          fastGrp.position.z = fastZ + fastMove;

          // Spin all 4 grooved hanger rollers & 4 up-thrust roller tires in exact physical direction!
          const slowSpin = slowMove / rollR;
          const fastSpin = fastMove / rollR;
          for (const r of slowRollers) r.rotation.x = slowSpin;
          for (const uR of slowUpthrusts) uR.rotation.x = -(slowMove / upR);
          for (const r of fastRollers) r.rotation.x = fastSpin;
          for (const uR of fastUpthrusts) uR.rotation.x = -(fastMove / upR);

          // Spin 2:1 Relating Sheave in TRUE physical direction (-slowMove / rsR) & update exact cable strands!
          relSheave.rotation.x = -(slowMove / rsR);
          const rsWorldZ = slowZ + rsLocalZ + slowMove;
          const lugWorldZ = fastZ + relLugLocalZ + fastMove;
          const upLen = Math.max(0.04, Math.abs(rsWorldZ - relCableStartZ));
          relUpCyl.scale.z = upLen;
          relUpCyl.position.z = (relCableStartZ + rsWorldZ) / 2;
          const loLen = Math.max(0.04, Math.abs(rsWorldZ - lugWorldZ));
          relLoCyl.scale.z = loLen;
          relLoCyl.position.z = (rsWorldZ + lugWorldZ) / 2;

          // Wind Spirator Clock-Spring Reel in TRUE physical direction (-fastMove / spR) around stationary arbor & stretch closer wire!
          spirDrum.rotation.x = -(fastMove / spR);
          const earWorldZ = fastZ + spEarLocalZ + fastMove;
          const spLen = Math.max(0.04, Math.abs(earWorldZ - spZ));
          spirCable.scale.z = spLen;
          spirCable.position.z = (spZ + earWorldZ) / 2;

          // Physically Coupled 4-Bar Unlock Linkage:
          // Clutch Vane A pushes Unlock Pickup Roller (+dir) -> Bellcrank rotates (-dir * 0.36 * u) ->
          // Pull-Arm drops DOWN -> Vertical Tie-Rod pulls Latch Arm Heel DOWN ->
          // Interlock Latch Hook Jaw & Copper DS Bridge lift cleanly UP (+dir * 0.54 * u) off Keeper & Stationary DS Prongs!
          const bellTheta = -dir * 0.36 * u;
          const hookTheta = dir * 0.54 * u;
          pickLever.rotation.x = bellTheta;
          hookPivot.rotation.x = hookTheta;

          // Exact 2D clevis-pin world/local coordinates inside fastGrp so Tie-Rod stays pinned with zero gap!
          const pin0Y = bellPivotY - (-dir * 0.24) * Math.sin(bellTheta);
          const pin0Z = bellPivotZ + (-dir * 0.24) * Math.cos(bellTheta);
          const pin1Y = latchPivotY - (dir * 0.20) * Math.sin(hookTheta);
          const pin1Z = latchPivotZ + (dir * 0.20) * Math.cos(hookTheta);
          updateLinkBar(tieRod, pin0Y, pin0Z, pin1Y, pin1Z);

          // 110 VAC DS Contact is CLOSED (emerald) ONLY when hook is fully dropped AND door is closed!
          const dsOpen = u > 0.22 || open > 0.02;
          if (dsOpen) {
            dsLedMat.color.setHex(0xff5a1f);
            dsLedMat.emissive.setHex(0xff3b10);
            dsLedMat.emissiveIntensity = 1.85;
          } else {
            dsLedMat.color.setHex(0x1fd16c);
            dsLedMat.emissive.setHex(0x12a854);
            dsLedMat.emissiveIntensity = 1.5;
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
