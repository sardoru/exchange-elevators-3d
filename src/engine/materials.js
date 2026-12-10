// Procedural Architectural Darkroom PBR materials & deterministic micro-textures.
// Every random sample uses a seeded mulberry32 PRNG (HyperFrames Contract #4: no Math.random).
import * as THREE from "three";

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvasTexture(w, h, drawFn, { repeat = [1, 1], colorSpace = THREE.NoColorSpace } = {}) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.colorSpace = colorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createMaterials() {
  // 1. Brushed stainless steel bump/roughness texture
  const brushedTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    const rand = mulberry32(101);
    ctx.fillStyle = "#888";
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y++) {
      const v = Math.floor(110 + rand() * 48);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, w, 1);
    }
  }, { repeat: [2, 2] });

  // 2. Hammered cast-iron bump texture (authentic Otis 18ATF Blue enamel)
  const castBumpTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    const rand = mulberry32(202);
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 2400; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 1.5 + rand() * 3.5;
      const v = Math.floor(105 + rand() * 52);
      ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }, { repeat: [3, 3] });

  // 3. Helical braided steel hoist rope bump texture
  const ropeTex = makeCanvasTexture(128, 256, (ctx, w, h) => {
    ctx.fillStyle = "#666";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#d8d8d8";
    ctx.lineWidth = 5;
    for (let y = -h; y < h * 2; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y + 64);
      ctx.stroke();
    }
  }, { repeat: [1, 36] });

  // 4. Green FR4 PCB texture (RCB-II / MCB chips, traces, DIP pins, solder pads)
  const pcbTex = makeCanvasTexture(512, 384, (ctx, w, h) => {
    const rand = mulberry32(404);
    ctx.fillStyle = "#164d32";
    ctx.fillRect(0, 0, w, h);
    // Copper trace bus lines
    ctx.strokeStyle = "#26744c";
    ctx.lineWidth = 2;
    for (let i = 0; i < 42; i++) {
      const y = 24 + (i / 42) * (h - 48);
      ctx.beginPath();
      ctx.moveTo(20, y);
      ctx.lineTo(w - 20, y);
      ctx.stroke();
    }
    // IC packages
    for (let i = 0; i < 22; i++) {
      const x = 34 + Math.floor(rand() * 7) * 62;
      const y = 26 + Math.floor(rand() * 5) * 64;
      const cw = 36 + (i % 3) * 14;
      const ch = 22 + (i % 2) * 16;
      ctx.fillStyle = "#14181e";
      ctx.fillRect(x, y, cw, ch);
      ctx.fillStyle = "#c8cdd6";
      for (let p = x + 4; p < x + cw - 3; p += 6) {
        ctx.fillRect(p, y - 3, 2, 3);
        ctx.fillRect(p, y + ch, 2, 3);
      }
    }
    // Gold edge connectors & white silkscreen border
    ctx.strokeStyle = "rgba(240,240,235,0.45)";
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = "#d4a24c";
    for (let x = 24; x < w - 24; x += 14) {
      ctx.fillRect(x, h - 24, 8, 12);
    }
  }, { colorSpace: THREE.SRGBColorSpace });

  // 5. Galvanized spangle steel for Otis DBSS VVVF drive chassis (matches real Dec 2026 photo!)
  const galvTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    const rand = mulberry32(505);
    ctx.fillStyle = "#9da7b4";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const s = 10 + rand() * 22;
      const v = Math.floor(138 + rand() * 54);
      ctx.fillStyle = `rgb(${v},${v + 4},${v + 10})`;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + s, y + (rand() - 0.5) * s);
      ctx.lineTo(x + s * 0.5, y + s);
      ctx.closePath();
      ctx.fill();
    }
    // Red/yellow high-voltage danger decal on DBSS cover
    ctx.fillStyle = "#f2f1ec";
    ctx.fillRect(36, 108, 184, 72);
    ctx.fillStyle = "#b82820";
    ctx.fillRect(42, 114, 76, 18);
    ctx.fillRect(136, 114, 76, 18);
    ctx.fillStyle = "#e5b828";
    ctx.fillRect(42, 152, 170, 22);
    ctx.fillStyle = "#14161a";
    ctx.fillRect(88, 186, 80, 44);
  }, { colorSpace: THREE.SRGBColorSpace });

  // 6. Concrete dark formwork texture for slabs & machine room floor
  const concreteTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    const rand = mulberry32(606);
    ctx.fillStyle = "#222731";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 3200; i++) {
      const v = Math.floor(28 + rand() * 18);
      ctx.fillStyle = `rgb(${v},${v + 3},${v + 8})`;
      ctx.fillRect(rand() * w, rand() * h, 2, 2);
    }
  }, { repeat: [4, 4], colorSpace: THREE.SRGBColorSpace });

  // 7. Coiled clock-spring spirator face texture (windowed blue-tempered steel coil + arbor hex + index ticks)
  const spiratorTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
    const cx = w / 2, cy = h / 2;
    // Recessed dark oiled spring housing interior
    const grad = ctx.createRadialGradient(cx, cy, 18, cx, cy, w * 0.49);
    grad.addColorStop(0, "#151922");
    grad.addColorStop(0.78, "#222936");
    grad.addColorStop(1, "#10131a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Outer perimeter tension index ticks & bolts
    ctx.strokeStyle = "rgba(212, 162, 76, 0.55)";
    ctx.lineWidth = 3;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const r0 = i % 3 === 0 ? 214 : 226;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * 242, cy + Math.sin(a) * 242);
      ctx.stroke();
    }

    // Blue-tempered flat clock-spring spiral with bright specular edge highlight
    ctx.lineCap = "round";
    for (const [lw, col] of [[15, "#2b3b52"], [10, "#5e799e"], [4.5, "#d8a852"]]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 11.5; a += 0.08) {
        const r = 34 + (a / (Math.PI * 11.5)) * 172;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (a === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Center winding arbor collar + machined hex nut
    ctx.fillStyle = "#8a95a8";
    ctx.beginPath();
    ctx.arc(cx, cy, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d4dce8";
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const x = cx + Math.cos(a) * 22;
      const y = cy + Math.sin(a) * 22;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#2b3240";
    ctx.beginPath();
    ctx.arc(cx, cy, 9, 0, Math.PI * 2);
    ctx.fill();
  }, { colorSpace: THREE.SRGBColorSpace });

  // 8. Precision HTD Toothed AT400 Drive Belt texture (molded rubber cogs + Kevlar cord stripe)
  const toothedBeltTex = makeCanvasTexture(512, 128, (ctx, w, h) => {
    ctx.fillStyle = "#161a22";
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 24) {
      // Tooth shadow trough
      ctx.fillStyle = "#0c0f15";
      ctx.fillRect(x, 0, 10, h);
      // Molded cog crest with beveled edge highlight
      ctx.fillStyle = "#3f4959";
      ctx.fillRect(x + 10, 0, 12, h);
      ctx.fillStyle = "#6e7c94";
      ctx.fillRect(x + 12, 0, 4, h);
    }
    // Dual reinforced Kevlar/brass tracking rib stripes along belt centerline
    ctx.fillStyle = "#d4a24c";
    ctx.fillRect(0, h * 0.34, w, h * 0.1);
    ctx.fillRect(0, h * 0.56, w, h * 0.1);
  }, { repeat: [7, 1], colorSpace: THREE.SRGBColorSpace });

  // 9. Otis AT400 DOCB / RDOCB Electronic Door Controller Faceplate (dedicated front & rear labels!)
  function makeDocbFaceTex(isRear) {
    return makeCanvasTexture(512, 320, (ctx, w, h) => {
      ctx.fillStyle = "#1b212c";
      ctx.fillRect(0, 0, w, h);
      // Brushed aluminum outer bezel
      ctx.strokeStyle = "#8a96a8";
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, w - 10, h - 10);
      // Otis Blue top specification banner
      ctx.fillStyle = "#1a5696";
      ctx.fillRect(16, 16, w - 32, 62);
      ctx.fillStyle = "#f2f1ec";
      ctx.font = "bold 30px monospace";
      ctx.fillText(isRear ? "OTIS  AT400  RDOCB" : "OTIS  AT400  DOCB", 28, 58);
      // Spec strip
      ctx.fillStyle = "#d4a24c";
      ctx.font = "bold 18px monospace";
      ctx.fillText(
        isRear ? "110 VDC REAR 1R/2R  |  80-81 / 52" : "110 VDC CLOSED-LOOP |  80-81 / 50-51",
        28,
        112,
      );
      // Cooling louver slots
      ctx.fillStyle = "#0e1218";
      for (let i = 0; i < 6; i++) {
        ctx.fillRect(34, 134 + i * 16, 260, 8);
      }
      // High-voltage caution plate on right
      ctx.fillStyle = "#e6b830";
      ctx.fillRect(322, 134, 152, 92);
      ctx.fillStyle = "#14161a";
      ctx.font = "bold 20px monospace";
      ctx.fillText("110 VDC", 354, 174);
      ctx.font = "15px monospace";
      ctx.fillText(isRear ? "REAR CTRL" : "DOOR CTRL", 352, 204);
      // Bottom terminal legend strip
      ctx.fillStyle = "#2b3444";
      ctx.fillRect(22, 248, w - 44, 48);
      ctx.fillStyle = "#cdd4e0";
      ctx.font = "16px monospace";
      ctx.fillText(isRear ? "PWR   RUN   RDOL  RDCL  RGS 99-100" : "PWR   RUN   DOL   DCL   82-83 IR", 32, 278);
    }, { colorSpace: THREE.SRGBColorSpace });
  }
  const docbFaceTex = makeDocbFaceTex(false);
  const rdocbFaceTex = makeDocbFaceTex(true);

  // 10. Etched UL Fire-Rating Data Plate on Hoistway Door Backside
  const fireTagTex = makeCanvasTexture(256, 128, (ctx, w, h) => {
    ctx.fillStyle = "#a88342";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#231d14";
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = "#1a1610";
    ctx.font = "bold 24px monospace";
    ctx.fillText("UL  1-1/2 HR", 34, 52);
    ctx.font = "18px monospace";
    ctx.fillText("B-LABEL FIRE DOOR", 28, 90);
  }, { colorSpace: THREE.SRGBColorSpace });

  return {
    // Structural & architectural
    shellGlass: new THREE.MeshPhysicalMaterial({
      color: 0x263244,
      roughness: 0.25,
      metalness: 0.1,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    shellEdges: new THREE.LineBasicMaterial({
      color: 0x8ea3bf,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }),
    slab: new THREE.MeshStandardMaterial({
      color: 0x242a35,
      map: concreteTex,
      roughness: 0.85,
      metalness: 0.08,
    }),
    slabTrim: new THREE.MeshStandardMaterial({
      color: 0x5d6778,
      roughness: 0.5,
      metalness: 0.65,
    }),
    mrFloor: new THREE.MeshStandardMaterial({
      color: 0x2a303c,
      map: concreteTex,
      roughness: 0.78,
      metalness: 0.12,
    }),
    columnSteel: new THREE.MeshStandardMaterial({
      color: 0x3b4454,
      roughness: 0.52,
      metalness: 0.72,
    }),
    railSteel: new THREE.MeshStandardMaterial({
      color: 0x9aa6b8,
      roughnessMap: brushedTex,
      roughness: 0.42,
      metalness: 0.88,
    }),
    bracketSteel: new THREE.MeshStandardMaterial({
      color: 0x454e5e,
      roughness: 0.56,
      metalness: 0.74,
    }),

    // Otis 18ATF & TAA20000E29 real machine-room finishes
    otisBlue: new THREE.MeshStandardMaterial({
      color: 0x1e60a6,
      bumpMap: castBumpTex,
      bumpScale: 0.018,
      roughness: 0.45,
      metalness: 0.28,
    }),
    otisBlueDark: new THREE.MeshStandardMaterial({
      color: 0x14457c,
      bumpMap: castBumpTex,
      bumpScale: 0.015,
      roughness: 0.48,
      metalness: 0.3,
    }),
    cabinetBlue: new THREE.MeshStandardMaterial({
      color: 0x1e568a,
      roughness: 0.42,
      metalness: 0.34,
    }),
    cabinetInterior: new THREE.MeshStandardMaterial({
      color: 0x202630,
      roughness: 0.62,
      metalness: 0.45,
    }),
    gunmetal: new THREE.MeshStandardMaterial({
      color: 0x2f3642,
      bumpMap: castBumpTex,
      bumpScale: 0.012,
      roughness: 0.46,
      metalness: 0.76,
    }),
    sheaveIron: new THREE.MeshStandardMaterial({
      color: 0x475161,
      roughnessMap: brushedTex,
      roughness: 0.4,
      metalness: 0.84,
    }),
    brakeDrum: new THREE.MeshStandardMaterial({
      color: 0x8690a0,
      roughnessMap: brushedTex,
      roughness: 0.36,
      metalness: 0.88,
    }),
    brakeShoe: new THREE.MeshStandardMaterial({
      color: 0x6b3a2e,
      roughness: 0.78,
      metalness: 0.15,
    }),
    stainless: new THREE.MeshStandardMaterial({
      color: 0xc4ccd6,
      roughnessMap: brushedTex,
      roughness: 0.38,
      metalness: 0.86,
    }),
    stainlessDark: new THREE.MeshStandardMaterial({
      color: 0x6c7585,
      roughnessMap: brushedTex,
      roughness: 0.44,
      metalness: 0.82,
    }),
    bronzeTrim: new THREE.MeshStandardMaterial({
      color: 0xb88b42,
      roughnessMap: brushedTex,
      roughness: 0.36,
      metalness: 0.84,
    }),
    steelRope: new THREE.MeshStandardMaterial({
      color: 0x9aa4b4,
      bumpMap: ropeTex,
      bumpScale: 0.03,
      roughness: 0.45,
      metalness: 0.82,
    }),
    govRope: new THREE.MeshStandardMaterial({
      color: 0xd4a24c,
      roughness: 0.46,
      metalness: 0.72,
    }),
    rubberCable: new THREE.MeshStandardMaterial({
      color: 0x1a1d24,
      roughness: 0.72,
      metalness: 0.12,
    }),
    toothedBelt: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: toothedBeltTex,
      roughness: 0.65,
      metalness: 0.18,
    }),
    spiratorFace: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: spiratorTex,
      roughness: 0.34,
      metalness: 0.58,
    }),
    docbFace: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: docbFaceTex,
      roughness: 0.42,
      metalness: 0.32,
    }),
    rdocbFace: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: rdocbFaceTex,
      roughness: 0.42,
      metalness: 0.32,
    }),
    sillAlum: new THREE.MeshStandardMaterial({
      color: 0x8a95a6,
      roughnessMap: brushedTex,
      roughness: 0.54,
      metalness: 0.72,
    }),
    sillGroove: new THREE.MeshStandardMaterial({
      color: 0x12161f,
      roughness: 0.86,
      metalness: 0.16,
    }),
    fireTag: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: fireTagTex,
      roughness: 0.36,
      metalness: 0.72,
    }),
    rubberTire: new THREE.MeshStandardMaterial({
      color: 0x1b2029,
      roughness: 0.78,
      metalness: 0.06,
    }),
    phenolic: new THREE.MeshStandardMaterial({
      color: 0x5c331c,
      roughness: 0.52,
      metalness: 0.08,
    }),
    springSteel: new THREE.MeshStandardMaterial({
      color: 0xb6c6da,
      roughness: 0.28,
      metalness: 0.9,
    }),
    brassMachined: new THREE.MeshStandardMaterial({
      color: 0xd8a84e,
      roughnessMap: brushedTex,
      roughness: 0.32,
      metalness: 0.86,
    }),

    // E311VF internal electronics
    galvanized: new THREE.MeshStandardMaterial({
      color: 0xc2cbd6,
      map: galvTex,
      roughness: 0.42,
      metalness: 0.65,
    }),
    pcbGreen: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: pcbTex,
      roughness: 0.44,
      metalness: 0.18,
    }),
    copperCoil: new THREE.MeshStandardMaterial({
      color: 0xc9923d,
      roughness: 0.38,
      metalness: 0.56,
    }),
    rdbCeramic: new THREE.MeshStandardMaterial({
      color: 0xd4cdc0,
      emissive: new THREE.Color(0xff5a1f),
      emissiveIntensity: 0.0,
      roughness: 0.72,
      metalness: 0.08,
    }),
    relayWhite: new THREE.MeshStandardMaterial({
      color: 0xd8dce3,
      roughness: 0.55,
      metalness: 0.12,
    }),
    cabWallWarm: new THREE.MeshStandardMaterial({
      color: 0x4b3d2d,
      roughness: 0.6,
      metalness: 0.15,
    }),
    cabCeilingGlow: new THREE.MeshStandardMaterial({
      color: 0xfff0d4,
      emissive: new THREE.Color(0xffdca0),
      emissiveIntensity: 1.35,
      roughness: 0.3,
    }),
    cwtIron: new THREE.MeshStandardMaterial({
      color: 0x3b4250,
      bumpMap: castBumpTex,
      bumpScale: 0.02,
      roughness: 0.62,
      metalness: 0.68,
    }),
    oilBuffer: new THREE.MeshStandardMaterial({
      color: 0x8f3428,
      roughness: 0.48,
      metalness: 0.42,
    }),

    // Luminous functional accents (strictly rationed!)
    brassGlow: new THREE.MeshStandardMaterial({
      color: 0xf0c878,
      emissive: new THREE.Color(0xd4a24c),
      emissiveIntensity: 1.4,
      roughness: 0.3,
      metalness: 0.5,
    }),
    cyanGlow: new THREE.MeshStandardMaterial({
      color: 0x7ae2f5,
      emissive: new THREE.Color(0x4ec3dc),
      emissiveIntensity: 1.5,
      roughness: 0.25,
      metalness: 0.3,
    }),
    safetyAmber: new THREE.MeshStandardMaterial({
      color: 0xffb347,
      emissive: new THREE.Color(0xf08c28),
      emissiveIntensity: 1.6,
      roughness: 0.25,
      metalness: 0.2,
      transparent: true,
      opacity: 0.92,
    }),
    ledRed: new THREE.MeshStandardMaterial({
      color: 0xff4c3b,
      emissive: new THREE.Color(0xff3b2b),
      emissiveIntensity: 2.2,
      roughness: 0.2,
    }),
    ledGreen: new THREE.MeshStandardMaterial({
      color: 0x4ae090,
      emissive: new THREE.Color(0x36cf7d),
      emissiveIntensity: 1.8,
      roughness: 0.2,
    }),

    // Target 2027 Non-Proprietary Modernization materials
    modSteel: new THREE.MeshStandardMaterial({
      color: 0x263240,
      roughness: 0.38,
      metalness: 0.68,
    }),
    modAccent: new THREE.MeshStandardMaterial({
      color: 0x4ec3dc,
      emissive: new THREE.Color(0x2899b5),
      emissiveIntensity: 0.75,
      roughness: 0.32,
      metalness: 0.55,
    }),
    retireGhost: new THREE.MeshStandardMaterial({
      color: 0xe05a47,
      emissive: new THREE.Color(0xb83624),
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: 0.22,
      roughness: 0.5,
      depthWrite: false,
    }),
  };
}
