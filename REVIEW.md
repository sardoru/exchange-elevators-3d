# REVIEW — Exchange Building Elevators 1, 2 & 3 (3D Architectural PBR Edition)

## Creative Calls & Storylines Not Built
- **Chosen direction:** Architectural Darkroom PBR (`#0b0d12` charcoal studio, Otis Blue `#1e60a6` hammered cast-iron 18ATF machines & TAA20000E29 motors, frosted-glass `exchange-shell.glb`, Exchange Brass `#d4a24c` accents, Signal Cyan `#4ec3dc` 3-car ring & Target 2027 hardware, Safety Amber `#f09a36` 110 VAC MVS safety chain).
- **Single continuous 3D camera flight:** Rather than cutting between disconnected 2D/3D slides or pasting a blinding white orthographic 3D box onto a dark canvas, one continuous deterministic Three.js WebGL2 camera flies seamlessly from the 21-story Exchange Building tower into Level 21, inside Car 1's open E311VF cabinet, down the mid-tower hoistway for live 500 FPM counterweight kinematics, into Car 3's AT400 door clutch & interlock, down into Car 2's Basement pit, and back to Level 21 for the Target 2027 non-proprietary modernization reveal.
- **Not built:** Light drafting-paper studio variant (user selected Architectural Darkroom PBR); full re-voicing of the 12-minute admin walkthrough film (scoped to the 3D bank tour + new standalone hero 3D film per user request).

## Ground Truth Incorporated (Dec 2026 Engineering Survey)
- Otis **18ATF** geared traction (`TAB 20000A`, Car 3 S/N 1420, 15 L synthetic oil, **1.6 A DC** spring-applied drum brake, no brake switches).
- Otis **TAA20000E29** 20 HP / 14.6 kW VVVF motors (380V 3-phase 4-pole, 28A, 39 Hz, 1,164 RPM, 156 MGT forced-air blower, **1024 PPR PVT** quadrature encoder).
- Verified speed & duty: **500 FPM (2.54 m/s)**, **909 kg (~2,000 lb)**.
- Verified **Type E-CAR** safety governor (**500 FPM** rated / **610 FPM** trip, **1/2" 8×21** steel rope, **O1S** switch 114–115).
- Verified open **Otis Elevonic E311VF** cabinet (`1995 / 2006 / 2012`): 3-coil golden **TRL** `208V→380V` transformer, galvanized **DBSS** `10 kHz IGBT (~540 VDC bus)` drive, **7× ceramic RDB** braking coils, **RCB-II** & **MCB** PCBs + relays, **1P–8P** interconnect rail (Car 1 ELA hub, Car 2 SOM, Car 3 loopback), **1–100 / 101–200** field terminal rails.
- **Otis AT400 110 VDC** front/rear door operators (Car 3 dual `1R` & `2R`), **2015 Innovation WD1001 Rev L** COPs, **110 VAC MVS** hardwired safety chain, **Target 2027 Non-Proprietary Modernization (Sheet M-01 / RFB EB-ELEV-CDF-2026)**: MCE/GAL/Smartrise + Yaskawa/KEB + UL K-rated xfmr + ASME A17.1 Rope Gripper (UCMP) + CEDES APS tape while retaining healthy 18ATF machines, motors, governors, AT400 operators & 2015 COPs.
- Unsurveyed dimensions (sheave pitch diameter, exact hoist rope count, exact pit depth, exact counterweight side) are never stated as measured facts.

## Issues Found & Fixed During Visual Inspection
- **P0 — Chained `.add(makeCyl(...)).position.set(...)`:** In Three.js, `Group.add()` returns the parent group, displacing machines, governors, cabinets, and pit buffers. Fixed `makeCyl` to accept explicit `(x, y, z)` coordinates; verified every assembly aligned to CAD coordinates.
- **P0 — Machine room floor solid bronze trim:** Replaced full-width `mrTrim` plate with 4 thin perimeter brass edge rails exposing the textured dark concrete slab.
- **P0 — Foreground East lobby slab occlusion in C04/C05/C06:** Grouped East lobby slabs separately and faded them cleanly during interior shaft & pit cutaway chapters.
- **P0 — C03 cabinet close-up camera grazing Car 1's worm gear (`t=74s`):** Rerouted camera cleanly down the open north-west aisle between Car 1 and Car 2 machines; verified unobstructed views of DBSS, RCB-II/MCB, 7× glowing RDB coils, and 3 golden TRL coils.
- **P0 — Building shell alignment (`SHELL.tx`/`tz` + `MR.x0`):** The legacy `-11.672` shell X offset left the elevator shaft column ~18 ft too far East (near the East street facade). Updated `SHELL.tx` to `+6.41` and `SHELL.tz` to `0.0` so the hoistway rear wall (`-3.54 ft`) sits flush against the building's recessed West light-court wall (`x_glb = -3.033 m`) directly in line with the indented rooftop courtyard and cooling tower (matching `typical-floor.png`), and trimmed `MR.x0` (`-8.5 → -4.5 ft`) so the machine room slab does not overhang West into the light court.
- **P1 — Full Hall Door Backside, AT400 Opener, Belt Tensioner & Spirator Tensioner:** Upgraded `buildCarAssembly` and `buildEntrances` with a full hoistway-side mechanical rig (dual steel tracks, 4× spinning hanger rollers, 4× eccentric up-thrust rollers, sill gibs, 2:1 relating sheave + dynamic steel cable strands, coiled spirator spring closer/tensioner drum + cable, cutaway interlock hook/keeper + live emerald/orange 110 VAC `DS` contact, twin expanding cyan clutch vanes clamping twin brass pickup rollers + unlock release lever, and car-top Otis AT400 110 VDC motor, toothed drive belt & spring-loaded belt tensioner pulley). Expanded Hero Film Chapter C05 (`74.76s`, ElevenLabs v4, total film `266.48s`) and 3D Anatomy Tour Stages 06 & 07 (`10.5s` full 5-phase stop sequence) with click-to-inspect Dec 2026 spec cards for all 6 door sub-assemblies.
- **P1 — Cover & End Card framing (`t=0s`, `t=222s`):** Pulled camera back so the entire 21-story Beaux-Arts Exchange Building (ground arches through mansard roof) sits cleanly on the right 55% with zero text overlap; tightened kicker/URL wrapping.
- **P1 — C05 west→east swing (`t=140.65s`):** Added exterior north-rail waypoint (`t=132.0s` & `139.8s`) so camera arcs cleanly outside Car 3's cab wall.
- **P1 — VTT caption readability:** Normalized hyphenated TTS phonetic cues (`eighteen-A-T-F`, `E-three-eleven-V-F`) into crisp engineering notation (`18ATF`, `E311VF`, `AT400`, `1P–8P`) in `renders/elevators-3d-v2.en.vtt`.

## Measured vs Visual Verification
- **Measured (`npx hyperframes check --json`):** `ok: true` — `lint: 0 errors / 0 warnings`, `runtime: 0 errors / 0 warnings`, `layout: 0 errors / 0 warnings`, `contrast: 21/21 passed`, `audio: 0 errors / 0 warnings`.
- **Visual inspection:** Inspected full-res desktop frames (`0s, 22.5s, 45.5s, 69s, 74s, 81s, 87s, 113.5s, 145s, 152.5s, 169.5s, 205s, 222s`), official `snapshot --review` beat sheets, cut-seam strips (`review-seam-02.jpg`), and 360px phone sheets (`review-phone-1.jpg`).
- **Sound verification:** ElevenLabs v4 narration (`Andrea`) and mechanical foley SFX (`brake-lift`, `brake-clamp`, `traction-hum`, `relay-click`, `door-slide`, `sweep-whoosh`, `mod-lock`) were generated and loudnorm-measured (`-18 LUFS / -2 dBTP` SFX mixed at `0.26–0.38` under `1.0` narration), NOT listened to by ear — please verify audio feel in the Studio preview!

## Warnings Kept on Purpose
- `craft: dead_stretch` (DOM-only): The HyperFrames DOM craft pass detects periods where overlay copy intentionally holds steady for reading while continuous WebGL2 3D camera movement and elevator kinematics are animating underneath every frame. Deliberately preserved so text never jitters while the viewer watches the 3D mechanics.

## Weakest Shot / Next-Pass Opportunity
- The C07 Target 2027 modernization transition swaps legacy E311VF cabinets cleanly into modern cyan/slate cabinets with ASME A17.1 rope grippers and CEDES tape; with a shader clip-plane scanline pass in a future iteration, an illuminated vertical brass X-ray curtain could physically sweep across the cabinets mid-morph.
