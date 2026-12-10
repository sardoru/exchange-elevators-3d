/**
 * Elevator anatomy — the one source of truth for Cars 1, 2 & 3.
 *
 * Read by the /assets/elevator-anatomy page AND by the figure builders in
 * scripts/elevator-anatomy (Node imports this file directly — it strips the
 * types — so it must stay self-contained: no imports, no enums).
 *
 * Every number here comes from a document, with its source beside it. Where
 * something is inferred rather than read, it says so (`inferred`), and the
 * figures and the page carry the same caveat. Nothing is invented to fill a gap:
 * an unknown stays unknown and is listed in OPEN_QUESTIONS.
 */

/** CAD frame used below: inches; +x runs SOUTH→NORTH (Madison Ave → South Court Ave),
 *  +y runs EAST→WEST (North Second St → the west party wall). From the street labels
 *  on x01/x02 (`[ NORTH SECOND STREET ]` at y −97, `[ MADISON AVENUE ]` at x −85,
 *  `[SOUTH COURT AVENUE ]` at x 1812). */
export const CAD_FRAME = {
  units: "in",
  x: "south → north (Madison Ave → South Court Ave)",
  y: "east → west (North Second St → west party wall)",
  /** Typical-floor (5–17) exterior wall extents, A-WALL layers. */
  plate: { x0: -12, x1: 1762, y0: -12, y1: 869 },
} as const;

export type LevelId = "B" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10" | "11" | "12" | "13" | "14" | "15" | "16" | "17" | "18" | "19" | "20" | "21";

export type Level = {
  id: LevelId;
  label: string;
  /** Floor elevation in inches above level 1 (main entrance, ±0). */
  elev: number;
  /** The portal's floor id (src/data/floors.ts), where one exists. */
  floorId?: string;
  note?: string;
};

/**
 * Floor levels from the exterior-elevation sheet (ex01_1276 exterior elevations.dwg,
 * layer G-ANNO-ELEV-FLOR). Each label there is the floor-to-floor height below that
 * level; the running sum matches the drawn level lines to the inch.
 *
 * Which cars open where is from the owner (2026-10-14): all three open on 3;
 * only Car 3 stops at 2, through its REAR door onto the rear service hallway ("2R");
 * Cars 1 & 2 have no 2nd-floor door because the ground-floor lobby is open through
 * that level.
 */
export const LEVELS: Level[] = [
  { id: "B", label: "Basement", elev: -168, floorId: "b1" },
  { id: "1", label: "Ground (1)", elev: 0, floorId: "01" },
  { id: "2", label: "2nd · rear service hall (2R)", elev: 182, floorId: "02", note: "Car 3 rear door only — the lobby is open through this level at the front." },
  { id: "3", label: "3rd", elev: 344 },
  { id: "4", label: "4th", elev: 518, floorId: "04" },
  { id: "5", label: "5th", elev: 653, floorId: "05" },
  { id: "6", label: "6th", elev: 788, floorId: "06" },
  { id: "7", label: "7th", elev: 923, floorId: "07" },
  { id: "8", label: "8th", elev: 1058, floorId: "08" },
  { id: "9", label: "9th", elev: 1193, floorId: "09" },
  { id: "10", label: "10th", elev: 1328, floorId: "10" },
  { id: "11", label: "11th", elev: 1463, floorId: "11" },
  { id: "12", label: "12th", elev: 1598, floorId: "12" },
  { id: "13", label: "13th", elev: 1733, floorId: "13" },
  { id: "14", label: "14th", elev: 1868, floorId: "14" },
  { id: "15", label: "15th", elev: 2003, floorId: "15" },
  { id: "16", label: "16th", elev: 2138, floorId: "16" },
  { id: "17", label: "17th", elev: 2273, floorId: "17" },
  { id: "18", label: "18th", elev: 2429, floorId: "18" },
  { id: "19", label: "19th", elev: 2600, floorId: "19" },
  { id: "20", label: "20th (mech)", elev: 2743, floorId: "20" },
  { id: "21", label: "21st · machine room", elev: 2864, floorId: "21" },
];

export const levelById = (id: LevelId) => LEVELS.find((l) => l.id === id)!;

export type Opening = { level: LevelId; side: "front" | "rear" };

export type CarId = 1 | 2 | 3;

export type Car = {
  car: CarId;
  assetId: string;
  tag: string;
  /** Otis unit number (TKE 2021 agreement "OEM serial"; Otis 2023 order "Unit"). */
  otisUnit: string;
  /** This car's zone of the common hoistway, CAD frame. The three cars share one open
   *  hoistway: no walls between them, only the steel supports of the guide rails (owner,
   *  2026-10-14; the CAD shows 5-in overhead divider beams, A-WALL-XIST-OVHD) — so the zones run from
   *  the outer walls (x 727 / 1023 at L1) to the beam faces, and from the front wall's
   *  hoistway face (y 510) to the rear wall (y 594). */
  hoistway: { x0: number; x1: number; y0: number; y1: number };
  /** Car platform as drawn on layer A-FLOR-EVTR-XIST (a symbol: the same block on every plan). */
  platform: { x0: number; x1: number; y0: number; y1: number };
  /** The two beam lines the car rails are drawn on (CAD x of each beam's centreline). */
  rails: [number, number];
  /** Front entrance clear opening between jambs on typical floors (A-DOOR-XIST). */
  front: { x0: number; x1: number; stack: "north" | "south" };
  rear?: { x0: number; x1: number; stack: "north" | "south" };
  /** Where the counterweight runs — inferred from the free strip each zone leaves (not surveyed). */
  counterweight: { side: "south" | "north" | "rear"; strip: { x0: number; x1: number; y0: number; y1: number }; inferred: string };
  openings: Opening[];
  lowest: LevelId;
  highest: LevelId;
  controller: { model: string; made: string; installed: number; serial: string; wiring: string };
  phase: string;
  status: string;
  notes: string[];
};

const fronts = (levels: LevelId[]): Opening[] => levels.map((level) => ({ level, side: "front" as const }));
const TYPICAL: LevelId[] = ["3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19"];

const RAIL_NOTE = "Car rails are drawn on the beam lines either side of each car — the 5-in divider beams and the column-line beams (x 743 / 1007) — the usual way rails are bracketed in a common hoistway. Car 3's drawn centre sits exactly midway between its two beam lines.";

export const CARS: Car[] = [
  {
    car: 1,
    assetId: "asset-elev-1",
    tag: "EL-1",
    otisUnit: "507392",
    hoistway: { x0: 727, x1: 823.3, y0: 510, y1: 594 },
    platform: { x0: 759, x1: 819, y0: 516, y1: 585 },
    rails: [743, 825.8],
    front: { x0: 760, x1: 796, stack: "north" },
    counterweight: { side: "south", strip: { x0: 727, x1: 739, y0: 510, y1: 594 }, inferred: "In the 12-in strip between the south wall and the column-line beam, outside the car rail. Not surveyed — verify on a hoistway walk." },
    openings: fronts(["1", ...TYPICAL]),
    lowest: "1",
    highest: "19",
    controller: { model: "ACA21290Y1", made: "1995-03-09", installed: 1995, serial: "5559528", wiring: "AAA21290Z" },
    phase: "Phase 1 — controller replacement next",
    status: "Watch — Elevator Watch has read no floor for Car 1 since Aug 2026; original 1995 controller",
    notes: ["Original 1995 controller — replacement boards increasingly hard to source.", "Ropes not part of the 2015 rope job (water damage hit Cars 2 & 3)."],
  },
  {
    car: 2,
    assetId: "asset-elev-2",
    tag: "EL-2",
    otisUnit: "507393",
    hoistway: { x0: 828.3, x1: 915.3, y0: 510, y1: 594 },
    platform: { x0: 840.5, x1: 909.5, y0: 516, y1: 576 },
    rails: [825.8, 917.8],
    front: { x0: 867, x1: 903, stack: "south" },
    counterweight: { side: "rear", strip: { x0: 828.3, x1: 915.3, y0: 576, y1: 594 }, inferred: "Behind the car, in the 18 in its shallower 60-in platform leaves — which is why Car 2's platform is drawn wide and shallow. Not surveyed — verify." },
    openings: fronts(["B", "1", ...TYPICAL]),
    lowest: "B",
    highest: "19",
    controller: { model: "ACA21290BJ2", made: "2006-07-21", installed: 2006, serial: "1350629", wiring: "AAA21290BO" },
    phase: "Phase 2 — controller swap budgeted 2028+",
    status: "Watch — fire-service panel reported not working in 2016 (WO-1021)",
    notes: ["The only car to the basement.", "2015: new hoist + governor ropes (work order ACIA-PJQYOE, after the Jan-2014 water damage); the 2015 scope also priced new car and counterweight buffers and a tail sheave."],
  },
  {
    car: 3,
    assetId: "asset-elev-3",
    tag: "EL-3",
    otisUnit: "507394",
    hoistway: { x0: 920.3, x1: 1023, y0: 510, y1: 594 },
    platform: { x0: 932.2, x1: 992.2, y0: 516, y1: 585 },
    rails: [917.8, 1007],
    front: { x0: 954, x1: 990, stack: "south" },
    rear: { x0: 956, x1: 990, stack: "south" },
    counterweight: { side: "north", strip: { x0: 1011, x1: 1023, y0: 510, y1: 594 }, inferred: "A rear door rules out a rear counterweight; drawn in the 12-in strip between the column-line beam and the north wall. Not surveyed — verify." },
    openings: [
      { level: "1", side: "front" },
      { level: "1", side: "rear" },
      { level: "2", side: "rear" },
      ...fronts(TYPICAL),
    ],
    lowest: "1",
    highest: "19",
    controller: { model: "ACA21290BJ2", made: "2012-01-06", installed: 2012, serial: "09591201", wiring: "AAA21290BO" },
    phase: "Phase 3 — youngest controller, defer to 2030+",
    status: "Operational",
    notes: ["Front and rear car doors: two door operators, two clutches, two detector edges — the 2015 worksheet's \"4\" door counts are Cars 1, 2 and 3-front plus 3-rear.", "Apr 2023: Otis quoted a drive replacement for unit 507394 \"PASS ELV 3\" — $35,228.53 (QTE-001641208); completion not on file."],
  },
];

/** The bank, CAD frame. */
export const BANK = {
  grid: { x: [743, 1007], y: [510, 606] },
  divider: 5, // in — overhead divider beams 823.3→828.3 and 915.3→920.3
  /** Front wall hall face (typical floors) and the rear wall (L1 interior wall / light-court wall above). */
  hallFace: 501,
  rearWall: { y0: 594, y1: 599 },
  sillLine: 514,
  /** Outer walls at L1 (inner faces 727 / 1023). */
  outerWalls: { south: [722, 727], north: [1023, 1028] },
  /** One ~44-in steel window centred on each hoistway in the light-court wall, typical floors (A-GLAZ-XIST). */
  windows: [[764.5, 808.5], [852.5, 897.5], [941.5, 985.5]],
  railNote: RAIL_NOTE,
} as const;

export const stopsOf = (car: Car) => [...new Set(car.openings.map((o) => o.level))];
export const travelOf = (car: Car) => levelById(car.highest).elev - levelById(car.lowest).elev;

/**
 * Equipment values the drawings don't give. Each is either from a record in this
 * portal (with its source) or marked NOMINAL — a typical value used only to draw
 * the part at a believable size, never shown as a measured figure.
 */
export const EQUIPMENT = {
  /** Geared traction with a variable-frequency drive: nameplate model "MVS" = "GEAR ELEVONIC VAR. FREQ.
   *  CONTROL" (Otis sheet 15); confirmed 2026-12-07 as Otis 18ATF (TAB 20000A) + TAA20000E29 20 HP motor. */
  geared: true,
  control: "Otis Elevonic E311VF (\"MVS\" — geared 18ATF machine, variable-frequency AC drive); controllers dated 1995, 2006 and 2012 (Cars 1, 2, 3 — asset records)",
  /** The one controller nameplate photographed (machine room, 2020-03-01, IMG_4696). */
  nameplate: {
    salesNo: "E311VF-507392",
    serial: "0439529",
    model: "A**21290R \"MVS\"",
    supply: "208 V, 3-phase, 60 Hz, 22 A",
    motor: "20 HP",
    wiring: "ADA21290T",
    date: "1995-02-13",
    listing: "CSA B44.1 / ASME A17.5 LR94059 · assembled in Mexico",
  },
  /** Otis sheet 1: a line transformer (TRL) is furnished for supplies under 440 V — each cabinet has the 3-coil TRL. */
  powerPath: ["Mainline disconnect (by others)", "TRL line transformer (208 V up to the drive's class)", "CBR drive breaker", "DBSS variable-frequency drive", "Hoist motor (U V W)", "RDB braking resistors"],
  /** Safety chain, in series order (Otis sheet 2A "MVS" safety chain, IMG_4697). */
  safetyChain: ["TES car-top emergency stop", "EEC car-top emergency-exit contact", "SOS car-safety switch", "O1S governor overspeed switch", "8LS top final limit", "7LS bottom final limit", "PES pit stop switch", "CWBS counterweight buffer switch", "BFS car buffer switch", "PDS pit door switch", "DS hall-door contacts, every landing", "GS car gate switch"],
  /** Directional limits per the learn-run note on the controller door (IMG_4713): 6LS top (109–110), 5LS bottom (107–108). */
  limits: { directionalTop: "6LS", directionalBottom: "5LS", finalTop: "8LS", finalBottom: "7LS" },
  doorOperator: "Otis AT400, 110 VDC (field change marked on Otis sheet 3)",
  carFixtures: "Innovation Industries car operating panels (WD1001 rev L, Mar 2014) — front and rear button sets",
  compensation: "Compensation chains — ThyssenKrupp log, Dec 2018: \"comp chain is clipping final limit\"",
  /** NOMINAL drive-sheave pitch diameter, in — drawing size only. */
  sheaveDiameter: 30,
  /** NOMINAL hoist ropes per car — drawing count only (the 2015 scope priced one rope SET per car). */
  hoistRopes: 6,
  /** NOMINAL pit depth below the lowest landing, in — not surveyed. */
  pitDepthNominal: 66,
  /** Where each car is parked in the 3D model (a landing it serves). */
  park: { 1: "14", 2: "9", 3: "1" } as Record<CarId, LevelId>,
  machineMeta: "Otis 18ATF geared traction (TAB 20000A, 15 L synthetic oil, 1.6 A DC brake) · TAA20000E29 20 HP / 14.6 kW 380V 39Hz VVVF motor · 500 FPM / ~2,000 lb (909 kg) · Elevonic E311VF controls",
  /** Open items, from asset notes, work orders and records in this portal. */
  open: [
    { when: "Now", text: "Car 1: Elevator Watch has read no floor since Aug 2026 — out of service or display dark" },
    { when: "Phase 1", text: "Car 1: replace the original 1995 controller (boards hard to source)" },
    { when: "Verify", text: "Car 2: fire-service panel reported not working (2016) — WO-1021" },
    { when: "Verify", text: "Riding lanterns reported not working in March 2016 — WO-1022" },
    { when: "Verify", text: "Compensation chain clipping a final limit (TK log, Dec 2018)" },
    { when: "Verify", text: "Car 3 drive replacement quoted by Otis Apr 2023 ($35,228.53) — completion not on file" },
    { when: "Phase 2", text: "Car 2: controller swap budgeted 2028+" },
    { when: "Phase 3", text: "Car 3: youngest controller board set (2012), defer to 2030+" },
  ],
};

/** Questions the records leave open — shown on the page, never papered over in the drawings. */
export const OPEN_QUESTIONS = [
  "Drive sheave pitch diameter and hoist rope count/size (machine confirmed Otis 18ATF / TAB 20000A and governor rope confirmed 1/2\" 8×21 on 2026-12-07; 1:1 roping still assumed)",
  "Counterweight positions (drawn in the free strip beside each car — not yet surveyed in hoistway)",
  "Pit depths and buffer model/stroke (the safety chain has BFS/CWBS switches, which confirms oil buffers)",
  "Ground-floor entrance width: 56 in on the CAD, 4'-2\" on the lobby elevation, 36 in on every typical floor",
  "Which controller serves which car: the cabinet wired for rear stops G and 2 carries a group board labelled C507394 (Car 3's Otis unit) but a main board labelled 507392 — boards may have been swapped",
];
