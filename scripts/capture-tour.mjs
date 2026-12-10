// Deterministic 1080p 30fps capture of the upgraded PBR interactive bank-3d.html
// Produces:
//   - renders/tour/elevators-tour.mp4 (74s continuous 12-stage PBR tour, H.264 CRF 18, faststart)
//   - renders/tour/stage-00.webp .. stage-11.webp (960x540 crisp WebP stills for /hyperframes/elevators)
//   - renders/tour/poster.webp (1920x1080 hero poster)
//   - renders/tour/tour.json (exact stage timestamps matching steps.ts)
import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { spawn, execFileSync } from "node:child_process";
import { extname, join } from "node:path";

const ROOT = join(new URL("..", import.meta.url).pathname);
const OUT = join(ROOT, "renders", "tour");
mkdirSync(OUT, { recursive: true });

const FPS = 30;
const W = 1920;
const H = 1080;
const HOLD = [3.5, 5.5, 5.0, 6.5, 6.5, 6.0, 6.5, 10.5, 5.5, 6.0, 9.0, 7.5]; // 78.0s total (10.5s full 5-phase backside door stop on Stage 07!)
const START = HOLD.map((_, i) => HOLD.slice(0, i).reduce((a, b) => a + b, 0));
const DUR = START.at(-1) + HOLD.at(-1);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".glb": "model/gltf-binary",
  ".wasm": "application/wasm",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};

const srv = createServer((req, res) => {
  const cleanUrl = (req.url || "/").split("?")[0];
  const filePath = join(ROOT, cleanUrl.replace(/^\/+/, ""));
  if (!existsSync(filePath)) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  res.writeHead(200, { "Content-Type": MIME[extname(filePath)] || "application/octet-stream" });
  res.end(readFileSync(filePath));
});
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const port = srv.address().port;

const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--force-color-profile=srgb"],
});
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));

await page.goto(`http://127.0.0.1:${port}/interactive/bank-3d.html?tour=1&manual=1#step0`, { waitUntil: "networkidle" });
await page.evaluate(() => window.__tourApi.ready);

const frames = Math.round(DUR * FPS);
const stageStartFrames = new Map(START.map((s, i) => [Math.round(s * FPS), i]));
// Capture still ~0.35s before end of each stage, EXCEPT Stage 06 (3.1s: mid-open AT400 & car 2:1)
// and Stage 07 (4.1s: clutch clamped, tie-rod & hook lifted off keeper, DS OPEN, 2:1 relating & spirator active!)
const STILL_OFFSETS = { 6: 3.1, 7: 4.1 };
const stillFrames = new Map(
  START.map((s, i) => [Math.round((s + (STILL_OFFSETS[i] ?? (HOLD[i] - 0.35))) * FPS), i]),
);

const mp4Path = join(OUT, "elevators-tour.mp4");
const ff = spawn("ffmpeg", [
  "-v", "error", "-y",
  "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-",
  "-c:v", "libx264", "-preset", "medium", "-crf", "18",
  "-pix_fmt", "yuv420p", "-g", "30", "-keyint_min", "30", "-sc_threshold", "0",
  "-movflags", "+faststart", mp4Path,
], { stdio: ["pipe", "inherit", "inherit"] });

for (let f = 0; f < frames; f++) {
  const t = f / FPS;
  const newStage = stageStartFrames.get(f);
  await page.evaluate(({ newStage, t }) => {
    if (newStage !== undefined && newStage > 0) window.__tourApi.goToStage(newStage, false);
    // Keep Stage 07 (Hall Door Backside Macro inside the shaft) gently framed so guide rails never intrude!
    const inDoorBackside = window.__curStage === 7;
    const orbit = (inDoorBackside ? 0.06 : 0.24) * Math.sin((2 * Math.PI * t) / 36);
    window.__tourApi.setOrbitOffset(orbit);
    window.__tourApi.stepFrame(1 / 30);
  }, { newStage, t });

  const png = await page.screenshot({ type: "png" });
  if (f === 12) writeFileSync(join(OUT, "poster.png"), png);
  if (stillFrames.has(f)) {
    const idx = stillFrames.get(f);
    writeFileSync(join(OUT, `stage-${String(idx).padStart(2, "0")}.png`), png);
  }
  if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once("drain", r));
  if (f % 150 === 0) console.log(`tour frame ${f}/${frames} (${t.toFixed(1)}s)`);
}

ff.stdin.end();
await new Promise((r) => ff.on("close", r));
await browser.close();
srv.close();

// Convert PNG stills -> 960x540 WebP cards + 1920x1080 poster.webp via Pillow
execFileSync("python3", [
  "-c",
  `from PIL import Image; import os
out = ${JSON.stringify(OUT)}
Image.open(os.path.join(out, "poster.png")).save(os.path.join(out, "poster.webp"), "WEBP", quality=86)
for i in range(${HOLD.length}):
    n = f"{i:02d}"
    im = Image.open(os.path.join(out, f"stage-{n}.png")).resize((960, 540), Image.Resampling.LANCZOS)
    im.save(os.path.join(out, f"stage-{n}.webp"), "WEBP", quality=84)
`,
]);

const manifest = {
  fps: FPS, width: W, height: H, duration: DUR, frames,
  stages: START.map((s, i) => ({ num: String(i).padStart(2, "0"), start: s, end: s + HOLD[i] })),
  errors,
};
writeFileSync(join(OUT, "tour.json"), JSON.stringify(manifest, null, 2));
console.log(`Captured PBR tour: ${DUR}s (${frames} frames), ${HOLD.length} stages, errors=${errors.length}`);
