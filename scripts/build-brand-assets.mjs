// Generates studio-grade custom 1200x630 OpenGraph card (/public/og.png)
// and crisp raster favicons (/public/favicon.ico, /public/apple-touch-icon.png, /public/icon-512.png)
// directly from our real 3D PBR renders and geometric Exchange 3-Shaft emblem.
import { chromium } from "playwright-core";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const ROOT = join(new URL("..", import.meta.url).pathname);
const PUB = join(ROOT, "public");

const b64 = (rel, mime) => `data:${mime};base64,${readFileSync(join(PUB, rel)).toString("base64")}`;

const playfair600 = b64("assets/fonts/playfair-display-600.woff2", "font/woff2");
const interFont = b64("assets/fonts/inter.woff2", "font/woff2");
const monoFont = b64("assets/fonts/jetbrains-mono-400.woff2", "font/woff2");
const faviconSvgB64 = b64("favicon.svg", "image/svg+xml");
const towerB64 = b64("media/hero-poster.jpg", "image/jpeg");
const stage07B64 = b64("media/tour/stage-07.webp", "image/webp");
const stage11B64 = b64("media/tour/stage-11.webp", "image/webp");

const ogHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<style>
  @font-face { font-family: "Playfair Display"; src: url("${playfair600}") format("woff2"); font-weight: 600; font-style: normal; }
  @font-face { font-family: "Inter"; src: url("${interFont}") format("woff2"); font-weight: 400 700; font-style: normal; }
  @font-face { font-family: "JetBrains Mono"; src: url("${monoFont}") format("woff2"); font-weight: 400; font-style: normal; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1200px; height: 630px; overflow: hidden;
    background: #0b0d12; color: #f4f2ec;
    font-family: "Inter", -apple-system, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .canvas {
    position: relative; width: 1200px; height: 630px;
    background:
      radial-gradient(ellipse 68% 78% at 74% 48%, rgba(30, 96, 166, 0.22), transparent 72%),
      radial-gradient(ellipse 52% 62% at 22% 82%, rgba(212, 162, 76, 0.14), transparent 70%),
      linear-gradient(135deg, #0b0d12 0%, #10141d 58%, #0a0c11 100%);
  }
  /* Subtle architectural blueprint grid */
  .grid {
    position: absolute; inset: 0;
    background-image:
      linear-gradient(rgba(142, 163, 191, 0.055) 1px, transparent 1px),
      linear-gradient(90deg, rgba(142, 163, 191, 0.055) 1px, transparent 1px);
    background-size: 40px 40px;
  }
  /* Outer hairline brass frame */
  .frame {
    position: absolute; inset: 18px;
    border: 1px solid rgba(212, 162, 76, 0.28);
    border-radius: 12px;
    pointer-events: none;
  }
  /* Left editorial column */
  .left {
    position: absolute; left: 54px; top: 48px; width: 575px; bottom: 48px;
    display: flex; flex-direction: column; justify-content: space-between;
    z-index: 4;
  }
  .brand {
    display: flex; align-items: center; gap: 16px;
  }
  .brand img {
    width: 52px; height: 52px; display: block; border-radius: 12px;
    box-shadow: 0 8px 24px rgba(0,0,0,0.5);
  }
  .kicker {
    font-family: "JetBrains Mono", monospace;
    font-size: 12.5px; letter-spacing: 0.16em; text-transform: uppercase;
    color: #d4a24c;
  }
  .sub-loc {
    font-family: "JetBrains Mono", monospace;
    font-size: 11.5px; letter-spacing: 0.08em;
    color: #8f99ad; margin-top: 4px;
  }
  .hero-copy { margin-top: 8px; }
  h1 {
    font-family: "Playfair Display", serif; font-weight: 600;
    font-size: 56px; line-height: 1.04; letter-spacing: -0.015em;
    color: #f4f2ec;
  }
  .subtitle {
    font-family: "Playfair Display", serif; font-weight: 600;
    font-size: 27px; line-height: 1.24; color: #7ae2f5;
    margin-top: 10px;
  }
  .brass-rule {
    width: 84px; height: 2px; margin: 20px 0 18px;
    background: linear-gradient(90deg, #d4a24c, rgba(212,162,76,0.1));
  }
  .desc {
    font-size: 16.5px; line-height: 1.52; color: #c7cdd9; max-width: 530px;
  }
  .chips {
    display: flex; flex-wrap: wrap; gap: 9px; margin-top: 22px;
  }
  .chip {
    font-family: "JetBrains Mono", monospace; font-size: 11.5px;
    letter-spacing: 0.08em; text-transform: uppercase;
    padding: 7px 11px; border-radius: 6px;
    background: rgba(15, 20, 30, 0.88);
    border: 1px solid rgba(212, 162, 76, 0.34);
    color: #f0c878;
  }
  .chip.cyan {
    border-color: rgba(78, 195, 220, 0.42);
    color: #7ae2f5;
  }
  .foot-rail {
    display: flex; align-items: center; gap: 18px;
    padding-top: 16px;
    border-top: 1px solid rgba(142, 163, 191, 0.18);
    font-family: "JetBrains Mono", monospace; font-size: 12px;
    letter-spacing: 0.1em; color: #9ea8bc; text-transform: uppercase;
  }
  .dot { width: 4px; height: 4px; border-radius: 50%; background: #d4a24c; }

  /* Right 3D PBR Architectural Visual Showcase */
  .right {
    position: absolute; right: 40px; top: 40px; width: 520px; height: 550px;
    z-index: 3;
  }
  .tower-card {
    position: absolute; left: 0; top: 0; width: 320px; height: 550px;
    border-radius: 10px; overflow: hidden;
    border: 1px solid rgba(212, 162, 76, 0.36);
    background: #0b0d12;
    box-shadow: 0 22px 54px rgba(0, 0, 0, 0.65);
  }
  .tower-card img {
    width: 100%; height: 100%;
    object-fit: cover; object-position: 64% 50%;
    transform: scale(1.06);
    display: block;
  }
  .tower-tag {
    position: absolute; left: 12px; bottom: 12px;
    font-family: "JetBrains Mono", monospace; font-size: 10.5px;
    letter-spacing: 0.1em; text-transform: uppercase;
    padding: 5px 9px; border-radius: 4px;
    background: rgba(11, 13, 18, 0.9);
    border: 1px solid rgba(212, 162, 76, 0.42);
    color: #f0c878;
  }
  .inset {
    position: absolute; right: 0; width: 282px; height: 192px;
    border-radius: 10px; overflow: hidden;
    background: #0b0d12;
    box-shadow: 0 18px 46px rgba(0, 0, 0, 0.72);
  }
  .inset.top {
    top: 24px;
    border: 1px solid rgba(78, 195, 220, 0.52);
  }
  .inset.bot {
    bottom: 24px;
    border: 1px solid rgba(212, 162, 76, 0.55);
  }
  .inset img {
    width: 100%; height: 100%; object-fit: cover; display: block;
  }
  .inset.top img { object-position: 82% 38%; transform: scale(1.28); }
  .inset.bot img { object-position: 70% 36%; transform: scale(1.36); }
  .inset-cap {
    position: absolute; left: 0; right: 0; bottom: 0;
    padding: 20px 12px 9px;
    background: linear-gradient(transparent, rgba(11,13,18,0.92) 65%);
    font-family: "JetBrains Mono", monospace; font-size: 10.5px;
    letter-spacing: 0.1em; text-transform: uppercase;
  }
  .inset.top .inset-cap { color: #7ae2f5; }
  .inset.bot .inset-cap { color: #f0c878; }
</style>
</head>
<body>
  <div class="canvas">
    <div class="grid"></div>
    <div class="frame"></div>
    <div class="left">
      <div class="brand">
        <img src="${faviconSvgB64}" alt="" />
        <div>
          <div class="kicker">The Exchange Building · Memphis, TN</div>
          <div class="sub-loc">9 N. SECOND ST · OTIS UNITS 507392 / 507393 / 507394</div>
        </div>
      </div>

      <div class="hero-copy">
        <h1>Elevators 1, 2 &amp; 3</h1>
        <div class="subtitle">3D PBR Architecture &amp; Door Mechanics</div>
        <div class="brass-rule"></div>
        <p class="desc">
          Interactive 12-stage WebGL bank, hoistway hall-door backside rig (AT400 belt tensioner, spirator closer, 2:1 relating sheave &amp; interlock), and 4:26 narrated 3D film.
        </p>
        <div class="chips">
          <span class="chip">21 Stories · 500 FPM</span>
          <span class="chip">Otis 18ATF · 20 HP</span>
          <span class="chip cyan">AT400 &amp; Door Backside</span>
          <span class="chip cyan">Target 2027 Open Mod</span>
        </div>
      </div>

      <div class="foot-rail">
        <span>4:26 3D Film</span>
        <span class="dot"></span>
        <span>Interactive 3D Tour</span>
        <span class="dot"></span>
        <span>Dec 2026 Survey</span>
      </div>
    </div>

    <div class="right">
      <div class="tower-card">
        <img src="${towerB64}" alt="" />
        <div class="tower-tag">21F Core · West Light-Court</div>
      </div>
      <div class="inset top">
        <img src="${stage11B64}" alt="" />
        <div class="inset-cap">L21 · 18ATF &amp; Target 2027 Mod</div>
      </div>
      <div class="inset bot">
        <img src="${stage07B64}" alt="" />
        <div class="inset-cap">Hall Door Backside &amp; AT400</div>
      </div>
    </div>
  </div>
</body>
</html>`;

const iconHtml = `<!doctype html><html><head><style>*{margin:0;padding:0;}html,body{width:512px;height:512px;background:transparent;overflow:hidden;}</style></head><body><img src="${faviconSvgB64}" style="width:512px;height:512px;display:block;"/></body></html>`;

const chrome = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
].find(existsSync);

const browser = await chromium.launch({ headless: true, executablePath: chrome });

// 1. Render crisp 1200x630 OG card at 2x deviceScaleFactor and resize down with Pillow Lanczos
const ogPage = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
await ogPage.setContent(ogHtml, { waitUntil: "load" });
await ogPage.evaluate(() => document.fonts.ready);
await ogPage.screenshot({ path: join(PUB, "og-2x.png"), type: "png" });
await ogPage.close();

// 2. Render crisp 512x512 raster icon from favicon.svg
const icPage = await browser.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 });
await icPage.setContent(iconHtml, { waitUntil: "load" });
await icPage.screenshot({ path: join(PUB, "icon-512.png"), type: "png", omitBackground: true });
await icPage.close();

await browser.close();

// 3. Downsample og-2x.png -> exact 1200x630 og.png, and build apple-touch-icon.png (180x180) + multi-size favicon.ico
execFileSync("python3", [
  "-c",
  `from PIL import Image; import os
pub = ${JSON.stringify(PUB)}
og = Image.open(os.path.join(pub, "og-2x.png")).convert("RGB").resize((1200, 630), Image.Resampling.LANCZOS)
og.save(os.path.join(pub, "og.png"), "PNG", optimize=True)
os.remove(os.path.join(pub, "og-2x.png"))

ic = Image.open(os.path.join(pub, "icon-512.png")).convert("RGBA")
ic.resize((180, 180), Image.Resampling.LANCZOS).save(os.path.join(pub, "apple-touch-icon.png"), "PNG", optimize=True)
ic.save(os.path.join(pub, "favicon.ico"), format="ICO", sizes=[(16, 16), (32, 32), (48, 48)])
print("Generated og.png (1200x630), icon-512.png, apple-touch-icon.png (180x180), favicon.ico (16/32/48)")
`,
]);
