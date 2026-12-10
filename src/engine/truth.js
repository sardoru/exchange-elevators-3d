// Verified Exchange Building elevator truth & CAD-to-world coordinate system.
// Derived directly from data/elevator-anatomy.ts (2012 rootARCH CAD survey,
// ex01_1276 elevations) + Dec 1-7, 2026 machine-room audit, ADA21290T prints,
// M-4-3-1 drive parameters, Innovation WD1001 Rev L, and 9-sheet schematics E-01..M-01.
//
// World units: FEET.
//   +X = East (toward North Second Street / elevator lobby front)
//   +Y = Up from Level 1 main entrance floor (0.0 ft)
//   +Z = South (toward Madison Avenue; Car 1 = south, Car 2 = middle, Car 3 = north)

const CX = 875; // CAD x of bank center
const CY = 554; // CAD y of bank center
export const wz = (xc) => -(xc - CX) / 12;
export const wx = (yc) => -(yc - CY) / 12;
export const ft = (inches) => inches / 12;
const r3 = (v) => Math.round(v * 1000) / 1000;

export const LEVELS = [
  { id: "B", label: "Basement", elev: -168 },
  { id: "1", label: "Ground (1)", elev: 0 },
  { id: "2", label: "2nd · Rear Service Hall (2R)", elev: 182 },
  { id: "3", label: "3rd", elev: 344 },
  { id: "4", label: "4th", elev: 518 },
  { id: "5", label: "5th", elev: 653 },
  { id: "6", label: "6th", elev: 788 },
  { id: "7", label: "7th", elev: 923 },
  { id: "8", label: "8th", elev: 1058 },
  { id: "9", label: "9th", elev: 1193 },
  { id: "10", label: "10th", elev: 1328 },
  { id: "11", label: "11th", elev: 1463 },
  { id: "12", label: "12th", elev: 1598 },
  { id: "13", label: "13th", elev: 1733 },
  { id: "14", label: "14th", elev: 1868 },
  { id: "15", label: "15th", elev: 2003 },
  { id: "16", label: "16th", elev: 2138 },
  { id: "17", label: "17th", elev: 2273 },
  { id: "18", label: "18th", elev: 2429 },
  { id: "19", label: "19th", elev: 2600 },
  { id: "20", label: "20th (Mech)", elev: 2743 },
  { id: "21", label: "21st · Machine Room", elev: 2864 },
].map((l) => ({ ...l, y: r3(ft(l.elev)) }));

export const LEVEL_Y = Object.fromEntries(LEVELS.map((l) => [l.id, l.y]));

export function floorLabelAtY(yFt) {
  let best = LEVELS[1];
  let bestDist = Infinity;
  for (const l of LEVELS) {
    if (l.id === "20" || l.id === "21") continue;
    const d = Math.abs(l.y - yFt);
    if (d < bestDist) {
      bestDist = d;
      best = l;
    }
  }
  return best.id;
}

const TYPICAL = ["3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19"];
const fronts = (lvls) => lvls.map((level) => ({ level, side: "front" }));

const RAW_CARS = [
  {
    car: 1,
    tag: "EL-1",
    otisUnit: "507392",
    ringRole: "ELA · Master Hub (5P/7P Hall Risers & 8P ORS)",
    hoistway: { x0: 727, x1: 823.3, y0: 510, y1: 594 },
    platform: { x0: 759, x1: 819, y0: 516, y1: 585 },
    rails: [743, 825.8],
    front: { x0: 760, x1: 796, stack: "north" },
    rear: null,
    counterweight: { side: "south", strip: { x0: 727, x1: 739, y0: 510, y1: 594 } },
    openings: fronts(["1", ...TYPICAL]),
    lowest: "1",
    highest: "19",
    park: "14",
    controller: { model: "ACA21290Y1", year: 1995, serial: "5559528", status: "Phase 1 · 2027 (EOL · 31 yr)" },
    accentHex: "#58c4dd",
  },
  {
    car: 2,
    tag: "EL-2",
    otisUnit: "507393",
    ringRole: "ELB · Mid-Car Pass-Through & SOM Failover",
    hoistway: { x0: 828.3, x1: 915.3, y0: 510, y1: 594 },
    platform: { x0: 840.5, x1: 909.5, y0: 516, y1: 576 },
    rails: [825.8, 917.8],
    front: { x0: 867, x1: 903, stack: "south" },
    rear: null,
    counterweight: { side: "rear", strip: { x0: 828.3, x1: 915.3, y0: 576, y1: 594 } },
    openings: fronts(["B", "1", ...TYPICAL]),
    lowest: "B",
    highest: "19",
    park: "9",
    controller: { model: "ACA21290BJ2", year: 2006, serial: "1350629", status: "Phase 2 · 2028 (Only Basement Car)" },
    accentHex: "#5cd0b3",
  },
  {
    car: 3,
    tag: "EL-3",
    otisUnit: "507394",
    ringRole: "Last Car · Ring Loopback & CB7 Hall Fallback",
    hoistway: { x0: 920.3, x1: 1023, y0: 510, y1: 594 },
    platform: { x0: 932.2, x1: 992.2, y0: 516, y1: 585 },
    rails: [917.8, 1007],
    front: { x0: 954, x1: 990, stack: "south" },
    rear: { x0: 956, x1: 990, stack: "south" },
    counterweight: { side: "north", strip: { x0: 1011, x1: 1023, y0: 510, y1: 594 } },
    openings: [
      { level: "1", side: "front" },
      { level: "1", side: "rear" },
      { level: "2", side: "rear" },
      ...fronts(TYPICAL),
    ],
    lowest: "1",
    highest: "19",
    park: "1",
    controller: { model: "ACA21290BJ2", year: 2012, serial: "09591201", status: "Phase 3 · 2030+ (Dual Front+Rear 1R/2R)" },
    accentHex: "#d4a24c",
  },
];

export const EQUIPMENT = {
  machineModel: "Otis 18ATF Geared Traction (TAB 20000A)",
  motorModel: "Otis TAA20000E29 · 20 HP / 14.6 kW · 380V 3Ph 4P · 28A · 39 Hz · 1,164 RPM",
  blower: "156 MGT Forced-Air Motor Blower (CBB / BMR · Terms 161–163)",
  brake: "1.6 A DC Class F Spring-Applied Drum Brake (Terms 119–120 · No brake switches)",
  oil: "15 L Synthetic Gear Oil",
  speedFpm: 500,
  speedFps: 500 / 60, // 8.333 ft/s
  dutyLb: 2000,
  dutyKg: 909,
  governor: "Type E-CAR · 500 FPM Rated / 610 FPM Trip · 1/2\" 8×21 Rope · 900 lb Pull-Through · O1S (114–115)",
  encoder: "1024 PPR PVT Quadrature Shaft Encoder (Terms 170–180)",
  controller: "Otis Elevonic E311VF (MVS) · DBSS/OVF 10 kHz IGBT (~540 VDC bus) · RCB-II · MCB · TRL 208V→380V",
  doorOperator: "Otis AT400 110 VDC (Front on Cars 1–3 · Dual Front + Rear RDOCB on Car 3 for 1R & 2R)",
  cop: "2015 Innovation Industries COP (WD1001 Rev L discrete NO contacts — retained in mod)",
  safetyChain: ["TES", "EEC", "SOS", "O1S", "8LS", "7LS", "PES", "CWBS", "BFS", "PDS", "DS", "GS"],
  // Nominal drawing dimensions (transparently flagged as unverified in field survey):
  sheaveDiameterIn: 30, // nominal
  hoistRopes: 6, // nominal
  pitDepthNominalIn: 66, // nominal (5.5 ft)
};

export const MR_Y = LEVEL_Y["21"]; // 238.667 ft
export const PIT_DEPTH = ft(EQUIPMENT.pitDepthNominalIn); // 5.5 ft nominal
const CWT = { h: 11.5, len: 3.6, thick: 0.72 };
const RAIL = { w: 0.24, d: 0.36 };

export const CARS = RAW_CARS.map((C) => {
  const H = { x0: r3(wx(C.hoistway.y1)), x1: r3(wx(C.hoistway.y0)), z0: r3(wz(C.hoistway.x1)), z1: r3(wz(C.hoistway.x0)) };
  const railZ = C.rails.map(wz).sort((a, b) => a - b); // [north (-Z), south (+Z)]
  const zc = r3((railZ[0] + railZ[1]) / 2);
  const halfW = ft(C.platform.x1 - C.platform.x0) / 2;
  const P = { x0: r3(wx(C.platform.y1)), x1: r3(wx(C.platform.y0)), z0: r3(zc - halfW), z1: r3(zc + halfW) };
  const xc = r3((P.x0 + P.x1) / 2);
  const door = (d) => d && { z0: r3(wz(d.x1)), z1: r3(wz(d.x0)), stack: d.stack === "south" ? 1 : -1 };
  const front = door(C.front);
  const rear = door(C.rear);

  const S = C.counterweight.strip;
  const side = C.counterweight.side;
  let cwt;
  if (side === "rear") {
    const x = r3(wx(S.y1) + 0.16 + CWT.thick / 2);
    cwt = { x, z: zc, w: CWT.thick, d: CWT.len, along: "z", sign: 0, h: CWT.h, side };
  } else {
    const zA = wz(S.x0);
    const zB = wz(S.x1);
    const z = r3((zA + zB) / 2);
    cwt = { x: xc, z, w: CWT.len, d: CWT.thick, along: "x", sign: Math.sign(z - zc), h: CWT.h, side };
  }

  const wallZ = (z) => (z < zc ? H.z0 : H.z1);
  const carRails = railZ.map((z) => ({
    w: RAIL.w, d: RAIL.d, x: xc, z: r3(z),
    bw: 0.48, bd: 0.28, bx: xc, bz: r3(z + Math.sign(z - zc) * 0.24),
  }));
  const cwtRails = cwt.along === "z"
    ? [-1, 1].map((s) => ({
        w: RAIL.d, d: RAIL.w, x: cwt.x, z: r3(cwt.z + s * (CWT.len / 2 + 0.18)),
        bw: r3(Math.abs(cwt.x - H.x0)), bd: 0.3, bx: r3((cwt.x + H.x0) / 2), bz: r3(cwt.z + s * (CWT.len / 2 + 0.18)),
      }))
    : [-1, 1].map((s) => ({
        w: RAIL.w, d: RAIL.d, x: r3(cwt.x + s * (CWT.len / 2 + 0.18)), z: cwt.z,
        bw: 0.3, bd: r3(Math.abs(wallZ(cwt.z) - cwt.z)), bx: r3(cwt.x + s * (CWT.len / 2 + 0.18)), bz: r3((cwt.z + wallZ(cwt.z)) / 2),
      }));

  const lowY = LEVEL_Y[C.lowest];
  const highY = LEVEL_Y[C.highest];
  const pitY = r3(lowY - PIT_DEPTH);
  const parkY = LEVEL_Y[C.park];
  const cwtTopAtLow = MR_Y - 3.2;
  const cwtYAt = (carY) => r3(cwtTopAtLow - CWT.h - (carY - lowY));

  const R = EQUIPMENT.sheaveDiameterIn / 24; // 1.25 ft nominal radius
  const dR = 0.55;
  let machine;
  if (cwt.along === "z") {
    const sx = r3(xc - R);
    const dx = r3(cwt.x + dR);
    machine = {
      axis: "z",
      sheavePos: [sx, 0, zc],
      deflPos: [dx, r3(MR_Y - 1.65), zc],
      farPos: [r3(sx - R), zc],
      dir: [0, 0, -1], // gear -> brake -> motor extends along -Z
      bedW: 3.1, bedD: 7.0,
      bedX: sx, bedZ: r3(zc - 2.0),
    };
  } else {
    const sz = r3(zc + cwt.sign * R);
    const dz = r3(cwt.z - cwt.sign * dR);
    machine = {
      axis: "x",
      sheavePos: [xc, 0, sz],
      deflPos: [xc, r3(MR_Y - 1.65), dz],
      farPos: [xc, r3(sz + cwt.sign * R)],
      dir: [1, 0, 0], // gear -> brake -> motor extends along +X
      bedW: 7.0, bedD: 3.1,
      bedX: r3(xc + 2.0), bedZ: sz,
    };
  }
  machine.sheaveR = r3(R);
  machine.sheaveY = r3(R + 0.55);
  machine.deflR = dR;

  const gR = 0.85;
  const gz = r3(railZ[0] + 0.45);
  const govX = r3(xc - 0.65 - gR);
  const governor = {
    x: govX, z: gz, R: gR,
    ropeX: r3(xc - 0.65), ropeZ: gz,
    ropeX2: r3(govX - gR), ropeZ2: gz,
  };

  const tc = {
    x: r3(P.x1 - 0.55),
    z: r3(cwt.sign < 0 ? P.z1 - 0.45 : P.z0 + 0.45),
    jx: r3(H.x1 - 0.25),
    jz: r3(cwt.sign < 0 ? H.z1 - 0.35 : H.z0 + 0.35),
  };

  return {
    ...C,
    hoist: H,
    plat: P,
    xc,
    zc,
    front,
    rear,
    cwt,
    carRails,
    cwtRails,
    machine,
    governor,
    tc,
    lowY,
    highY,
    pitY,
    parkY,
    cwtYAt,
    openings: C.openings.map((o) => ({ ...o, y: LEVEL_Y[o.level] })),
  };
});

export const BANK = {
  x0: r3(wx(606)),
  x1: r3(wx(510)),
  z0: r3(wz(1007)),
  z1: r3(wz(743)),
  hallX: r3(wx(501)),
  hallDepth: 11.5,
  wallFront: r3(wx(507.5)),
  wallRear: r3(wx(596.5)),
  rearX: r3(wx(599)),
  callZ: r3(wz(826)),
  fireZ: r3(wz(752)),
  columns: [
    [r3(wx(510)), r3(wz(743))],
    [r3(wx(510)), r3(wz(1007))],
    [r3(wx(606)), r3(wz(743))],
    [r3(wx(606)), r3(wz(1007))],
  ],
  dividerZ: [r3(wz(825.8)), r3(wz(917.8))],
  colBottom: r3(Math.min(...CARS.map((c) => c.pitY)) - 0.6),
  colTop: r3(MR_Y),
};

export const MR = {
  y: MR_Y,
  x0: -4.5,
  x1: 11.2,
  z0: r3(BANK.z0 - 3.5),
  z1: r3(BANK.z1 + 3.5),
  controllers: CARS.map((c) => ({
    car: c.car,
    tag: c.tag,
    otisUnit: c.otisUnit,
    model: c.controller.model,
    year: c.controller.year,
    serial: c.controller.serial,
    ringRole: c.ringRole,
    x: 8.1,
    z: c.zc,
    w: 1.85,
    h: 6.7,
    d: 3.1,
  })),
  disconnects: CARS.map((c, i) => ({
    car: c.car,
    x: 10.6,
    z: r3(BANK.z1 + 1.5 - i * 1.6),
  })),
};

export const SHELL = {
  url: "assets/3d/exchange-shell.glb",
  scale: 3.28084,
  // Aligns the building's recessed West light-court wall (x_glb = -3.033 m = -9.95 ft)
  // directly to the rear of the 3-car elevator shaft (BANK.wallRear = -3.54 ft),
  // centering the elevator bank & machine room in line with the rooftop light-court indentation.
  tx: 6.41,
  ty: 0,
  tz: 0.0,
};

// Detailed inspection cards for interactive bank-3d.html
export const INSPECT_INFO = {
  shell: {
    title: "Exchange Building · 9 N. Second St (1911)",
    subtitle: "21-story historic tower · 202 apartments",
    specs: ["Exterior mesh aligned to 2012 rootARCH CAD survey", "Hall doors face East toward North Second St", "Double-height lobby open through Level 2 (front)"],
  },
  machine1: {
    title: "Car 1 · Otis 18ATF Geared Traction Machine",
    subtitle: "TAB 20000A · Motor TAA20000E29 (S/N 5109102)",
    specs: ["20 HP / 14.6 kW · 380V 3Ph 4P · 28A · 39 Hz · 1,164 RPM", "500 FPM (2.54 m/s) · 909 kg (~2,000 lb) duty", "1.6 A DC drum brake · 15 L synthetic oil · 156 MGT blower", "Target 2027 Mod: RETAIN healthy 18ATF machine + motor"],
  },
  machine2: {
    title: "Car 2 · Otis 18ATF Geared Traction Machine",
    subtitle: "TAB 20000A · Unit 507393 (Only Basement Car)",
    specs: ["20 HP / 14.6 kW · 380V 3Ph · 500 FPM / ~2,000 lb", "1024 PPR PVT quadrature shaft encoder (Terms 170–180)", "1.6 A DC spring-applied drum brake (Terms 119–120)", "Target 2028 Phase 2: RETAIN machine + motor, add Rope Gripper"],
  },
  machine3: {
    title: "Car 3 · Otis 18ATF Geared Traction Machine",
    subtitle: "TAB 20000A · S/N 1420 · Unit 507394",
    specs: ["Confirmed 2026-12-07 nameplate: TAB 20000A, S/N 1420", "15 L synthetic gear oil · 1.6 A DC Class F brake coil", "20 HP TAA20000E29 motor · 500 FPM · Dual-door car (1R/2R)", "Target 2030+ Phase 3: RETAIN machine + motor, add UCMP Gripper"],
  },
  governor: {
    title: "Otis Type E-CAR Safety Governor",
    subtitle: "Confirmed 2026-12-07 nameplate (Unit 507393, 6/95)",
    specs: ["Rated car speed: 500 FPM (2.54 m/s)", "Tripping speed: 610 FPM (3.10 m/s) · O1S switch (114–115)", "Governor rope: 1/2\" 8×21 steel · 900 lb pull-through (DO NOT LUBRICATE)", "Retained in Target 2027 Modernization"],
  },
  controller1: {
    title: "Car 1 · Otis Elevonic E311VF Cabinet (1995 · EOL)",
    subtitle: "ACA21290Y1 · S/N 5559528 · Unit 507392 · ELA Hub",
    specs: ["31 years old — Phase 1 priority non-proprietary swap (2027)", "Master hub: 5P/7P hall call risers (G1RS–G38RS) & 8P ORS modem", "TRL 3-coil 208V→380V xfmr · DBSS 10 kHz IGBT · 7× RDB coils", "Cutover needs temporary group-overlay bridge for Cars 2 & 3"],
  },
  controller2: {
    title: "Car 2 · Otis Elevonic E311VF Cabinet (2006)",
    subtitle: "ACA21290BJ2 · S/N 1350629 · Unit 507393 · ELB Mid-Car",
    specs: ["Mid-car pass-through on 1P–8P ring + SOM hall failover relay", "Only car serving Basement (B, 1, 3–19 · 19 stops)", "Dec 3, 2026 Synchro fix cleared 12 Floor-5 blinks; monitor Floor 13", "Phase 2 (2028) permanently resolves WO-1021 Phase I/II fire recall"],
  },
  controller3: {
    title: "Car 3 · Otis Elevonic E311VF Cabinet (2012)",
    subtitle: "ACA21290BJ2 · S/N 09591201 · Unit 507394 · Last Car",
    specs: ["Youngest controller — Phase 3 (2030+), spare-board donor pool", "Loopback on 2P(5–8) + fallback hall riser power via CB7", "Preserved Sheet 4 #3 Car PTD re-wire (K82/K128–134 → pins 21–28)", "Dual front + rear door logic (DOCB + RDOCB for 1R & 2R)"],
  },
  car: {
    title: "Elevator Car Sling, Cab & Innovation COP",
    subtitle: "2015 Innovation WD1001 Rev L COP · 2,000 lb / 909 kg",
    specs: ["Structural steel sling, crosshead hitch springs & safety plank", "2015 Innovation COP discrete NO buttons (retained — saves ~$25k/cab)", "UniFi Access dry-contact floor lockouts (Terms 5–37)", "4× 3-wheel roller guides + under-car wedge rail safeties"],
  },
  at400Opener: {
    title: "Otis AT400 110 VDC Door Opener & DOCB Controller",
    subtitle: "Front on Cars 1–3 · Dual Front + Rear (RDOCB) on Car 3",
    specs: ["110 VDC Otis AT400 closed-loop motor, gearbox & rear encoder (Terms 80–81)", "Car-top DOCB / RDOCB electronic inverter box with PWR / RUN / DOL diagnostics", "Flanged cogged drive pulley + continuous toothed timing belt + bolted belt clamp", "Drives 2-speed car-door hangers & 2:1 car relating cable + Lambda IR (82–83)"],
  },
  at400Tensioner: {
    title: "AT400 Spring-Loaded Belt Tensioner & Idler Carriage",
    subtitle: "Strike-End Tensioning Assembly · Zero-Slip Closed-Loop Timing",
    specs: ["Fixed U-channel steel housing bolted to strike end of AT400 operator header", "Sliding machined idler carriage with hex security lock bolt & threaded leadscrew", "Helical compression spring holds constant timing-belt tension under high accel", "Flanged grooved idler pulley on sealed ball bearing tracks belt return run"],
  },
  carGateSwitch: {
    title: "Car Gate Switch (GS / RGS) & DOL / DCL Door Limits",
    subtitle: "Hardwired 110 VAC MVS Safety Chain (97–100) & Open Limits (50–52)",
    specs: ["Car Gate Switch (GS 97–98; Car 3 Rear RGS 99–100): final switch in MVS safety loop", "Phenolic contact block closed by striker blade ONLY when car door is fully shut", "DOL (Terms 50–51 front / 52 rear) & DCL roller-arm microswitches signal end-of-travel", "All discrete contacts & AT400 operator hardware retained in Target 2027 Mod"],
  },
  doorClutch: {
    title: "Articulated Scissor Clutch Vanes & Hall Pickup Rollers",
    subtitle: "Lost-Motion Parallelogram Linkage · Couples Car to Hall Door",
    specs: ["Initial AT400 belt lost-motion stroke drives 4 scissor parallelogram links & return spring", "Bevelled cyan clutch vanes with 30° lead-in ramps ride wide open at 500 FPM", "At a landing, vanes clamp twin rubber-tired pickup rollers & push the unlock roller", "Unlock bellcrank pulls the vertical tie-rod straight down before panels slide"],
  },
  doorInterlock: {
    title: "Hoistway Door Interlock (Tie-Rod, Hook, Keeper & DS Box)",
    subtitle: "36 Interlock Assemblies · Hardwired 110 VAC MVS Safety Chain",
    specs: ["Physical steel tie-rod links the unlock bellcrank to the pivoting interlock latch arm", "Hardened latch hook drops behind stationary keeper catch to block forced entry", "Phenolic copper bridge on latch arm mates with twin stationary brass DS prongs", "Wired in EMT conduit across all floors (121–122 Front / 62–63 Rear) — zero-software rule"],
  },
  doorRelating: {
    title: "2:1 Relating Cable, Turnbuckle Tensioner & V-Grooved Sheave",
    subtitle: "36 Relating-Cable Sets · Precision Two-Speed Side-Opening Sync",
    specs: ["Strike-strut anchor + threaded turnbuckle & helical spring keep cable taut", "Wire rope wraps 180° around V-grooved brass sheave (w/ anti-jump guard pin) on slow panel", "Lower strand clamps to fast panel drive hitch — forcing exact 2:1 panel ratio", "Both staggered panels arrive 36\" clear open and fully closed in mechanical lockstep"],
  },
  doorSpirator: {
    title: "Windowed Spirator Door Closer (Clock-Spring Reel & Cable)",
    subtitle: "36 Spirator Assemblies · Code-Mandated Fail-Safe Hall Closer",
    specs: ["Blue-tempered flat clock-spring inside windowed reel winds tighter as door opens", "Coaxial grooved wire take-up drum pays out stainless aircraft cable through fairlead", "Swaged clevis ear on fast hanger keeps constant closing pull across full 36\" stroke", "Pulls hall door smoothly shut & self-latches hook behind keeper if car departs"],
  },
  doorRollers: {
    title: "Crowned Tracks, Grooved Rollers, Up-Thrusts & Sill Gibs",
    subtitle: "140 Hanger Rollers w/ Eccentrics · 78 Door Gibs (2015 Scope)",
    specs: ["Dual crowned steel tracks on bolted standoffs with 4 rubber cushioned end-stop bumpers", "4× poly-tired grooved hanger rollers & 4× hex-stud eccentric up-thrust anti-lift rollers", "Recessed backside panels w/ Z-channel stiffeners, UL 1-1/2 HR fire tag & sight guard", "4× bottom door gibs + steel fire-tab retainers slide in extruded twin-groove sill"],
  },
  pit: {
    title: "Hoistway Pits & Oil Buffers",
    subtitle: "Car 2 deepest pit beneath Basement (-14'-0\" + nominal pit)",
    specs: ["Oil buffers (confirmed by BFS / CWBS switches in safety chain)", "Weighted governor tail sheave keeps 1/2\" 8×21 rope taut", "PES pit stop switch & 7LS bottom final limit (comp-chain check)", "Note: exact pit depth & buffer stroke are nominal (not surveyed)"],
  },
  mod: {
    title: "Target 2027 Non-Proprietary Modernization (Sheet M-01)",
    subtitle: "RFB EB-ELEV-CDF-2026 · MCE / GAL / Smartrise + Yaskawa / KEB",
    specs: ["NEW: Non-proprietary controller + VVVF drive (onboard LCD, zero lock-in)", "NEW: UL K-rated isolation xfmr, ASME A17.1 Rope Gripper (UCMP), CEDES APS tape", "NEW: Stainless hall fixtures + ADA LED lanterns/chimes (fixes WO-1022)", "RETAINED: 18ATF machines, 20 HP motors, E-CAR governors, AT400 doors, 2015 COPs"],
  },
};
