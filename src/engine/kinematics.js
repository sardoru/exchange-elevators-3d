// Pure, deterministic time-based elevator kinematics & cinematic camera spline
// locked directly to timing.json and ElevenLabs v4 narration timestamps.
// Given ANY time t (in seconds, out of order), evalFilmState(t) returns exact
// camera pose, car elevations, velocities (FPM), motor Hz (0-39 Hz), brake lift,
// RDB thermal glow, door openings, cabinet door open, safety chain, ring pulse, & mod morph.
import { CARS, LEVEL_Y, MR, EQUIPMENT, floorLabelAtY } from "./truth.js";

const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
const quintic = (t) => {
  const x = clamp(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const quinticDeriv = (t) => {
  const x = clamp(t);
  return 30 * x * x * (1 - x) * (1 - x);
};

function lerpVec3(a, b, k) {
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
}

// Smooth S-curve elevator trip between y0 and y1 over [t0, t1], returning { y, velFps, rdbGlow }
function evalTrip(t, t0, t1, y0, y1) {
  if (t <= t0) return { y: y0, velFps: 0, moving: 0, braking: 0 };
  if (t >= t1) return { y: y1, velFps: 0, moving: 0, braking: 0 };
  const dur = t1 - t0;
  const u = (t - t0) / dur;
  const s = quintic(u);
  const dsdt = quinticDeriv(u) / dur;
  const y = lerp(y0, y1, s);
  const velFps = (y1 - y0) * dsdt;
  const moving = clamp(Math.abs(velFps) / 1.2);
  // Dynamic braking energy peaks during deceleration (u in 0.55..0.98)
  const braking = u > 0.52 ? Math.sin(clamp((u - 0.52) / 0.46) * Math.PI) : 0;
  return { y, velFps, moving, braking };
}

// Evaluate a smooth door open-hold-close cycle
function evalDoorCycle(t, tOpenStart, tOpenEnd, tCloseStart, tCloseEnd) {
  if (t <= tOpenStart || t >= tCloseEnd) return 0;
  if (t < tOpenEnd) return smooth((t - tOpenStart) / (tOpenEnd - tOpenStart));
  if (t <= tCloseStart) return 1;
  return 1 - smooth((t - tCloseStart) / (tCloseEnd - tCloseStart));
}

// Keyframed continuous camera rail (every transition is smooth quintic ease; zero jarring jumps)
const c1 = CARS[0];
const c2 = CARS[1];
const c3 = CARS[2];
const MR_Y = MR.y;

const CAM_KEYS = [
  // C01: Hero cover frame at t=0 — ENTIRE 21-story Exchange Building (ground arches to Beaux-Arts mansard roof) on RIGHT 55%!
  { t: 0.0, pos: [356, 152, 290], target: [-74, 114, 24], fov: 37, shellOp: 0.14, shellEdge: 0.2, eastOp: 0.92 },
  { t: 10.5, pos: [236, 138, 178], target: [-36, 112, 14], fov: 36, shellOp: 0.11, shellEdge: 0.16, eastOp: 0.85 },
  { t: 17.5, pos: [74, 34, 58], target: [-12, 10, 4], fov: 36, shellOp: 0.06, shellEdge: 0.1, eastOp: 0.25 },
  { t: 22.2, pos: [-32, 22, -26], target: [2, 11, c3.zc + 3.5], fov: 36, shellOp: 0.04, shellEdge: 0.08, eastOp: 0.25 },
  { t: 26.8, pos: [62, 155, 64], target: [-10, 175, 4], fov: 36, shellOp: 0.05, shellEdge: 0.09, eastOp: 0.35 },

  // C02: Level 21 Machine Room — Otis Blue 18ATF geared machines, 20 HP motor, 1.6 A DC brake, E-CAR governor (RIGHT hero!)
  { t: 29.8, pos: [-14, MR_Y + 12.5, 22], target: [-1.5, MR_Y + 2.0, 2.5], fov: 35, shellOp: 0.025, shellEdge: 0.05, eastOp: 0.4 },
  { t: 36.5, pos: [-11.5, MR_Y + 6.8, c2.zc + 11.5], target: [c2.xc - 2.2, MR_Y + 1.8, c2.zc + 0.5], fov: 34, shellOp: 0.015, shellEdge: 0.03, eastOp: 0.3 },
  { t: 44.0, pos: [-9.2, MR_Y + 5.2, c2.zc + 7.2], target: [c2.machine.sheavePos[0] - 1.6, MR_Y + 1.8, c2.zc - 1.2], fov: 32, shellOp: 0.01, shellEdge: 0.02, eastOp: 0.3 },
  { t: 51.0, pos: [-9.5, MR_Y + 4.8, c2.zc + 6.8], target: [c2.machine.sheavePos[0] - 1.4, MR_Y + 1.8, c2.zc - 0.5], fov: 33, shellOp: 0.01, shellEdge: 0.02, eastOp: 0.3 },
  { t: 56.5, pos: [-10.5, MR_Y + 4.8, c2.governor.z + 6.5], target: [c2.governor.x - 1.2, MR_Y + 1.4, c2.governor.z + 0.8], fov: 32, shellOp: 0.01, shellEdge: 0.02, eastOp: 0.3 },

  // C03: Open Otis Elevonic E311VF Cabinet — shooting cleanly down the aisle between Car 1 & Car 2 machines (ZERO obstruction!)
  { t: 62.5, pos: [-2.5, MR_Y + 5.8, MR.controllers[0].z - 4.8], target: [MR.controllers[0].x, MR_Y + 3.6, MR.controllers[0].z - 1.2], fov: 36, shellOp: 0.01, shellEdge: 0.02, eastOp: 0.3 },
  { t: 69.0, pos: [1.6, MR_Y + 4.1, MR.controllers[0].z - 3.4], target: [MR.controllers[0].x, MR_Y + 3.4, MR.controllers[0].z - 0.6], fov: 34, shellOp: 0.008, shellEdge: 0.015, eastOp: 0.2 },
  { t: 75.5, pos: [2.4, MR_Y + 2.5, MR.controllers[0].z - 2.8], target: [MR.controllers[0].x, MR_Y + 1.9, MR.controllers[0].z - 0.2], fov: 34, shellOp: 0.008, shellEdge: 0.015, eastOp: 0.2 },
  { t: 81.0, pos: [2.2, MR_Y + 5.6, MR.controllers[0].z - 3.0], target: [MR.controllers[0].x, MR_Y + 5.2, MR.controllers[0].z - 0.4], fov: 34, shellOp: 0.008, shellEdge: 0.015, eastOp: 0.2 },
  { t: 87.5, pos: [-8.5, MR_Y + 6.4, 10.5], target: [MR.controllers[1].x, MR_Y + 4.0, 2.8], fov: 38, shellOp: 0.012, shellEdge: 0.025, eastOp: 0.25 },
  { t: 95.5, pos: [-9.5, MR_Y + 7.2, 12.5], target: [MR.controllers[1].x, MR_Y + 3.8, 2.2], fov: 38, shellOp: 0.015, shellEdge: 0.03, eastOp: 0.25 },

  // C04: Mid-tower cutaway — Live 3-Car 500 FPM kinematics (East lobby slabs fade out so cars & counterweights shine!)
  { t: 99.5, pos: [42, 134, 34], target: [-6, 120, 4], fov: 36, shellOp: 0.03, shellEdge: 0.06, eastOp: 0.0 },
  { t: 109.0, pos: [34, 126, 22], target: [-4, 120, c3.zc + 6.5], fov: 35, shellOp: 0.02, shellEdge: 0.04, eastOp: 0.0 },
  { t: 117.5, pos: [34, 148, 22], target: [-4, 142, c3.zc + 6.5], fov: 35, shellOp: 0.02, shellEdge: 0.04, eastOp: 0.0 },
  { t: 121.5, pos: [32, 150, 20], target: [-4, 144, c3.zc + 5.5], fov: 34, shellOp: 0.018, shellEdge: 0.035, eastOp: 0.0 },

  // C05: Car 3 Sling, AT400 Opener + DOCB + Helical Tensioner, Hall Door Backside Macro (Rollers/Relating/Spirator/Clutch/Tie-Rod/Interlock) & 110 VAC MVS Safety Chain!
  { t: 125.0, pos: [17.5, LEVEL_Y["13"] + 7.2, c3.zc + 11.0], target: [c3.xc - 1.5, LEVEL_Y["13"] + 4.8, c3.zc + 3.8], fov: 35, shellOp: 0.012, shellEdge: 0.025, eastOp: 0.0 },
  // 132.2s–143.5s: Car-Top Otis AT400 110 VDC Door Opener (DOCB box, motor+gearbox, flanged pulley, closed-loop toothed belt & 3D helical belt tensioner!)
  { t: 132.5, pos: [9.4, LEVEL_Y["13"] + 11.1, -4.4], target: [2.6, LEVEL_Y["13"] + 8.95, -8.3], fov: 31, shellOp: 0.008, shellEdge: 0.016, eastOp: 0.0 },
  { t: 139.5, pos: [7.6, LEVEL_Y["13"] + 10.6, -5.6], target: [2.7, LEVEL_Y["13"] + 9.05, -9.2], fov: 29, shellOp: 0.008, shellEdge: 0.016, eastOp: 0.0 },
  // 144.0s–146.8s: Brief peek at Car 3's rear AT400 opener (west side, RDOCB)
  { t: 144.4, pos: [-13.0, LEVEL_Y["13"] + 9.6, -11.2], target: [-2.2, LEVEL_Y["13"] + 8.6, -7.8], fov: 34, shellOp: 0.008, shellEdge: 0.016, eastOp: 0.0 },
  // 148.2s–188.0s: INSIDE THE CLEAR SHAFT POCKET (x=-1.65..-1.95 puts north rails & governor ropes completely behind/outside lens!)
  // Full Hall Door Backside Macro framed cleanly on RIGHT 58% beside the left editorial spec column!
  // Spinning grooved hanger rollers, eccentric up-thrust rollers & dual crowned tracks (149s–156s)
  { t: 148.8, pos: [-1.85, LEVEL_Y["13"] + 7.75, -8.8], target: [3.35, LEVEL_Y["13"] + 7.65, -9.6], fov: 44, shellOp: 0.004, shellEdge: 0.01, eastOp: 0.0 },
  { t: 154.5, pos: [-1.70, LEVEL_Y["13"] + 7.75, -8.6], target: [3.35, LEVEL_Y["13"] + 7.68, -9.4], fov: 43, shellOp: 0.004, shellEdge: 0.01, eastOp: 0.0 },
  // Tilt cleanly down to Bottom Brass Door Gibs & Steel Fire Tabs gliding inside Twin-Groove Satin-Aluminum Sill (158.0s)!
  { t: 158.0, pos: [1.45, LEVEL_Y["13"] + 2.05, -8.55], target: [3.42, LEVEL_Y["13"] + 0.06, -9.05], fov: 36, shellOp: 0.004, shellEdge: 0.01, eastOp: 0.0 },
  { t: 161.2, pos: [-1.95, LEVEL_Y["13"] + 7.95, -8.3], target: [3.35, LEVEL_Y["13"] + 7.90, -9.1], fov: 44, shellOp: 0.004, shellEdge: 0.01, eastOp: 0.0 },
  { t: 166.5, pos: [-1.85, LEVEL_Y["13"] + 8.05, -8.5], target: [3.35, LEVEL_Y["13"] + 7.95, -9.2], fov: 43, shellOp: 0.004, shellEdge: 0.01, eastOp: 0.0 },
  // Tighter on Windowed Spirator Clock-Spring Reel (stationary arbor + ratchet pawl), 2:1 Turnbuckle & AT400 Helical Belt Tensioner above (168.5s–172.5s)
  { t: 169.2, pos: [-1.25, LEVEL_Y["13"] + 8.45, -9.2], target: [3.35, LEVEL_Y["13"] + 8.30, -10.2], fov: 38, shellOp: 0.004, shellEdge: 0.01, eastOp: 0.0 },
  // Full 5-Phase Stop Sequence (173.4s–187.8s): Scissor Clutch Vanes -> Pickup Rollers -> Bellcrank & Vertical Tie-Rod -> Interlock L-Hook/Keeper/DS Contact -> 2:1 Open & Close!
  { t: 174.0, pos: [-1.85, LEVEL_Y["13"] + 7.55, -8.8], target: [3.35, LEVEL_Y["13"] + 7.45, -9.6], fov: 44, shellOp: 0.004, shellEdge: 0.01, eastOp: 0.0 },
  { t: 182.5, pos: [-2.00, LEVEL_Y["13"] + 7.65, -8.4], target: [3.35, LEVEL_Y["13"] + 7.55, -9.2], fov: 45, shellOp: 0.004, shellEdge: 0.01, eastOp: 0.0 },
  { t: 187.4, pos: [-1.85, LEVEL_Y["13"] + 7.55, -8.8], target: [3.35, LEVEL_Y["13"] + 7.45, -9.6], fov: 44, shellOp: 0.004, shellEdge: 0.01, eastOp: 0.0 },
  // 188.6s–196.4s: Pull back cleanly for glowing 110 VAC MVS Safety Chain & brake clamp!
  { t: 190.2, pos: [28.0, LEVEL_Y["13"] + 8.5, c3.zc + 20.0], target: [c3.xc - 2.0, LEVEL_Y["13"] + 3.5, c3.zc + 6.0], fov: 37, shellOp: 0.02, shellEdge: 0.04, eastOp: 0.0 },
  { t: 196.2, pos: [34.0, LEVEL_Y["8"], 26.0], target: [-4, LEVEL_Y["4"], 4], fov: 37, shellOp: 0.02, shellEdge: 0.04, eastOp: 0.0 },

  // C06: Plunge into the Pits — Car 2 deeper Basement pit, red BFS/CWBS oil buffers, spinning tail sheave, PES & 7LS (unobstructed!)
  { t: 199.8, pos: [26, -6.5, 22], target: [-3, -13.5, 3.5], fov: 36, shellOp: 0.015, shellEdge: 0.03, eastOp: 0.0 },
  { t: 206.8, pos: [17, -11.5, 13.5], target: [c2.xc - 2.2, c2.pitY + 2.4, c2.zc + 2.8], fov: 35, shellOp: 0.012, shellEdge: 0.025, eastOp: 0.0 },
  { t: 214.1, pos: [24, -6.5, 19], target: [-3, -12.0, 3.0], fov: 36, shellOp: 0.015, shellEdge: 0.03, eastOp: 0.0 },

  // C07: Target 2027 Non-Proprietary Modernization (Sheet M-01) — Level 21 Hero Sweep (18ATF + Mod Cabinets + UCMP Gripper + CEDES!)
  { t: 217.8, pos: [-18, MR_Y + 11.5, 24], target: [-0.5, MR_Y + 2.8, 3.5], fov: 36, shellOp: 0.02, shellEdge: 0.04, eastOp: 0.25 },
  { t: 230.3, pos: [-13.5, MR_Y + 8.8, 19.5], target: [1.5, MR_Y + 3.2, 3.5], fov: 36, shellOp: 0.02, shellEdge: 0.04, eastOp: 0.25 },
  { t: 239.3, pos: [-14.0, MR_Y + 6.5, 15.5], target: [0.5, MR_Y + 2.2, 2.0], fov: 35, shellOp: 0.02, shellEdge: 0.04, eastOp: 0.25 },
  { t: 249.8, pos: [-18.5, MR_Y + 12.0, 24.5], target: [1.5, MR_Y + 3.0, 3.5], fov: 36, shellOp: 0.03, shellEdge: 0.06, eastOp: 0.4 },

  // C08: Majestic pull-back — ENTIRE 21-story Exchange Building tower silhouetted cleanly on RIGHT 55% for End Card + QR!
  { t: 254.8, pos: [350, 150, 286], target: [-80, 114, 28], fov: 37, shellOp: 0.15, shellEdge: 0.21, eastOp: 0.92 },
  { t: 266.5, pos: [364, 154, 270], target: [-84, 115, 26], fov: 37, shellOp: 0.16, shellEdge: 0.22, eastOp: 0.92 },
];

function evalCamera(t) {
  if (t <= CAM_KEYS[0].t) return { ...CAM_KEYS[0] };
  const last = CAM_KEYS[CAM_KEYS.length - 1];
  if (t >= last.t) return { ...last };
  for (let i = 0; i < CAM_KEYS.length - 1; i++) {
    const a = CAM_KEYS[i];
    const b = CAM_KEYS[i + 1];
    if (t >= a.t && t <= b.t) {
      const k = smooth((t - a.t) / (b.t - a.t));
      return {
        pos: lerpVec3(a.pos, b.pos, k),
        target: lerpVec3(a.target, b.target, k),
        fov: lerp(a.fov, b.fov, k),
        shellOp: lerp(a.shellOp, b.shellOp, k),
        shellEdge: lerp(a.shellEdge, b.shellEdge, k),
        eastOp: lerp(a.eastOp ?? 1, b.eastOp ?? 1, k),
      };
    }
  }
  return { ...last };
}

// Continuous multi-car choreography across the full 266.48s film
function evalCarMotion(carIdx, t) {
  const C = CARS[carIdx];
  let y = C.parkY;
  let velFps = 0;
  let braking = 0;
  let frontDoor = 0;
  let rearDoor = 0;
  let frontSqueeze = null;
  let frontUnlock = null;
  let rearSqueeze = null;
  let rearUnlock = null;

  if (carIdx === 0) {
    // Car 1 (18 stops: 1, 3-19): gentle service runs during C01, C04 & C08
    if (t < 27) {
      const tr = evalTrip(t, 2.0, 16.0, LEVEL_Y["14"], LEVEL_Y["8"]);
      y = tr.y; velFps = tr.velFps; braking = tr.braking;
    } else if (t < 96) {
      const tr = evalTrip(t, 76.0, 86.0, LEVEL_Y["8"], LEVEL_Y["14"]);
      y = tr.y; velFps = tr.velFps; braking = Math.max(tr.braking, t > 79.5 && t < 84.5 ? Math.sin(clamp((t - 79.5) / 5.0) * Math.PI) : 0);
    } else if (t < 250.3) {
      const tr = evalTrip(t, 102.0, 118.0, LEVEL_Y["14"], LEVEL_Y["17"]);
      y = tr.y; velFps = tr.velFps; braking = tr.braking;
    } else {
      const tr = evalTrip(t, 251.3, 265.8, LEVEL_Y["17"], LEVEL_Y["11"]);
      y = tr.y; velFps = tr.velFps; braking = tr.braking;
    }
  } else if (carIdx === 1) {
    // Car 2 (19 stops: ONLY BASEMENT car B, 1, 3-19): hero machine-room run in C02, Basement run in C04
    if (t < 27) {
      const tr = evalTrip(t, 10.0, 22.0, LEVEL_Y["5"], LEVEL_Y["B"]);
      y = tr.y; velFps = tr.velFps; braking = tr.braking;
    } else if (t < 60) {
      const tr = evalTrip(t, 45.2, 57.5, LEVEL_Y["B"], LEVEL_Y["10"]);
      y = tr.y; velFps = tr.velFps; braking = tr.braking;
    } else if (t < 96) {
      y = LEVEL_Y["10"];
    } else if (t < 196.3) {
      const tr = evalTrip(t, 104.0, 120.0, LEVEL_Y["10"], LEVEL_Y["B"]);
      y = tr.y; velFps = tr.velFps; braking = tr.braking;
    } else if (t < 250.3) {
      // Hold above Basement during C06 Pit shot so oil buffers below Car 2 are crystal clear!
      y = LEVEL_Y["1"];
      if (t < 200.3) {
        const tr = evalTrip(t, 196.3, 200.1, LEVEL_Y["B"], LEVEL_Y["1"]);
        y = tr.y; velFps = tr.velFps; braking = tr.braking;
      }
    } else {
      const tr = evalTrip(t, 251.3, 265.8, LEVEL_Y["1"], LEVEL_Y["9"]);
      y = tr.y; velFps = tr.velFps; braking = tr.braking;
    }
  } else if (carIdx === 2) {
    // Car 3 (19 stops: ONLY REAR DOOR car 1R & 2R): C01 rear door 2R demo, C04 hero 9->13 trip, C05 AT400 & Hall Door Backside!
    if (t < 27) {
      const tr = evalTrip(t, 4.0, 14.0, LEVEL_Y["1"], LEVEL_Y["2"]);
      y = tr.y; velFps = tr.velFps; braking = tr.braking;
      rearDoor = evalDoorCycle(t, 21.5, 23.0, 25.4, 26.8);
    } else if (t < 96) {
      const tr = evalTrip(t, 30.0, 42.0, LEVEL_Y["2"], LEVEL_Y["9"]);
      y = tr.y; velFps = tr.velFps; braking = tr.braking;
    } else if (t < 122) {
      // C04 HERO TRIP: Floor 9 -> Floor 13 while counterweight passes descending!
      const tr = evalTrip(t, 109.2, 118.4, LEVEL_Y["9"], LEVEL_Y["13"]);
      y = tr.y; velFps = tr.velFps; braking = tr.braking;
    } else if (t < 196.7) {
      // C05 HERO AT400 OPENER + HALL DOOR BACKSIDE SEQUENCE at Floor 13!
      y = LEVEL_Y["13"];
      if (t < 143.5) {
        // Phase A (134.8s–143.0s): Smooth AT400 opener belt + tensioner pulley demo
        frontDoor = evalDoorCycle(t, 136.0, 138.2, 140.4, 142.4) * 0.65;
        frontSqueeze = evalDoorCycle(t, 135.2, 135.8, 142.6, 143.1);
        frontUnlock = evalDoorCycle(t, 135.6, 136.0, 142.4, 142.8);
      } else if (t < 147.5) {
        // Brief rear AT400 opener peek (144.2s–147.0s)
        rearDoor = evalDoorCycle(t, 144.2, 145.4, 146.0, 147.2) * 0.6;
        rearSqueeze = evalDoorCycle(t, 143.8, 144.2, 147.2, 147.5);
        rearUnlock = rearSqueeze;
      } else if (t < 159.9) {
        // Phase B1 (150.2s–159.6s): Live Roller & Sill-Gib Demo synced right to "spinning hanger rollers, up-thrust rollers, guided by gibs in the sill below"!
        frontSqueeze = evalDoorCycle(t, 150.2, 150.8, 159.1, 159.7);
        frontUnlock = evalDoorCycle(t, 150.6, 151.1, 158.9, 159.5);
        frontDoor = evalDoorCycle(t, 151.2, 154.6, 156.2, 158.9) * 0.56;
      } else if (t < 173.3) {
        // Phase B2 (160.2s–172.8s): 2:1 Relating cable + rotating brass sheave + Spirator clock-spring pull-shut demo!
        frontDoor = evalDoorCycle(t, 161.2, 164.6, 168.4, 171.8) * 0.88;
        frontSqueeze = evalDoorCycle(t, 160.2, 160.8, 172.0, 172.6);
        frontUnlock = evalDoorCycle(t, 160.6, 161.1, 171.8, 172.3);
      } else {
        // Phase C (174.4s–188.0s): Explicit 5-Phase Stop Sequence synced word-for-word to Andrea's narration!
        //   174.4–176.4: Clutch twin vanes SQUEEZE pickup rollers
        //   177.4–179.4: Pickup lever LIFTS interlock hook off keeper & opens DS contact
        //   181.4–183.8: Carrying both 2-speed doors OPEN
        //   184.3–186.2: Doors CLOSE smoothly under spirator tension
        //   186.2–187.0: Interlock hook DROPS onto keeper & DS contact closes
        //   187.0–187.8: Clutch vanes RELEASE open
        frontSqueeze = evalDoorCycle(t, 174.4, 176.0, 187.0, 187.8);
        frontUnlock = evalDoorCycle(t, 177.4, 179.0, 186.2, 187.0);
        frontDoor = evalDoorCycle(t, 181.4, 183.6, 184.3, 186.2);
      }
    } else if (t < 250.3) {
      y = LEVEL_Y["13"];
    } else {
      const tr = evalTrip(t, 251.3, 265.8, LEVEL_Y["13"], LEVEL_Y["6"]);
      y = tr.y; velFps = tr.velFps; braking = tr.braking;
    }
  }

  // Brake lifts 0.55s ahead of motion (and explicitly lifts at 44.5s during C02 machine demo!)
  let brakeLift = Math.abs(velFps) > 0.04 ? 1 : 0;
  if (carIdx === 1 && t >= 44.3 && t <= 58.2) {
    brakeLift = evalDoorCycle(t, 44.3, 45.0, 57.5, 58.1);
  }
  if (carIdx === 2 && t >= 108.6 && t <= 119.0) {
    brakeLift = Math.max(brakeLift, evalDoorCycle(t, 108.6, 109.2, 118.4, 118.9));
  }

  // Authentic motor VVVF frequency proportional to speed (max 39 Hz at 500 FPM = 8.333 ft/s)
  const speedFpm = Math.min(EQUIPMENT.speedFpm, Math.abs(velFps) * 60);
  const driveHz = (speedFpm / EQUIPMENT.speedFpm) * 39.0;
  // Exact angular position of sheave & governor from car elevation (rad = dy / R)
  const sheaveAngle = (y - C.lowY) / C.machine.sheaveR;
  const govAngle = (y - C.lowY) / C.governor.R;

  return {
    car: C.car,
    y,
    cwtY: C.cwtYAt(y),
    floor: floorLabelAtY(y),
    velFps,
    speedFpm,
    driveHz,
    brakeLift,
    rdbGlow: braking,
    frontDoor,
    rearDoor,
    frontSqueeze,
    frontUnlock,
    rearSqueeze,
    rearUnlock,
    sheaveAngle,
    govAngle,
  };
}

export function evalFilmState(t) {
  const cam = evalCamera(t);
  const cars = [evalCarMotion(0, t), evalCarMotion(1, t), evalCarMotion(2, t)];

  // Car 1 E311VF Cabinet double doors swing open during C03 (61.5s .. 95.5s)
  const cab1DoorOpen = evalDoorCycle(t, 61.5, 64.2, 94.5, 96.0);
  const cab23DoorOpen = evalDoorCycle(t, 84.5, 86.5, 94.5, 96.0) * 0.65;

  // Hide Car 3 cab walls/roof during the Hoistway Hall-Door Backside Macro (147.8s .. 188.5s)
  // so only the car sill, AT400 opener + belt tensioner, and twin clutch vanes sit in front of the hall door!
  const car3CabCutaway = t >= 147.6 && t <= 188.4;

  // 1P-8P 3-car proprietary RCB group ring pulse intensity
  const ringVisible = (t >= 83.5 && t <= 97.5) || (t >= 228.3 && t <= 235.3);
  const ringPhase = (t * 0.35) % 1;

  // 110 VAC MVS Safety Chain glow during C05 finale (188.2s .. 196.2s)
  let safetyIntensity = 0;
  if (t >= 188.2 && t <= 196.2) {
    safetyIntensity = evalDoorCycle(t, 188.2, 189.6, 195.0, 196.2);
    // Momentary safety-chain drop when narrator says "brake clamps immediately" (193.5s..194.8s)
    if (t >= 193.5 && t <= 194.8) safetyIntensity = 0.12;
  }

  // Target 2027 Non-Proprietary Modernization phased reveal during C07 (229.8s .. 266.5s)
  const modCar = [
    t < 231.8 ? 0 : smooth((t - 231.8) / 2.2),
    t < 244.3 ? 0 : smooth((t - 244.3) / 2.0),
    t < 246.8 ? 0 : smooth((t - 246.8) / 2.0),
  ];
  const showGripper = t >= 237.8;
  const showCedesTape = t >= 240.5;

  return {
    t,
    cam,
    cars,
    cabDoors: [cab1DoorOpen, cab23DoorOpen, cab23DoorOpen],
    car3CabCutaway,
    ringVisible,
    ringPhase,
    safetyIntensity,
    modCar,
    showGripper,
    showCedesTape,
  };
}
