# Exchange Building Elevators 1, 2 & 3 — 3D PBR Architecture, Door Mechanics & Modernization

<p align="center">
  <img src="public/og.png" alt="Exchange Building Elevators 1, 2 & 3 — 3D PBR Architecture & Door Mechanics" width="100%" />
</p>

Interactive **Three.js WebGL2 Architectural Darkroom PBR** explorer, **78-second 12-stage anatomy tour**, and **4:26 narrated 3D film** documenting the three **Otis Elevonic E311VF** geared traction passenger elevators (**Units 507392, 507393 & 507394**) inside the historic 21-story **Exchange Building** (9 North Second Street, Memphis, TN 38103).

- **Live Showcase (Vercel):** https://exchange-elevators-3d.vercel.app
- **Fullscreen Interactive 3D Bank:** https://exchange-elevators-3d.vercel.app/bank-3d

---

## Highlights

- **CAD-True West Light-Court Alignment:** Aligns the 21-story frosted-glass exterior shell (`exchange-shell.glb`) directly to the 2012 rootARCH CAD survey (`typical-floor.png`), seating the rear hoistway wall flush against the building's recessed West light-court wall directly beneath the indented rooftop courtyard and cooling tower, with East landings opening into the central residential corridor.
- **Full Mechanical 3D PBR Engine (`src/engine/`):**
  - **Level 21 Machine Room:** 3× Otis **18ATF** geared traction machines (`TAB 20000A`, rotating 6-groove sheaves via `LatheGeometry`, finned worm-gear housing, bronze oil sight glass, animated lifting **1.6 A DC** spring-applied drum brakes), **20 HP TAA20000E29** motors (`380V 3Ph 4P · 28A · 39 Hz · 1,164 RPM`), `156 MGT` blowers, `1024 PPR PVT` encoders, deflector sheaves, and **Type E-CAR** spoked governors (`500 FPM` rated / `610 FPM` trip, `O1S` switch).
  - **Open Otis Elevonic E311VF Cabinets (`1995 / 2006 / 2012`):** Hinged double doors, 7× glowing ceramic `RDB` braking coils, galvanized spangle `DBSS` `10 kHz IGBT` drive (`~540 VDC` bus), green FR4 `RCB-II` & `MCB` PCBs with 3 relay tiers, `1P–8P` multi-car interconnect rail with animated 3-car serial ring pulses, `1–100` / `101–200` field terminal strips, and 3-coil golden `TRL` (`208V→380V`) transformer.
  - **Car-Top Otis AT400 Opener & Complete Hoistway Hall-Door Backside Rig:**
    - **Car-Top AT400 110 VDC Opener (`buildAT400Rig`):** Bolted C-channel operator header with canopy stanchions, **Otis AT400 `DOCB` / `RDOCB` electronic inverter box** (faceplate, heatsink fins, live `PWR`/`RUN`/`DOL` LEDs, armored flexible conduit), finned Otis Blue `110 VDC` motor + cast-iron right-angle gearbox + rear optical encoder, **flanged cogged timing pulley** (12 3D teeth + retaining side flanges), **seamless closed-loop toothed timing belt** (opposite-scrolling unified-UV upper/lower runs + 180° curved pulley wraps), **precision helical-spring belt tensioner** (U-channel housing, sliding carriage, hex security lock bolt, threaded leadscrew, 3D helical compression spring, flanged idler pulley), **4-bolt brass belt clamp carriage** with lost-motion pre-stroke, `DOL` (`50–51`/`52`) & `DCL` roller-arm microswitches, **Car Gate Switch (`GS` `97–98` / `RGS` `99–100`)**, complete **2-speed car-door crowned tracks + 4 grooved rollers + car 2:1 relating cable**, and Lambda IR curtain (`82–83`).
    - **Hoistway Backside Hardware (`buildEntrances`):** Formed C-channel struts, bolted gussets, header box, extruded twin-groove aluminum sill & smooth fascia, **4× brass bottom door gibs + steel fire-tab retainers**, **dual crowned steel hanger tracks** with standoffs & 4 rubber end-stop bumpers, recessed backside panels with stamped Z-channel stiffeners & riveted **`UL 1-1/2 HR` B-label fire tag**, slotted leveling hanger plates, **4× grooved poly-tired ball-bearing hanger rollers**, **4× hex-stud eccentric anti-lift up-thrust rollers**, **2:1 relating cable** with strike-end **turnbuckle + 3D helical tensioner spring** wrapping **180° around a V-grooved brass sheave** (with anti-jump keeper guard pin), **windowed coiled clock-spring spirator reel** + coaxial wire drum + fairlead + clevis wire, **articulated scissor-linkage clutch** (4 parallelogram links on 8 clevis pins, 3D return spring, twin bold cyan vanes with 30° lead-in ramps), **twin rubber-tired pickup rollers → L-shaped unlock bellcrank → physical vertical steel tie-rod → pivoting interlock latch arm** lifting the **hardened brass hook** clear of the **stationary keeper** and lifting the **phenolic/copper `DS` bridge** cleanly off the **twin glowing stationary brass `DS` jaws** inside the cutaway switch box with armored steel `EMT` hoistway conduit.
  - **Hoistways, Counterweights & Pits:** 4 structural steel I-columns, 5" divider beams (open common shaft), 12 machined steel T-rails, dynamic 6-strand hoist ropes, flexing catenary traveling cables, compensation chains, **Car 2's deeper Basement pit**, `BFS`/`CWBS` oil buffers, weighted governor tail sheaves, `PES` pit stop switch, and `7LS` bottom final limit.
  - **Target 2027 Non-Proprietary Modernization (`Sheet M-01` / `RFB EB-ELEV-CDF-2026`):** Live toggle & phased film reveal converting legacy proprietary cabinets into non-proprietary open controls (MCE / GAL / Smartrise + Yaskawa / KEB) while adding **ASME A17.1 Rope Grippers (UCMP)** and **CEDES APS** absolute magnetic tape and retaining healthy 18ATF iron, motors, governors, AT400 operators, and 2015 Innovation `WD1001 Rev L` COPs.
- **Interactive Showcase Web App (`public/index.html`):**
  - 1080p30 **4:26 Hero 3D Film** with ElevenLabs v4 narration, loudnorm-leveled mechanical foley SFX (`-16 LUFS`), proportional 8-chapter timestamp scrub bar, shareable `?t=` deep-links, WebVTT captions/chapters, and a **60fps word-synchronized highlighted transcript** (search, chapter pills, auto-follow, click-any-word seek).
  - Embedded **12-Stage Interactive WebGL2 Explorer** (`/bank-3d.html`) with OrbitControls, click-to-inspect Dec 2026 spec cards (including **8** dedicated door/opener sub-assemblies), `Door Cycle: 1× / 0.4× Slow / PAUSED` speed control on Stages 06 & 07, instant `postMessage` stage switching, `Target 2027 Mod` toggle, and `Circuits` toggle.
  - **78-Second 12-Stage 1080p PBR Tour** (`/media/elevators-tour.mp4`) with clickable WebP keyframe cards.

---

## Verified December 2026 Elevator Schedule

| Car / Unit | Stops & Entrances | Controller / Year / Serial | Group Ring Role | Modernization Phase |
| --- | --- | --- | --- | --- |
| **Car 1 (`EL-1`)** · Unit `507392` | 18 stops (`1, 3–19` Front) | `ACA21290Y1` · 1995 · S/N `5559528` (EOL 31 yr) | `ELA` Master Hub · `5P/7P` hall risers (`G1RS–G38RS`) & `8P` ORS | **Phase 1 (2027)** — priority swap w/ temp `OVL-1` bridge |
| **Car 2 (`EL-2`)** · Unit `507393` | 19 stops (**`B`**, `1, 3–19` Front) | `ACA21290BJ2` · 2006 · S/N `1350629` | `ELB` Mid-Car · `SOM` automatic failover pass-through | **Phase 2 (2028)** — resolves `WO-1021` Phase I/II fire recall |
| **Car 3 (`EL-3`)** · Unit `507394` | 19 stops (`1, 3–19` Front + **`1R, 2R` Rear**) | `ACA21290BJ2` · 2012 · S/N `09591201` | Last Car · `2P(5–8)` loopback & `CB7` fallback hall power | **Phase 3 (2030+)** — dual Front+Rear boards, spares donor |

### Confirmed Hardware Summary

- **Machine & Motor:** Otis `18ATF` (`TAB 20000A`, `15 L` synthetic oil, `1.6 A DC` Class F drum brake — no brake switches) · Otis `TAA20000E29` (`20 HP / 14.6 kW`, `380V 3Ph 4P`, `28A`, `39 Hz`, `1,164 RPM`, `156 MGT` blower, `1024 PPR PVT` shaft encoder).
- **Speed, Duty & Governor:** `500 FPM` (`2.54 m/s`), `909 kg` (`~2,000 lb`) · Type `E-CAR` governor (`500 FPM` rated / `610 FPM` trip, `1/2" 8×21` dry rope, `900 lb` pull-through, `O1S` switch on Terms `114–115`).
- **Doors & Cab Controls:** Otis `AT400` `110 VDC` operators (front all 3 + Car 3 rear `RDOCB`), 2015 Innovation Industries `WD1001 Rev L` discrete COPs (retained in modernization, saving `~$25k/cab`), UniFi Access dry-contact floor lockouts (Terms `5–37`). 2015 hardware counts: **36** interlocks, **36** spirators, **36** relating-cable sets, **140** hoistway door rollers with eccentrics, **78** door gibs.
- **Hardwired Safety Chain (`110 VAC MVS`):** `TES → EEC → SOS → O1S → 8LS → 7LS → PES → CWBS → BFS → PDS → DS → GS`.

> **Engineering & Field-Verification Notice:** Unsurveyed mechanical dimensions — drive sheave pitch diameter, exact hoist rope count/size, exact pit depth and buffer stroke, and exact counterweight side positions — are drawn at nominal proportions and are never presented as field-measured values. Field-verify all live circuits, lockout/tagout procedures, and mechanical dimensions on site before performing work.

---

## Film Chapters (`4:26` · `266.48s`)

| Chapter | Start | Title |
| --- | --- | --- |
| **01** | `0:00` | Three cars, one open shaft |
| **02** | `0:27` | Level 21 · Otis 18ATF traction machines |
| **03** | `0:59` | Inside the Otis E311VF controller |
| **04** | `1:36` | The balance in motion (`500 FPM` Car 3 trip `9 → 13`) |
| **05** | `2:01` | AT400 opener, hall door backside & `110V` safety chain (`74.8s` macro) |
| **06** | `3:16` | The pits below the shaft (Car 2 Basement pit & oil buffers) |
| **07** | `3:34` | Target 2027 non-proprietary modernization (`Sheet M-01`) |
| **08** | `4:10` | Explore the 3D bank & schematics |

---

## 12-Stage Interactive 3D Tour (`bank-3d.html` & `elevators-tour.mp4`)

| Stage | Assembly | Key Interactive Details |
| --- | --- | --- |
| `00` | **Three cars, one bank** | Full 21-story frosted-glass tower with West light-court aligned elevator core |
| `01` | **The hoistway & landings** | Open common shaft, 5" steel divider beams, double-height Level 2 lobby |
| `02` | **Steel T-section guide rails** | 12 machined steel T-rails (6 car + 6 counterweight) with floor brackets |
| `03` | **Level 21 · Otis 18ATF machines** | Rotating 6-groove sheaves, lifting 1.6 A DC brake shoes, 20 HP VVVF motors |
| `04` | **E311VF controllers & E-CAR governors** | Open Car 1 cabinet (TRL, DBSS, 7× glowing RDB, RCB-II/MCB, 1P–8P ring) |
| `05` | **Hoist ropes & counterweights** | 6-strand hoist ropes, sub-floor deflector sheaves, cast-iron counterweight fillers |
| `06` | **Car sling, Innovation COP & AT400 opener** | Car-top AT400 motor, rotating timing pulley, toothed belt & spring belt tensioner |
| `07` | **Hall door backside & interlock** | Inside-shaft cab cutaway running a live `10.5s` 5-phase clutch/hook/DS/2:1/spirator stop cycle |
| `08` | **Car 3's rear doors (`1R` & `2R`)** | Dual front + rear `AT400` (`RDOCB`) opening into the 2nd-floor service hall |
| `09` | **The pits & oil buffers** | Car 2 deeper Basement pit, `BFS`/`CWBS` oil buffers, spinning weighted tail sheave, `PES` & `7LS` |
| `10` | **A live 500 FPM trip** | Car 3 climbs Floor `9 → 13` (`0–39 Hz` VVVF) while counterweight passes descending |
| `11` | **Target 2027 Modernization** | Non-proprietary open controls, ASME A17.1 rope grippers & CEDES magnetic tape |

---

## Repository Structure

```text
exchange-elevators-3d/
├── public/                        # Static production build served by Vercel
│   ├── index.html                 # Main showcase (Hero film, transcript, 3D embed, 12-stage tour, specs)
│   ├── bank-3d.html               # Standalone & embeddable 12-stage interactive WebGL2 3D explorer
│   ├── og.png                     # Custom 1200×630 OpenGraph / Twitter share card
│   ├── favicon.svg / favicon.ico  # Custom Exchange Brass 3-Shaft architectural favicon set
│   ├── apple-touch-icon.png       # 180×180 iOS touch icon
│   ├── site.webmanifest           # Web app manifest
│   ├── assets/
│   │   ├── 3d/exchange-shell.glb  # Draco-compressed 21-story Exchange Building shell + r187 decoders
│   │   ├── vendor/                # Bundled Three.js PBR engine (elevator-bank-3d.js)
│   │   ├── fonts/                 # Self-hosted Playfair Display, Inter & JetBrains Mono
│   │   └── brand/                 # Exchange Building architectural mark
│   └── media/
│       ├── elevators-3d-v2.mp4    # 4:26 1080p30 H.264 / -16 LUFS AAC hero film (faststart)
│       ├── elevators-tour.mp4     # 1:18 1080p30 12-stage PBR tour (faststart)
│       ├── elevators-3d-v2.en.vtt # Synchronized English captions
│       ├── elevators-3d-v2-chapters.vtt
│       ├── transcript.json        # Word-level timestamps powering 60fps highlighted transcript
│       └── tour/                  # poster.webp, stage-00.webp..stage-11.webp & tour.json
├── src/engine/                    # Modular Three.js PBR source
│   ├── truth.js                   # CAD coordinates, Dec 2026 specs & click-to-inspect database
│   ├── materials.js               # Seeded procedural PBR textures (cast iron, PCB, DBSS, spirator, belt)
│   ├── builders.js                # 3D mechanical assemblies (18ATF, E311VF, AT400, Hall Door Backside, pits)
│   ├── kinematics.js              # Deterministic evalFilmState(t) physics & continuous camera spline
│   └── scene.js                   # WebGL2 Architectural Darkroom lighting, RoomEnvironment & stage manager
├── data/elevator-anatomy.ts       # Canonical 2012 CAD & Dec 2026 engineering truth dataset
├── scripts/                       # Bundling, film generation, tour capture & OG/favicon render scripts
├── SPEC.md                        # Visual & engineering specification
├── REVIEW.md                      # Frame-by-frame inspection & QA log
└── vercel.json                    # Vercel static output, range streaming & immutable cache headers
```

---

## Local Development

Serve the production showcase locally with zero build step:

```bash
npm run dev
# Open http://127.0.0.1:3099/           (Full Showcase)
# Open http://127.0.0.1:3099/bank-3d.html (Fullscreen 3D Explorer)
```

To modify the 3D Three.js PBR engine in `src/engine/` and rebuild the browser bundle:

```bash
npm install
npm run bundle
```

To regenerate the custom `1200×630` OpenGraph card (`public/og.png`) and multi-size favicons (`favicon.ico`, `apple-touch-icon.png`, `icon-512.png`):

```bash
npm run brand
```

---

## Deployment (Vercel)

The repository deploys directly as a zero-config static site via [vercel.json](vercel.json) (`"outputDirectory": "public"`), with byte-range streaming (`Accept-Ranges: bytes`) and immutable CDN caching for MP4/WebP/GLB assets.

```bash
vercel --prod
```
