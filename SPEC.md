# SPEC — Exchange Building Elevators 1, 2 & 3 (3D Architectural PBR Edition)

GOAL:    Give building staff, engineers, and modernization contractors instant physical clarity of how the Exchange Building's three Otis 18ATF / E311VF geared traction elevators operate — from the 21st-floor machine room and open controller cabinet to the hoistway balance, AT400 door interlocks, pits, and Target 2027 non-proprietary upgrade — so every mechanical and electrical decision is grounded in real hardware.
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps (plus interactive PBR WebGL2 bank-3d.html and 12-stage elevators-tour.mp4)
TIME:    ~108 s x 30 fps = ~3240 frames (locked dynamically to ElevenLabs v4 narration word timestamps)
LOOK:    ground #0b0d12 charcoal darkroom studio with subtle radial architectural key vignette (8%) and 1.5% procedural surface micro-roughness (no flat black void);
         ink #f2f1ec warm architectural white, secondary #a5aab6 cool slate, muted #6f7684;
         accents strictly rationed:
           - Otis Blue #1b5c9e (real cast-iron 18ATF machines, TAA20000E29 motors, E311VF cabinets)
           - Exchange Brass #d4a24c / #f0c878 (power path, active car highlight, hardware callouts, brand mark)
           - Signal Cyan #4ec3dc (3-car RCB group ring & Target 2027 new non-proprietary hardware)
           - Safety Amber #e69238 / Alert Coral #e05a47 (110 VAC MVS safety chain, brake ember, retiring EOL gear)
         display face: Playfair Display 600 at 56-68 px (-0.015em tracking);
         UI / architectural label face: Inter 500/600 at 28-34 px (all readable copy >= 28 px at 1080p);
         telemetry / spec numerals: JetBrains Mono 400 at 24-28 px tabular-nums;
         medium: physically-based Three.js WebGL2 studio (ACESFilmic tone mapping exposure 1.08, PMREM RoomEnvironment studio light strips intensity 0.65, warm 3200K directional key light 1.85 from upper-front-east casting PCFSoft shadows, cool 6500K rim light 0.95 from rear-west, warm low-shaft fill 0.45);
         materials: Otis Blue hammered cast-iron enamel (roughness 0.46, metalness 0.25), brushed stainless steel (roughness 0.38, metalness 0.85), machined dark gunmetal sheaves (roughness 0.42, metalness 0.78), twisted steel hoist ropes (roughness 0.48, metalness 0.82), resin-dipped golden copper TRL coils (roughness 0.35, metalness 0.55), matte ceramic RDB tubes (roughness 0.72 + animated brake-load emissive), green solder-mask FR4 PCBs (roughness 0.45, metalness 0.15), frosted architectural glass Exchange exterior shell (exchange-shell.glb, opacity 0.14 with subtle brass/slate architectural edge hairlines).
OBJECTS: every real verified assembly built to Exchange Building CAD coordinates (data/elevator-anatomy.ts) and Dec 2026 field survey:
         - Real Exchange Building 21-story exterior mesh (exchange-shell.glb, scaled 3.28084 ft/m, aligned at tx=-11.672, ty=0, tz=-1.952)
         - Open 3-car common hoistway (B through 21, 5" divider beams, 4 main structural columns, double-height open lobby at floor 2, rear service hall at 1R & 2R, 12 steel T-rails with brackets)
         - 3x Otis 18ATF Geared Traction Machines (TAB 20000A, Otis Blue finned worm-gear case, 15 L oil sight glass, grooved multi-rope drive sheave rotating at w=v/R, deflector sheave below slab, hinged 1.6 A DC Class F drum brake shoes that lift before motion and clamp at stop)
         - 3x Otis TAA20000E29 20 HP / 14.6 kW VVVF Motors (Otis Blue finned stator, 380V 39Hz 28A 1164 RPM, 156 MGT forced-air blower, shaft-mounted 1024 PPR PVT encoder)
         - 3x Type E-CAR Safety Governors (spoked wheel rotating with car, 500/610 FPM, 1/2" 8x21 governor rope, O1S switch, pit tail sheave + tension weight)
         - 3x Otis Elevonic E311VF Controller Cabinets (Car 1 1995 / Car 2 2006 / Car 3 2012): Car 1 double doors open to reveal 7x ceramic RDB braking coils + CFM1/2 fans, galvanized DBSS/OVF VVVF drive, RCB-II PCB with LEDs, MCB PCB + 3 relay tiers, 1P-8P multi-car interconnect plug rail with live 3-car ring pulse, 1-100 & 101-200 field terminal rails, bottom-left 3-coil golden TRL step-up transformer (208V->380V), TRM/TRP/CB1-CB12
         - 3x Elevator Cars in structural steel slings (crosshead + hitch springs, stiles, under-car safety plank + rail jaws, 4x 3-wheel roller guides, warm lit cab interior with 2015 Innovation WD1001 COP, Otis AT400 110 VDC car-top door operator + clutch vane, Car 3 dual front+rear 1R/2R operators, flexing catenary traveling cables, pit compensation chains)
         - Hall entrances at every served opening (animated 2-speed telescoping doors, header track, hangers, mechanical interlock beak + DS electrical contact, hall call stations, ADA LED lanterns)
         - Three pits (Car 2 deeper Basement pit, oil buffers BFS & CWBS, governor tail sheaves, PES stop switch, 7LS/8LS final limits, pit ladders)
         - Target 2027 Non-Proprietary Modernization hardware overlay (MCE/GAL/Smartrise controller + Yaskawa/KEB VVVF drive + UL K-rated transformer + ASME A17.1 Rope Gripper UCMP above 18ATF sheave + CEDES APS / ELGO absolute magnetic tape)
MOTION:  continuous deterministic camera spline (Catmull-Rom / cubic Hermite ease-in-out per chapter), zero harsh cuts;
         elevator kinematics follow true S-curve velocity/acceleration profiles (500 FPM = 8.33 ft/s max cruise, 0-39 Hz proportional drive freq, brake lift 0.35s pre-move, brake set 0.25s post-stop, exact counterweight mirror dy_cwt = -dy_car, exact sheave angle dtheta = dy / R, exact door telescope 1.4s smooth ease);
         UI callouts enter with 12-frame cubic-out opacity+translateY (18px), never overlapping 3D hero center, keeping all copy inside 80% title-safe margins.
SHOTS:
         C01 (00:00 - ~14s): Hero Cover Frame at t=0 -> 3/4 architectural push into the frosted-glass Exchange Building & open 3-car shaft (Car 1 18 stops, Car 2 Basement B, Car 3 rear doors 1R/2R).
         C02 (~14s - ~29s): Vertical dive to Level 21 Machine Room -> Otis 18ATF geared machine, 20 HP TAA20000E29 motor, 1.6 A DC brake lift, spinning grooved drive sheave & Type E-CAR 610 FPM governor.
         C03 (~29s - ~47s): Swing across 21F to open Otis E311VF Cabinet -> 208V->380V TRL transformer -> DBSS 10 kHz VVVF drive -> 7x glowing RDB coils -> RCB-II / MCB -> 1P-8P 3-car ring (Car 1 hub, Car 2 SOM, Car 3 loopback) -> 1-200 terminal rails.
         C04 (~47s - ~62s): Shaft cutaway pull-back -> Live 3-car 500 FPM kinematics: Car 3 rises 9->13 while counterweight passes descending, Car 2 serves Basement B->1, live synced telemetry bar (FPM, Hz, floor, balance).
         C05 (~62s - ~77s): Car 3 close-up cutaway -> Sling, safeties, 2015 Innovation WD1001 COP, Otis AT400 110 VDC dual front/rear operators, mechanical clutch unlocking hall interlock & telescoping 2-speed doors, 110 VAC MVS series safety chain glow.
         C06 (~77s - ~87s): Plunge into the pits -> Car 2 deeper Basement pit, BFS/CWBS oil buffers, governor tail sheave & tension weight, PES switch & 7LS bottom final limit.
         C07 (~87s - ~104s): Architectural brass X-ray sweep -> Target 2027 Non-Proprietary Modernization (Retire E311VF/RCB/TRL/PTD -> Install Non-Proprietary Controller+VVVF, UL Xfmr, ASME A17.1 Rope Gripper, CEDES Tape; Retain 18ATF, 20 HP motor, E-CAR governor, AT400, 2015 COP; Phase 1->2->3).
         C08 (~104s - ~112s): Pull back to illuminated 21-story Exchange Building hero hold -> Facility OS brass mark, title lockup, and two scannable QR cards (elevator-anatomy & hyperframes/elevators).
BANNED:  flat white void, MeshToonMaterial boxy primitives, blinding white 3D rectangle pasted on dark canvas, bloom washing out mechanical detail, floating ungrounded boxes, fake/unverified numbers (never claim measured sheave diameter, rope count, or pit depth), word "AI" anywhere in narration or text, docked corner logo before end card, fading from black at t=0.
QA:      Verify frame 0 cover thumbnail, midpoint of every chapter C01-C08, macro close-ups of 18ATF brake lift, open E311VF interior, Car 3 clutch & door telescope, counterweight pass-by, 2027 Mod sweep, end card QR legibility, 360px phone legibility, and zero hyperframes check errors.
