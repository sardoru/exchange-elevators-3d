// Generates index.html, compositions/world-3d.html, compositions/c01..c08.html,
// and synchronized WebVTT captions + chapter tracks directly from timing.json & ElevenLabs word timestamps.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(new URL("..", import.meta.url).pathname);
const timing = JSON.parse(readFileSync(join(ROOT, "timing.json"), "utf8"));
const narration = JSON.parse(readFileSync(join(ROOT, "narration.json"), "utf8"));
mkdirSync(join(ROOT, "compositions"), { recursive: true });
mkdirSync(join(ROOT, "renders"), { recursive: true });

const byId = Object.fromEntries(timing.scenes.map((s) => [s.id, s]));

// Shared font-face & editorial darkroom CSS for overlay sub-compositions (zero external fetches)
const FONT_CSS = `
@font-face { font-family: "Playfair Display"; src: url("assets/fonts/playfair-display-600.woff2") format("woff2"); font-weight: 600; font-style: normal; }
@font-face { font-family: "Inter"; src: url("assets/fonts/inter.woff2") format("woff2"); font-weight: 400 700; font-style: normal; }
@font-face { font-family: "JetBrains Mono"; src: url("assets/fonts/jetbrains-mono-400.woff2") format("woff2"); font-weight: 400; font-style: normal; }
`;

const BASE_OVERLAY_CSS = `
${FONT_CSS}
#root {
  position: absolute;
  inset: 0;
  pointer-events: none;
  color: #f2f1ec;
  font-family: "Inter", sans-serif;
  -webkit-font-smoothing: antialiased;
}
.scrim-left {
  position: absolute;
  left: 0; top: 0; bottom: 0; width: 46%;
  background: linear-gradient(90deg, rgba(11,13,18,0.82) 0%, rgba(11,13,18,0.46) 56%, rgba(11,13,18,0) 100%);
}
.scrim-bottom {
  position: absolute;
  left: 0; right: 0; bottom: 0; height: 34%;
  background: linear-gradient(0deg, rgba(11,13,18,0.84) 0%, rgba(11,13,18,0.38) 52%, rgba(11,13,18,0) 100%);
}
.kicker {
  font-family: "JetBrains Mono", monospace;
  font-size: 28px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--accent, #d4a24c);
  line-height: 1.2;
}
.title {
  font-family: "Playfair Display", serif;
  font-weight: 600;
  font-size: 62px;
  line-height: 1.08;
  letter-spacing: -0.015em;
  color: #f2f1ec;
  margin-top: 14px;
}
.sub {
  font-family: "Inter", sans-serif;
  font-weight: 400;
  font-size: 30px;
  line-height: 1.38;
  color: #cdd2dc;
  margin-top: 18px;
}
.rule {
  width: 92px;
  height: 2px;
  background: var(--accent, #d4a24c);
  margin-top: 22px;
}
.spec-list {
  margin-top: 26px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.spec-item {
  border-left: 3px solid var(--accent, #d4a24c);
  padding: 8px 0 8px 20px;
  background: linear-gradient(90deg, rgba(11,13,18,0.78) 0%, rgba(11,13,18,0.18) 100%);
}
.spec-item.cyan { border-left-color: #4ec3dc; }
.spec-item.blue { border-left-color: #3d8be0; }
.spec-item.amber { border-left-color: #f09a36; }
.spec-item.coral { border-left-color: #e05a47; }
.spec-label {
  font-family: "JetBrains Mono", monospace;
  font-size: 28px;
  color: #f0c878;
  letter-spacing: 0.04em;
}
.spec-item.cyan .spec-label { color: #7ae2f5; }
.spec-item.blue .spec-label { color: #7ab8f5; }
.spec-item.amber .spec-label { color: #ffbe66; }
.spec-item.coral .spec-label { color: #f28678; }
.spec-val {
  font-family: "Inter", sans-serif;
  font-size: 28px;
  color: #f2f1ec;
  margin-top: 4px;
  line-height: 1.28;
}
.lower-band {
  position: absolute;
  left: 112px;
  right: 112px;
  bottom: 92px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 36px;
}
.callout-box {
  max-width: 720px;
}
.mono-val {
  font-family: "JetBrains Mono", monospace;
  font-variant-numeric: tabular-nums;
}
`;

// ── 1. Master Continuous 3D Canvas Composition (compositions/world-3d.html) ──
const world3dHtml = `<!doctype html>
<html lang="en">
  <head><meta charset="UTF-8" /><title>world-3d</title></head>
  <body>
    <template id="world-3d-template">
      <style>
        ${FONT_CSS}
        #root {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          background: #0b0d12;
          overflow: hidden;
        }
        #gl-canvas {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
        }
        .vignette {
          position: absolute;
          inset: 0;
          pointer-events: none;
          background: radial-gradient(ellipse 84% 82% at 54% 48%, rgba(11,13,18,0) 56%, rgba(8,10,14,0.42) 100%);
        }
        /* Subtle live kinematic telemetry strip shown ONLY during active motion chapters (C02 & C04) */
        #live-telem {
          position: absolute;
          right: 112px;
          bottom: 92px;
          display: flex;
          gap: 28px;
          padding: 16px 26px;
          background: rgba(11, 13, 18, 0.84);
          border: 1px solid rgba(212, 162, 76, 0.35);
          border-radius: 6px;
          opacity: 0;
          pointer-events: none;
        }
        .telem-col { display: flex; flex-direction: column; gap: 4px; min-width: 120px; }
        .telem-k {
          font-family: "JetBrains Mono", monospace;
          font-size: 28px;
          color: #a5aab6;
          letter-spacing: 0.06em;
        }
        .telem-v {
          font-family: "JetBrains Mono", monospace;
          font-size: 32px;
          color: #f0c878;
          font-variant-numeric: tabular-nums;
        }
      </style>
      <div id="root" data-composition-id="world-3d" data-width="1920" data-height="1080">
        <canvas id="gl-canvas" width="1920" height="1080" data-layout-ignore></canvas>
        <div class="vignette" data-layout-ignore></div>
        <div id="live-telem" data-layout-ignore>
          <div class="telem-col"><span class="telem-k" id="tk-car">CAR 3</span><span class="telem-v" id="tv-fl">FL 9</span></div>
          <div class="telem-col"><span class="telem-k" id="tk-2">SPEED</span><span class="telem-v" id="tv-fpm">0 FPM</span></div>
          <div class="telem-col"><span class="telem-k" id="tk-3">DRIVE</span><span class="telem-v" id="tv-hz">0.0 Hz</span></div>
          <div class="telem-col"><span class="telem-k" id="tk-4">BRAKE</span><span class="telem-v" id="tv-brk">SET</span></div>
        </div>
      </div>
      <script>
        (function () {
          const rootEl = document.querySelector('[data-composition-id="world-3d"]');
          const canvas = rootEl.querySelector("#gl-canvas");
          const telem = rootEl.querySelector("#live-telem");
          const tkCar = rootEl.querySelector("#tk-car");
          const tk2 = rootEl.querySelector("#tk-2");
          const tk3 = rootEl.querySelector("#tk-3");
          const tk4 = rootEl.querySelector("#tk-4");
          const tvFl = rootEl.querySelector("#tv-fl");
          const tvFpm = rootEl.querySelector("#tv-fpm");
          const tvHz = rootEl.querySelector("#tv-hz");
          const tvBrk = rootEl.querySelector("#tv-brk");

          const engine = window.ExchangeElevator3D.createElevatorBankScene(canvas, {
            width: 1920,
            height: 1080,
            maxDpr: 1,
            shellUrl: "assets/3d/exchange-shell.glb",
            dracoPath: "assets/3d/draco/",
          });

          let lastRendered = -999;
          let readyDone = false;

          function drawFrame(t) {
            if (Math.abs(t - lastRendered) < 1e-4 && readyDone) return;
            lastRendered = t;
            const st = engine.renderAt(t);

            // Drive live telemetry from the exact same physical model during C02 (Car 2), C04 (Car 3) & C05 Door Stop!
            const inC02 = t >= 42.5 && t <= 59.0;
            const inC04 = t >= 107.0 && t <= 121.2;
            const inC05Door = t >= 173.2 && t <= 188.0;
            if (inC02 || inC04) {
              const cs = inC02 ? st.cars[1] : st.cars[2];
              const fade = inC02
                ? Math.min(1, (t - 42.5) / 0.6, (59.0 - t) / 0.6)
                : Math.min(1, (t - 107.0) / 0.6, (121.2 - t) / 0.6);
              telem.style.opacity = String(Math.max(0, Math.min(1, fade)));
              tkCar.textContent = inC02 ? "CAR 2" : "CAR 3";
              tk2.textContent = "SPEED";
              tk3.textContent = "DRIVE";
              tk4.textContent = "BRAKE";
              tvFl.textContent = "FL " + cs.floor;
              tvFpm.textContent = Math.round(cs.speedFpm) + " FPM";
              tvHz.textContent = cs.driveHz.toFixed(1) + " Hz";
              tvBrk.textContent = cs.brakeLift > 0.4 ? "LIFT" : "SET";
              tvBrk.style.color = cs.brakeLift > 0.4 ? "#7ae2f5" : "#f0c878";
            } else if (inC05Door) {
              const cs = st.cars[2];
              const fade = Math.min(1, (t - 173.2) / 0.5, (188.0 - t) / 0.5);
              telem.style.opacity = String(Math.max(0, Math.min(1, fade)));
              tkCar.textContent = "DOOR";
              tk2.textContent = "CLUTCH";
              tk3.textContent = "INTERLOCK";
              tk4.textContent = "CLEAR";
              tvFl.textContent = "FL 13";
              tvFpm.textContent = (cs.frontSqueeze || 0) > 0.5 ? "GRIPPED" : "OPEN";
              tvHz.textContent = (cs.frontUnlock || 0) > 0.25 ? "DS OPEN" : "LOCKED";
              tvBrk.textContent = Math.round(cs.frontDoor * 36) + " IN";
              tvBrk.style.color = (cs.frontUnlock || 0) > 0.25 ? "#ffb347" : "#4ae090";
            } else {
              telem.style.opacity = "0";
            }
          }

          window.__hf = window.__hf || {};
          window.__hf.buildReady = window.__hf.buildReady || {};
          window.__hf.buildReady["world-3d"] = engine.ready.then(() => {
            readyDone = true;
            lastRendered = -999;
            drawFrame(0);
          });

          window.addEventListener("hf-seek", (e) => {
            const t = e.detail && typeof e.detail.time === "number" ? e.detail.time : 0;
            if (!readyDone) {
              if (e.detail && typeof e.detail.waitUntil === "function") {
                e.detail.waitUntil(engine.ready.then(() => drawFrame(t)));
              }
            } else {
              drawFrame(t);
            }
          });

          const proxy = { t: 0 };
          const tl = gsap.timeline({ paused: true });
          tl.to(proxy, {
            t: ${timing.total},
            duration: ${timing.total},
            ease: "none",
            onUpdate: () => drawFrame(proxy.t),
          }, 0);
          window.__timelines["world-3d"] = tl;

          drawFrame(0);
        })();
      </script>
    </template>
  </body>
</html>
`;
writeFileSync(join(ROOT, "compositions/world-3d.html"), world3dHtml);

// Helper to build a clean chapter overlay sub-composition with zero Contract violations
function writeOverlayScene({ id, duration, beat, html, script }) {
  const doc = `<!doctype html>
<html lang="en">
  <head><meta charset="UTF-8" /><title>${id}</title></head>
  <body>
    <template id="${id}-template">
      <style>
        ${BASE_OVERLAY_CSS}
      </style>
      <div id="root" data-composition-id="${id}" data-width="1920" data-height="1080"${beat ? ` data-beat="${beat}"` : ""}>
        ${html}
      </div>
      <script>
        (function () {
          const root = document.querySelector('[data-composition-id="${id}"]');
          const q = (sel) => root.querySelector(sel);
          const tl = gsap.timeline({ paused: true });
          ${script}
          // Anchor timeline total length cleanly to scene duration
          tl.to({}, { duration: 0.01 }, ${Math.max(0.1, duration - 0.05).toFixed(2)});
          window.__timelines["${id}"] = tl;
        })();
      </script>
    </template>
  </body>
</html>
`;
  writeFileSync(join(ROOT, "compositions", `${id}.html`), doc);
}

// ── 2. Chapter Overlay Compositions (C01..C08) ─────────────────────────────

// C01: Cover Thumbnail at t=0 (NO fade from black!) + Bank facts synced to speech
{
  const s = byId["c01-bank"];
  writeOverlayScene({
    id: s.id,
    duration: s.duration,
    beat: "cover",
    html: `
      <div class="scrim-left" data-layout-ignore></div>
      <div id="c01-hero-wrap" class="clip" data-start="0" data-duration="${(s.duration - 0.1).toFixed(2)}" style="position:absolute; left:112px; top:112px; width:700px;">
        <div id="c01-hero-inner">
          <div class="kicker" data-var-text="kicker">EXCHANGE BUILDING · MEMPHIS, TN</div>
          <h1 class="title" data-var-text="headline">Elevators 1, 2 &amp; 3</h1>
          <p class="sub">21-story geared traction bank · 3D architecture &amp; modernization</p>
          <div class="rule"></div>
        </div>
        <div class="spec-list">
          <div id="c01-s1" class="spec-item blue"><div class="spec-label">CAR 1 · EL-1 (507392)</div><div class="spec-val">18 stops · Floors 1, 3–19 · 1995 E311VF</div></div>
          <div id="c01-s2" class="spec-item cyan"><div class="spec-label">CAR 2 · EL-2 (507393)</div><div class="spec-val">19 stops · Only car to Basement (B) · 2006</div></div>
          <div id="c01-s3" class="spec-item"><div class="spec-label">CAR 3 · EL-3 (507394)</div><div class="spec-val">19 stops · Dual front + rear doors (1R, 2R) · 2012</div></div>
        </div>
      </div>
    `,
    script: `
      // Cover thumbnail at t=0: hero title is ALREADY at full opacity!
      gsap.set(q("#c01-hero-inner"), { opacity: 1, y: 0 });
      tl.fromTo(q("#c01-s1"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 12.8);
      tl.fromTo(q("#c01-s2"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 18.0);
      tl.fromTo(q("#c01-s3"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 21.4);
      tl.to(q("#c01-hero-wrap > div"), { opacity: 0, duration: 0.5, ease: "power2.in" }, ${(s.duration - 0.7).toFixed(2)});
    `,
  });
}

// C02: Level 21 Machine Room — Otis 18ATF, 20 HP TAA20000E29, 1.6 A DC Brake, Type E-CAR Governor
{
  const s = byId["c02-machine"];
  writeOverlayScene({
    id: s.id,
    duration: s.duration,
    beat: "machine-room",
    html: `
      <div class="scrim-left" data-layout-ignore></div>
      <div id="c02-wrap" class="clip" data-start="0.4" data-duration="${(s.duration - 0.6).toFixed(2)}" style="position:absolute; left:112px; top:112px; width:680px;">
        <div id="c02-hdr">
          <div class="kicker">LEVEL 21 · MACHINE ROOM</div>
          <h2 class="title">Otis 18ATF Traction</h2>
          <div class="rule"></div>
        </div>
        <div class="spec-list">
          <div id="c02-m1" class="spec-item blue"><div class="spec-label">HOIST MOTOR · TAA20000E29</div><div class="spec-val">20 HP / 14.6 kW · 380V 3Ph · 28A · 39 Hz · 1,164 RPM</div></div>
          <div id="c02-m2" class="spec-item"><div class="spec-label">SPRING DRUM BRAKE</div><div class="spec-val">1.6 A DC lift coil · 15 L synthetic gear oil · 500 FPM</div></div>
          <div id="c02-m3" class="spec-item amber"><div class="spec-label">TYPE E-CAR GOVERNOR</div><div class="spec-val">Trips at 610 FPM · 1/2" 8×21 steel rope · O1S (114–115)</div></div>
        </div>
      </div>
    `,
    script: `
      tl.fromTo(q("#c02-hdr"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.5);
      tl.fromTo(q("#c02-m1"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 7.5);
      tl.fromTo(q("#c02-m2"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 16.5);
      tl.fromTo(q("#c02-m3"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 26.2);
      tl.to([q("#c02-hdr"), q("#c02-m1"), q("#c02-m2"), q("#c02-m3")], { opacity: 0, duration: 0.45 }, ${(s.duration - 0.7).toFixed(2)});
    `,
  });
}

// C03: Inside the Otis Elevonic E311VF Controller Cabinet
{
  const s = byId["c03-cabinet"];
  writeOverlayScene({
    id: s.id,
    duration: s.duration,
    beat: "e311vf-cabinet",
    html: `
      <div class="scrim-left" data-layout-ignore></div>
      <div id="c03-wrap" class="clip" data-start="0.4" data-duration="${(s.duration - 0.6).toFixed(2)}" style="position:absolute; left:112px; top:112px; width:680px;">
        <div id="c03-hdr">
          <div class="kicker">LEVEL 21 · AS-BUILT CONTROLS</div>
          <h2 class="title">Otis Elevonic E311VF</h2>
          <div class="rule"></div>
        </div>
        <div class="spec-list">
          <div id="c03-b1" class="spec-item"><div class="spec-label">TRL STEP-UP &amp; DBSS DRIVE</div><div class="spec-val">208V → 380V 3-coil TRL · 10 kHz IGBT (~540 VDC bus)</div></div>
          <div id="c03-b2" class="spec-item amber"><div class="spec-label">7× RDB BRAKING COILS</div><div class="spec-val">Top ceramic resistor bank dissipates braking heat</div></div>
          <div id="c03-b3" class="spec-item cyan"><div class="spec-label">1P–8P GROUP RING (RCB-II)</div><div class="spec-val">Car 1 (ELA) hosts 5P/7P hall risers · Car 2 SOM · Car 3 loop</div></div>
        </div>
      </div>
    `,
    script: `
      tl.fromTo(q("#c03-hdr"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.5);
      tl.fromTo(q("#c03-b1"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 14.5);
      tl.fromTo(q("#c03-b2"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 20.0);
      tl.fromTo(q("#c03-b3"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 25.0);
      tl.to([q("#c03-hdr"), q("#c03-b1"), q("#c03-b2"), q("#c03-b3")], { opacity: 0, duration: 0.45 }, ${(s.duration - 0.7).toFixed(2)});
    `,
  });
}

// C04: The Balance in Motion — Live 3-Car 500 FPM Kinematics
{
  const s = byId["c04-kinematics"];
  writeOverlayScene({
    id: s.id,
    duration: s.duration,
    beat: "balance-trip",
    html: `
      <div class="scrim-left" data-layout-ignore></div>
      <div id="c04-wrap" class="clip" data-start="0.4" data-duration="${(s.duration - 0.6).toFixed(2)}" style="position:absolute; left:112px; top:112px; width:660px;">
        <div id="c04-hdr">
          <div class="kicker">TRACTION KINEMATICS</div>
          <h2 class="title">The Balance in Motion</h2>
          <div class="rule"></div>
        </div>
        <div class="spec-list">
          <div id="c04-k1" class="spec-item"><div class="spec-label">COUNTERWEIGHT BALANCE</div><div class="spec-val">Empty car + ½ of 2,000 lb (909 kg) rated load</div></div>
          <div id="c04-k2" class="spec-item cyan"><div class="spec-label">LIVE TRIP · CAR 3 (9 → 13)</div><div class="spec-val">Counterweight glides down past the rising car</div></div>
        </div>
      </div>
    `,
    script: `
      tl.fromTo(q("#c04-hdr"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.5);
      tl.fromTo(q("#c04-k1"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 7.0);
      tl.fromTo(q("#c04-k2"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 13.0);
      tl.to([q("#c04-hdr"), q("#c04-k1"), q("#c04-k2")], { opacity: 0, duration: 0.45 }, ${(s.duration - 0.7).toFixed(2)});
    `,
  });
}

// C05: Car Frame, Otis AT400 Doors & 110 VAC MVS Safety Chain
{
  const s = byId["c05-doors-safety"];
  writeOverlayScene({
    id: s.id,
    duration: s.duration,
    beat: "doors-safety",
    html: `
      <div class="scrim-left" data-layout-ignore></div>
      <div id="c05-wrap" class="clip" data-start="0.4" data-duration="${(s.duration - 0.6).toFixed(2)}" style="position:absolute; left:112px; top:112px; width:690px;">
        <div id="c05-hdr">
          <div class="kicker">CAR SLING · DOORS · SAFETY LOOP</div>
          <h2 class="title">AT400 &amp; Safety Chain</h2>
          <div class="rule"></div>
        </div>
        <div class="spec-list">
          <div id="c05-d1" class="spec-item blue"><div class="spec-label">OTIS AT400 110 VDC OPENER</div><div class="spec-val">DOCB · Motor &amp; gearbox · Toothed belt &amp; helical tensioner · Dual Car 3</div></div>
          <div id="c05-d2" class="spec-item"><div class="spec-label">HALL DOOR BACKSIDE HARDWARE</div><div class="spec-val">Crowned tracks · Grooved &amp; up-thrust rollers · 2:1 sheave · Spirator</div></div>
          <div id="c05-d3" class="spec-item cyan"><div class="spec-label">SCISSOR CLUTCH &amp; INTERLOCK</div><div class="spec-val">Parallelogram vanes · Bellcrank &amp; tie-rod · Hook, keeper &amp; DS prongs</div></div>
          <div id="c05-d4" class="spec-item amber"><div class="spec-label">110 VAC MVS SAFETY CHAIN</div><div class="spec-val">TES → O1S → 8LS → 7LS → PES → BFS → DS → GS</div></div>
        </div>
      </div>
    `,
    script: `
      tl.fromTo(q("#c05-hdr"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.5);
      tl.fromTo(q("#c05-d1"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 10.2);
      tl.fromTo(q("#c05-d2"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 26.0);
      tl.fromTo(q("#c05-d3"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 51.5);
      tl.fromTo(q("#c05-d4"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 65.5);
      tl.to([q("#c05-hdr"), q("#c05-d1"), q("#c05-d2"), q("#c05-d3"), q("#c05-d4")], { opacity: 0, duration: 0.45 }, ${(s.duration - 0.7).toFixed(2)});
    `,
  });
}

// C06: The Pits Below the Shaft
{
  const s = byId["c06-pits"];
  writeOverlayScene({
    id: s.id,
    duration: s.duration,
    beat: "pits",
    html: `
      <div class="scrim-left" data-layout-ignore></div>
      <div id="c06-wrap" class="clip" data-start="0.4" data-duration="${(s.duration - 0.6).toFixed(2)}" style="position:absolute; left:112px; top:112px; width:670px;">
        <div id="c06-hdr">
          <div class="kicker">BELOW GRADE · CAR 2 BASEMENT PIT</div>
          <h2 class="title">Buffers &amp; Pit Limits</h2>
          <div class="rule"></div>
        </div>
        <div class="spec-list">
          <div id="c06-p1" class="spec-item coral"><div class="spec-label">OIL BUFFERS (BFS / CWBS)</div><div class="spec-val">Car &amp; counterweight buffers · Deepest pit beneath Car 2</div></div>
          <div id="c06-p2" class="spec-item"><div class="spec-label">TAIL SHEAVE · PES · 7LS</div><div class="spec-val">Weighted 1/2" governor tension sheave &amp; bottom final limit</div></div>
        </div>
      </div>
    `,
    script: `
      tl.fromTo(q("#c06-hdr"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.5);
      tl.fromTo(q("#c06-p1"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 5.0);
      tl.fromTo(q("#c06-p2"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 9.8);
      tl.to([q("#c06-hdr"), q("#c06-p1"), q("#c06-p2")], { opacity: 0, duration: 0.45 }, ${(s.duration - 0.7).toFixed(2)});
    `,
  });
}

// C07: Target 2027 Non-Proprietary Modernization (Sheet M-01 / RFB EB-ELEV-CDF-2026)
{
  const s = byId["c07-modernization"];
  writeOverlayScene({
    id: s.id,
    duration: s.duration,
    beat: "modernization-2027",
    html: `
      <div class="scrim-left" data-layout-ignore></div>
      <div id="c07-wrap" class="clip" data-start="0.4" data-duration="${(s.duration - 0.6).toFixed(2)}" style="position:absolute; left:112px; top:112px; width:710px;">
        <div id="c07-hdr">
          <div class="kicker">SHEET M-01 · RFB EB-ELEV-CDF-2026</div>
          <h2 class="title">Target 2027 Modernization</h2>
          <div class="rule"></div>
        </div>
        <div class="spec-list">
          <div id="c07-r1" class="spec-item blue"><div class="spec-label">RETAINED HARDWARE</div><div class="spec-val">18ATF machines · 20 HP motors · E-CAR · AT400 · 2015 COPs</div></div>
          <div id="c07-r2" class="spec-item coral"><div class="spec-label">RETIRING PROPRIETARY GEAR</div><div class="spec-val">E311VF cabinets · RCB 1P–8P ring · 1995 TRL · PTD vanes</div></div>
          <div id="c07-r3" class="spec-item cyan"><div class="spec-label">NEW NON-PROPRIETARY + CODE</div><div class="spec-val">MCE / GAL / Smartrise · ASME A17.1 Rope Gripper · CEDES tape</div></div>
          <div id="c07-r4" class="spec-item"><div class="spec-label">PHASED ROLLOUT</div><div class="spec-val">Phase 1 Car 1 (+ bridge) → Phase 2 Car 2 → Phase 3 Car 3</div></div>
        </div>
      </div>
    `,
    script: `
      tl.fromTo(q("#c07-hdr"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.5);
      tl.fromTo(q("#c07-r1"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 4.0);
      tl.fromTo(q("#c07-r2"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 15.0);
      tl.fromTo(q("#c07-r3"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 21.5);
      tl.fromTo(q("#c07-r4"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 28.5);
      tl.to([q("#c07-hdr"), q("#c07-r1"), q("#c07-r2"), q("#c07-r3"), q("#c07-r4")], { opacity: 0, duration: 0.45 }, ${(s.duration - 0.7).toFixed(2)});
    `,
  });
}

// C08: End Card — Brand mark, title lockup & two scannable QR cards (holds rock-steady!)
{
  const s = byId["c08-outro"];
  writeOverlayScene({
    id: s.id,
    duration: s.duration,
    beat: "end-card",
    html: `
      <div class="scrim-left" style="width: 58%;" data-layout-ignore></div>
      <div id="c08-wrap" class="clip" data-start="0.4" data-duration="${(s.duration - 0.45).toFixed(2)}" data-hold="true" style="position:absolute; left:112px; top:112px; width:820px;">
        <div id="c08-brand" style="display:flex; align-items:center; gap:20px;">
          <img src="assets/brand/exchange-mark.svg" alt="Exchange Facility OS" style="width:68px; height:68px; display:block;" />
          <div>
            <div class="kicker" style="font-size:28px;">EXCHANGE FACILITY OS</div>
            <div style="font-size:28px; color:#a5aab6; margin-top:4px;">9 North Second Street · Memphis, TN</div>
          </div>
        </div>
        <h2 id="c08-title" class="title" style="margin-top:44px; font-size:66px;">Explore Every Part in 3D</h2>
        <p id="c08-sub" class="sub" style="max-width:740px;">Interactive 3D bank, 159-part anatomy figures, and the 9-sheet redrawn schematic set.</p>
        <div id="c08-qrs" style="display:flex; gap:36px; margin-top:48px;">
          <div style="display:flex; align-items:center; gap:22px; padding:20px 24px; background:rgba(15,18,26,0.88); border:1px solid rgba(212,162,76,0.45); border-radius:8px;">
            <img src="assets/qr/anatomy.svg" alt="Elevator anatomy QR" style="width:140px; height:140px; display:block; flex-shrink:0;" />
            <div>
              <div class="spec-label">3D ANATOMY</div>
              <div style="font-size:28px; color:#f2f1ec; margin-top:6px;">keytree-am.com/assets/elevator-anatomy</div>
            </div>
          </div>
        </div>
        <div id="c08-url" class="kicker" style="margin-top:34px; color:#a5aab6; font-size:28px; white-space:nowrap;">KEYTREE-AM.COM/HYPERFRAMES/ELEVATORS</div>
      </div>
    `,
    script: `
      tl.fromTo(q("#c08-brand"), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, 0.5);
      tl.fromTo(q("#c08-title"), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" }, 1.1);
      tl.fromTo(q("#c08-sub"), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, 1.7);
      tl.fromTo(q("#c08-qrs"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" }, 2.3);
      tl.fromTo(q("#c08-url"), { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power2.out" }, 3.0);
    `,
  });
}

// ── 3. Build Root index.html (wiring 3D canvas + 8 chapter scenes + 8 VOs + 7 mechanical SFX) ──
const sceneHosts = timing.scenes.map((s, i) =>
  `      <div id="el-${s.id}" class="clip" data-composition-id="${s.id}" data-composition-src="compositions/${s.id}.html" data-start="${s.start.toFixed(2)}" data-duration="${s.duration.toFixed(2)}" data-track-index="2" data-track-kind="graphics" data-width="1920" data-height="1080" style="z-index: ${10 + i};"></div>`
).join("\n");

const voTracks = timing.scenes.map((s) =>
  `      <audio id="vo-${s.id}" src="assets/voice/${s.id}.mp3" data-start="${s.voStart.toFixed(2)}" data-duration="${s.voDur.toFixed(2)}" data-track-index="10" data-volume="1"></audio>`
).join("\n");

// Mechanical foley SFX cues placed 1 frame (0.04s) after their exact visual action peaks!
const sfxDefs = [
  { id: "sfx-whoosh-mr", src: "assets/sfx/sweep-whoosh.mp3", start: 27.19, dur: 1.8, vol: 0.28, track: 11 },
  { id: "sfx-brake-lift-c02", src: "assets/sfx/brake-lift.mp3", start: 44.34, dur: 1.4, vol: 0.36, track: 11 },
  { id: "sfx-traction-c02", src: "assets/sfx/traction-hum.mp3", start: 45.24, dur: 6.5, vol: 0.26, track: 12 },
  { id: "sfx-relay-c03", src: "assets/sfx/relay-click.mp3", start: 85.44, dur: 1.2, vol: 0.34, track: 11 },
  { id: "sfx-brake-lift-c04", src: "assets/sfx/brake-lift.mp3", start: 108.64, dur: 1.4, vol: 0.34, track: 11 },
  { id: "sfx-traction-c04", src: "assets/sfx/traction-hum.mp3", start: 109.24, dur: 6.5, vol: 0.26, track: 12 },
  { id: "sfx-door-slide-c05a", src: "assets/sfx/door-slide.mp3", start: 161.24, dur: 2.2, vol: 0.32, track: 11 },
  { id: "sfx-relay-c05-lock", src: "assets/sfx/relay-click.mp3", start: 177.50, dur: 1.2, vol: 0.36, track: 11 },
  { id: "sfx-door-slide-c05b", src: "assets/sfx/door-slide.mp3", start: 181.44, dur: 2.2, vol: 0.38, track: 11 },
  { id: "sfx-brake-clamp-c05", src: "assets/sfx/brake-clamp.mp3", start: 193.54, dur: 1.2, vol: 0.38, track: 11 },
  { id: "sfx-whoosh-pit", src: "assets/sfx/sweep-whoosh.mp3", start: 196.71, dur: 1.8, vol: 0.26, track: 11 },
  { id: "sfx-whoosh-mod", src: "assets/sfx/sweep-whoosh.mp3", start: 230.82, dur: 1.8, vol: 0.3, track: 11 },
  { id: "sfx-mod-lock", src: "assets/sfx/mod-lock.mp3", start: 237.82, dur: 1.6, vol: 0.38, track: 11 },
];

const sfxTracks = sfxDefs.map((x) =>
  `      <audio id="${x.id}" src="${x.src}" data-start="${x.start.toFixed(2)}" data-duration="${x.dur.toFixed(2)}" data-track-index="${x.track}" data-volume="${x.vol}"></audio>`
).join("\n");

const varsJson = JSON.stringify([
  { id: "kicker", type: "string", label: "Cover Kicker", default: "EXCHANGE BUILDING · MEMPHIS, TN" },
  { id: "headline", type: "string", label: "Cover Headline", default: "Elevators 1, 2 & 3" },
  { id: "accent", type: "color", label: "Exchange Brass Accent", default: "#d4a24c" },
]);

const indexHtml = `<!doctype html>
<html lang="en" data-composition-variables='${varsJson}'>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <title>Elevators 1, 2 &amp; 3 — 3D Architecture &amp; Modernization</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
    <script src="assets/vendor/elevator-bank-3d.hf.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body {
        margin: 0;
        width: 1920px;
        height: 1080px;
        overflow: hidden;
        background: #0b0d12;
      }
      #root {
        position: relative;
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: #0b0d12;
      }
      [data-composition-id="main"] > div[data-composition-src] {
        position: absolute;
        inset: 0;
      }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${timing.total.toFixed(2)}" data-width="1920" data-height="1080">
      <div id="el-world-3d" class="clip" data-composition-id="world-3d" data-composition-src="compositions/world-3d.html" data-start="0.00" data-duration="${timing.total.toFixed(2)}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080" style="z-index: 1;"></div>
${sceneHosts}
${voTracks}
${sfxTracks}
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`;
writeFileSync(join(ROOT, "index.html"), indexHtml);

// ── 4. Generate synchronized WebVTT Captions & Chapter Tracks ──
function vttTime(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${s.toFixed(3).padStart(6, "0")}`;
}

function cleanCaptionText(str) {
  return str
    .replace(/eighteen-A-T-F/gi, "18ATF")
    .replace(/E-three-eleven-V-F/gi, "E311VF")
    .replace(/A-T-four-hundred/gi, "AT400")
    .replace(/one-P/gi, "1P")
    .replace(/eight-P/gi, "8P")
    .replace(/O-S\b/g, "OS")
    .replace(/keytree-am dot com/gi, "keytree-am.com")
    .replace(/twenty-one-story/gi, "21-story")
    .replace(/floor twenty-one/gi, "floor 21")
    .replace(/twenty-horsepower/gi, "20-horsepower")
    .replace(/three-hundred-eighty-volt/gi, "380-volt")
    .replace(/thirty-nine hertz/gi, "39 Hz")
    .replace(/one-point-six-amp/gi, "1.6-amp")
    .replace(/five hundred feet per minute/gi, "500 feet per minute")
    .replace(/six hundred ten/gi, "610")
    .replace(/nineteen-ninety-five/gi, "1995")
    .replace(/two-thousand-six/gi, "2006")
    .replace(/two-thousand-twelve/gi, "2012")
    .replace(/two-thousand-fifteen/gi, "2015")
    .replace(/twenty-fifteen/gi, "2015")
    .replace(/two-hundred-eight volts/gi, "208 volts")
    .replace(/two-thousand-pound-rated/gi, "2,000-pound-rated")
    .replace(/one-hundred-ten-volt/gi, "110-volt")
    .replace(/hundred-ten-volt/gi, "110-volt")
    .replace(/two-to-one/gi, "2:1")
    .replace(/Car one/g, "Car 1")
    .replace(/Car two/g, "Car 2")
    .replace(/Car three/g, "Car 3")
    .replace(/floor nine to thirteen/gi, "floor 9 to 13");
}

const capLines = ["WEBVTT", ""];
let cueIdx = 1;
for (const s of timing.scenes) {
  const words = JSON.parse(readFileSync(join(ROOT, "assets/voice", `${s.id}.words.json`), "utf8"));
  // Group words into ~9-12 word caption lines or sentence boundaries
  let buf = [];
  const flush = () => {
    if (!buf.length) return;
    const t0 = s.voStart + buf[0].start;
    const t1 = s.voStart + buf[buf.length - 1].end + 0.15;
    capLines.push(String(cueIdx++));
    capLines.push(`${vttTime(t0)} --> ${vttTime(t1)}`);
    capLines.push(cleanCaptionText(buf.map((w) => w.text).join(" ")));
    capLines.push("");
    buf = [];
  };
  for (const w of words) {
    buf.push(w);
    if (buf.length >= 10 || /[.!?—]$/.test(w.text)) flush();
  }
  flush();
}
writeFileSync(join(ROOT, "renders/elevators-3d-v2.en.vtt"), capLines.join("\n"));

const chapLines = ["WEBVTT", ""];
timing.scenes.forEach((s, i) => {
  chapLines.push(String(i + 1));
  chapLines.push(`${vttTime(s.start)} --> ${vttTime(s.end)}`);
  chapLines.push(s.chapter);
  chapLines.push("");
});
writeFileSync(join(ROOT, "renders/elevators-3d-v2-chapters.vtt"), chapLines.join("\n"));

console.log(`Built index.html + world-3d + ${timing.scenes.length} chapter compositions + VTT captions & chapters.`);
