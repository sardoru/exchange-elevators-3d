// Bundle src/engine/index.js (+ Three.js + RoomEnvironment + GLTFLoader + DRACOLoader + OrbitControls)
// into two clean self-contained browser bundles:
//   1. assets/vendor/elevator-bank-3d.js     (interactive bank-3d.html)
//   2. assets/vendor/elevator-bank-3d.hf.js  (HyperFrames deterministic render bundle:
//      Three.js internal Math.random replaced by seeded mulberry32 PRNG, and unused
//      WebGLAnimation setAnimationLoop rAF disabled so rendering is 100% seek-driven)
import * as esbuild from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(new URL("..", import.meta.url).pathname);
const outInteractive = join(ROOT, "public/assets/vendor/elevator-bank-3d.js");
const outHf = join(ROOT, "public/assets/vendor/elevator-bank-3d.hf.js");

await esbuild.build({
  entryPoints: [join(ROOT, "src/engine/index.js")],
  bundle: true,
  format: "iife",
  globalName: "ExchangeElevator3D",
  minify: true,
  sourcemap: false,
  target: ["chrome120"],
  define: {
    "import.meta.url": "location.href",
  },
  outfile: outInteractive,
});

let hfCode = readFileSync(outInteractive, "utf8");

// Prepend deterministic seeded PRNG for Three.js internal UUID/noise helpers
const detHeader = `var __hfRngState=1337901;function __hfRand(){__hfRngState=(__hfRngState+0x6d2b79f5)|0;var t=Math.imul(__hfRngState^(__hfRngState>>>15),1|__hfRngState);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;}\n`;
hfCode = detHeader + hfCode
  .replaceAll("Math.random()", "__hfRand()")
  .replaceAll("Math.random", "__hfRand")
  // Disable Three.js internal WebGLAnimation loop (HyperFrames seeks every frame explicitly via renderAt(t))
  .replace(/(\w+)\.requestAnimationFrame\([^)]*\)/g, "0");

writeFileSync(outHf, hfCode);
console.log("Bundled elevator-bank-3d.js & deterministic elevator-bank-3d.hf.js");
