# Tokyo 3D Railway Game — Native OpenStreetMap Yamanote Loop (`game.html`)

A standalone procedural Web3D board game combining native OpenStreetMap (OSM) 3D vector buildings, a Three.js elevated model railway viaduct, real-world Tokyo GIS survey data, and economic strategy gameplay along the complete 30-station JR Yamanote Line ring circuit.

---

## 1. Overview & Vision

`game.html` is an independent, zero-dependency 3D transportation board game built inside the `train-3d` ecosystem. Rather than using an idealized diorama grid, it places an interactive, tactile model train directly into the actual geometry of Tokyo using vector tiles and real GPS coordinates.

Players take on the role of a Tokyo commuter train conductor and freight dispatcher:
- Roll the tactile 3D dice to traverse 30 real Yamanote Line stations.
- Purchase regional specialty cargo at station shops (e.g., Akihabara AI GPUs, Nippori Edo Silk, Ueno Panda Souvenirs).
- Deliver high-demand cargo across Tokyo to fulfill active delivery contracts for substantial profit.
- Navigate dynamic buffs (green signals, clearance bonuses) and debuffs (speed restrictions, station delays).
- Strive for **S-Rank** within 20 turns by optimizing transit routes, cargo capacity, and financial earnings.

---

## 2. System Architecture

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│                             game.html Entry Point                           │
├──────────────────────────────────────┬──────────────────────────────────────┤
│ MapLibre GL JS v4 (WebGL 2 Canvas)   │ DOM / 2D UI Overlay (game-hud)       │
│  ├─ OpenFreeMap Vector Basemap       │  ├─ Minimalist Top Command Bar       │
│  ├─ 3D Extruded OSM Buildings        │  ├─ 2-Slot Game Inventory Hotbar     │
│  └─ Three.js Custom WebGL Layer      │  ├─ Tactile 3D Dice Button           │
│      ├─ Mercator Coordinate Anchor   │  ├─ Visual Trade Route Flow Modal    │
│      ├─ 30-Station Catmull-Rom Track │  ├─ Icon-Driven Event & Buff Cards   │
│      ├─ Articulated 3-Car Train      │  └─ Arcade Victory Modal             │
│      └─ Floating Station Beacons     │                                      │
├──────────────────────────────────────┴──────────────────────────────────────┤
│                            Underlying Game Services                         │
│  ├─ OsmGameEngine (src/osm-game/game-engine.js): Pure state machine        │
│  ├─ YamanoteData (src/osm-game/yamanote-data.js): 30-Station WGS84 GIS data │
│  └─ GameAudioEngine (src/osm-game/game-audio.js): Synthesized Web Audio     │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Technology Stack & Key Modules

### A. Real GIS Vector Terrain (`game.html`, MapLibre GL JS v4)
- **Base Style**: Sourced from `https://tiles.openfreemap.org/styles/liberty` over HTTPS.
- **3D Building Extrusions**: Dynamic `fill-extrusion` layer querying the `openmaptiles` building source. Buildings scale in real-time with height-based linear color interpolation (`#151e2e` to `#3b4f6b`) and architectural opacities.
- **Muted Architectural Styling**: Desaturates distractions (amenities, transit shields, POIs) while preserving structural urban contours so the elevated railway viaduct stands out.

### B. Three.js Custom WebGL 2 Layer (`src/osm-game/map-layer-three.js`)
- **Coordinate Projection**: Converts WGS84 GPS coordinates (`[lng, lat]`) into Three.js metric coordinates centered at Tokyo Station origin (`139.7671, 35.6812`) via MapLibre's `MercatorCoordinate.fromLngLat()`.
- **Closed Rail Spline**: Constructs a continuous closed 3D Catmull-Rom curve connecting all 30 stations at an elevated altitude of $+16.0\,\text{m}$.
- **Elevated Viaduct Geometry**: Procedurally sweeps double tracks, rail ties, guardrails, and structural viaduct pillars down to ground level using unified `Float32Array` buffers.
- **Articulated Commuter Train**: 3-car model train featuring car bodies, roofs, undercarriage bogies, glowing headlights/taillights, and an animated pantograph.
- **Floating Station Markers**: Color-coded diamond gems and luminous vertical beacons marking every station along the loop.

### C. Game Engine State Machine (`src/osm-game/game-engine.js`)
- **Deterministic State Machine**: Governs states (`ready`, `rolling`, `moving`, `station_modal`, `event_modal`, `victory`, `game_over`).
- **Kinematic Travel**: Calculates smooth journey progress between stations using cubic easing:
  $$\text{progress}(t) = 3t^2 - 2t^3$$
- **Turn Progression**: Enforces a 20-turn limit with anti-softlock protections.
- **Station Economy & Deliveries**:
  - Manages player funds (starts with $¥10,000$).
  - Inventory capacity limited to 2 cargo slots.
  - Generates initial city delivery bounties connecting producer stations to consumer terminals.
  - Automatically evaluates cargo delivery upon station arrival and awards rewards.

### D. Procedural Synthesized Audio (`src/osm-game/game-audio.js`)
- **Zero Asset Downloads**: All audio is synthesized via the Web Audio API with zero external MP3/WAV files.
- **Sound Catalog**:
  - **Dice Roll Rattle**: 8 randomized bandpass noise bursts simulating tumbling dice.
  - **VVVF Motor Acceleration**: Procedural frequency ramps with lowpass filter sweep mimicking Japanese commuter train inverters.
  - **Rail Joint Clicks**: High-frequency resonant click pairs occurring at track intervals.
  - **Station Chime**: 4-note melodic sequence in D Major ($587.33\,\text{Hz}, 739.99\,\text{Hz}, 880.00\,\text{Hz}, 739.99\,\text{Hz}$).
  - **Train Horn**: Dual-tone Japanese commuter horn ($415\,\text{Hz} + 520\,\text{Hz}$).
  - **Victory Fanfare**: Arpeggiated celebratory chord progression.
- **Resilient Audio Lifecycle**: Unlocks smoothly on the first user interaction (`pointerdown` or `keydown`), with mute toggle support.

### E. Minimalist, Self-Explaining UI (`src/osm-game/game-ui.js`, `css/osm-train-game.css`)
- **Elimination of Text Bloat**: No verbose lore paragraphs or wall-of-text instructions. All mechanics are communicated via numbers, icons, arrows, and glowing status pills.
- **Top HUD**: Compact floating glassmorphism status bar showing:
  - Return link `[←]`
  - Current Station badge (e.g. `[JY01 東京]`)
  - Funds (`¥10,000`)
  - Deliveries completed (`0/5`)
  - Turns remaining (`1/20`)
  - Audio & horn controls
- **Tactile 3D Dice Button**: The 3D dice cube itself is the primary interactive button. Features glowing emerald neon pips, hover lift, rolling shake animation, and dynamic labels (`ROLL`, `CRUISING`, `WAIT`).
- **2-Slot Inventory Hotbar**: RPG-style square inventory slots (`54×54px`) in the bottom-left corner. Empty slots show a subtle `+`; filled slots glow with an emerald border, item icon, and destination badge (e.g. `東京`).
- **Visual Trade Route Modal**: Replaces text descriptions with an instant trade flow graphic:
  $$\text{BUY: } ¥2,200 \longrightarrow \mathbf{+¥11,800 \text{ Profit}} \longrightarrow \text{SELL AT 東京: } ¥14,000$$
- **Icon-Driven Event Modals**: Clean cards showing an alert icon, bold title (`GREEN SIGNAL`), and high-contrast badge (`+2 EXTRA MOVES`).
- **Arcade Victory Card**: S-Rank badge with 4 clean stat cards and a `PLAY AGAIN` button.

---

## 4. JR Yamanote Line 30-Station Circuit

The game models all 30 official stations of the Yamanote Line loop in authentic clockwise order:

| Index | Station Code | Japanese | Romaji | Tile Type | Specialty Store / Cargo |
| :---: | :---: | :--- | :--- | :---: | :--- |
| 0 | **JY01** | 東京 | Tokyo | Station | Tokyo Gransta: *Imperial Wagyu Bento* |
| 1 | **JY02** | 神田 | Kanda | Debuff | *Flange Squeal Deceleration (-1 Station)* |
| 2 | **JY03** | 秋葉原 | Akihabara | Station | Radio Kaikan: *Quantum AI GPUs* |
| 3 | **JY04** | 御徒町 | Okachimachi | Buff | *Jewelry Clearance (+¥2,500 Bonus)* |
| 4 | **JY05** | 上野 | Ueno | Station | Ueno Zoo Park Shop: *Giant Panda Souvenir* |
| 5 | **JY06** | 鶯谷 | Uguisudani | Event | *Mystery Transit Draw* |
| 6 | **JY07** | 日暮里 | Nippori | Station | Fabric Town: *Artisan Edo Silk* |
| 7 | **JY08** | 西日暮里 | Nishi-Nippori | Buff | *Express Green Corridor (+1 Extra Move)* |
| 8 | **JY09** | 田端 | Tabata | Debuff | *Locomotive Yard Switchback (-¥1,500)* |
| 9 | **JY10** | 駒込 | Komagome | Event | *Mystery Transit Draw* |
| 10 | **JY11** | 巣鴨 | Sugamo | Buff | *Jizo Pilgrimage (+¥2,000 Bonus)* |
| 11 | **JY12** | 大塚 | Otsuka | Event | *Mystery Transit Draw* |
| 12 | **JY13** | 池袋 | Ikebukuro | Station | Sunshine City: *Anime & Manga Merch* |
| 13 | **JY14** | 目白 | Mejiro | Buff | *Smooth Track Clearance (+¥1,500)* |
| 14 | **JY15** | 高田馬場 | Takadanobaba | Debuff | *Student Peak Congestion (Skip Next Turn)* |
| 15 | **JY16** | 新大久保 | Shin-Okubo | Event | *Mystery Transit Draw* |
| 16 | **JY17** | 新宿 | Shinjuku | Station | Shinjuku Department Store: *Luxury Voucher* |
| 17 | **JY18** | 代々木 | Yoyogi | Buff | *Rapid Transit Signal (+2 Extra Moves)* |
| 18 | **JY19** | 原宿 | Harajuku | Event | *Mystery Transit Draw* |
| 19 | **JY20** | 渋谷 | Shibuya | Station | Shibuya 109: *Harajuku Streetwear* |
| 20 | **JY21** | 恵比寿 | Ebisu | Buff | *Gourmet District Subsidy (+¥3,000)* |
| 21 | **JY22** | 目黒 | Meguro | Event | *Mystery Transit Draw* |
| 22 | **JY23** | 五反田 | Gotanda | Debuff | *River Bridge Speed Check (-1 Station)* |
| 23 | **JY24** | 大崎 | Osaki | Event | *Mystery Transit Draw* |
| 24 | **JY25** | 品川 | Shinagawa | Station | Konan Fish Port: *Bluefin Tuna Sashimi* |
| 25 | **JY26** | 高輪ゲートウェイ | Takanawa Gateway | Buff | *Next-Gen Automated Yard (+¥4,000)* |
| 26 | **JY27** | 田町 | Tamachi | Event | *Mystery Transit Draw* |
| 27 | **JY28** | 浜松町 | Hamamatsucho | Buff | *Monorail Coastal Link (+1 Extra Move)* |
| 28 | **JY29** | 新橋 | Shimbashi | Debuff | *Salaryman Rush Hour (Skip Next Turn)* |
| 29 | **JY30** | 有楽町 | Yurakucho | Event | *Mystery Transit Draw* |

---

## 4.5. 2-Player Local Pass-and-Play Mode

`game.html` includes a fully integrated **2-Player Local Pass-and-Play Mode** allowing two human players to compete on the same device:

1. **Parallel Double-Track 3D Kinematics**:
   - Both trains occupy the elevated viaduct simultaneously using lateral normal offsets along the Catmull-Rom spline:
     - **Player 1**: Emerald Green livery (`0x00965e`), inner track offset $-1.8\,\text{m}$.
     - **Player 2**: Sunset Orange livery (`0xf15a24`), outer track offset $+1.8\,\text{m}$.
   - Trains maintain $3.6\,\text{m}$ center-to-center track gauge separation, ensuring $0.4\,\text{m}$ physical clearance between car sides and zero mesh clipping even when both trains are stopped at the exact same platform.
2. **Alternating Turn & Round Accounting**:
   - Players take alternating turns rolling the dice and cruising.
   - The round counter (`1/20`) increments only after both players take their turn.
   - Floating turn switch banners and top bar indicator pills (`[P1 🟢]` / `[P2 🟠]`) clearly designate who has the controls.
3. **Competitive Bounty Racing & Fallback Economy**:
   - 10 city delivery contracts form a shared bounty pool. The first player to deliver cargo to the destination claims the high-value payout.
   - If the second player delivers the same cargo later, anti-softlock logic automatically sells it for its base value at any non-purchase station.
4. **Head-to-Head Versus Victory**:
   - Triggers when a player reaches 5 completed missions or ¥50,000, or when 20 rounds are completed.
   - Renders a two-column comparison card declaring the winning dispatcher with trophy 🏆 and crown 👑, comparing Funds, Completed Deliveries, Score, and Rank (S/A/B/C).
5. **Instant Mode Toggle**:
   - Players can toggle between `[2P]` and `[1P]` directly from the top bar. Switching to solo mode smoothly parks and hides the second train without reloading the page.

---

## 5. Controls & User Interactions

| Input | Action | Description |
| :--- | :--- | :--- |
| **Click 3D Dice** | Roll Dice | Initiates turn, rattles dice, and advances train by 1–6 stations |
| **`Space`** | Roll / Horn | Rolls dice when ready; blows train horn when traveling |
| **`F` / Target Icon** | Focus Train | Smoothly flies camera back to follow the train (`zoom: 17.3`, `pitch: 58°`) |
| **Map Icon** | City Overview | Flies camera to macro view of Tokyo (`zoom: 12.0`, `pitch: 35°`) |
| **Compass Icon** | Free Camera | Unlocks camera orientation for manual orbit and panning |
| **`+` / `−`** | Zoom In / Out | Smoothly changes altitude without breaking train tracking |
| **Mouse Drag** | Manual Pan | Seamlessly transitions into Free Camera mode without jerky snaps |
| **`SKIP` Chip** | Fast-Forward | Immediately skips train travel animation and lands at target station |
| **Speaker Icon** | Toggle Audio | Mutes or unmutes synthesized Web Audio engine |
| **Horn Icon** | Blow Horn | Triggers dual-tone E235 commuter horn sound effect |

---

## 6. Automated Testing & Verification

The game is verified via the project's headless regression test suite (`scripts/game-qa.mjs`):

```bash
# Run all project test suites (Physical Clearance + Geometry Invariance + Board Game)
npm test

# Run only board game headless test suite
npm run qa:game
```

### Test Coverage in `scripts/game-qa.mjs`:
- **Station Topology & Coordinates**: Validates that all 30 stations exist, indices are monotonic, GPS coordinates fall within Tokyo metropolitan bounds, and types are valid enum members.
- **Shop & Cargo Integrity**: Asserts that all stations with stores feature valid goods where `cost > 0` and `baseValue > cost`.
- **Mission Topology**: Validates origin/target station indices and verifies cargo IDs match producer stores.
- **Dice Probabilities**: Validates raw range $[1, 6]$ and effective moves under buffs/debuffs.
- **Inventory & Delivery Simulation**: Simulates purchasing 2 items, verifying rejection of a 3rd item (capacity limit), and testing reward payout and cargo removal upon arrival at destination.
- **Anti-Softlock Verification**: Ensures `skipNextTurn` flags clear reliably after a single skipped turn.
- **Victory & Rank Evaluation**: Tests victory triggers and ranking formula (S, A, B, C).

---

## 7. File Manifest

| File Path | Description |
| :--- | :--- |
| [`game.html`](../game.html) | Main HTML entry point, stylesheet links, MapLibre GL / Three.js CDN imports, and import map |
| [`css/osm-train-game.css`](../css/osm-train-game.css) | Minimalist glassmorphism HUD styles, responsive layouts, 3D dice styling, and arcade modals |
| [`src/osm-game/yamanote-data.js`](../src/osm-game/yamanote-data.js) | Complete WGS84 GPS survey coordinates for 30 stations, tile events, cargo catalog, and liveries |
| [`src/osm-game/map-layer-three.js`](../src/osm-game/map-layer-three.js) | Custom Three.js layer for MapLibre GL: elevated viaduct, train model, station beacons, and tracking |
| [`src/osm-game/game-engine.js`](../src/osm-game/game-engine.js) | State machine, turn loop, movement kinematics, cargo trading, delivery completion, and scoring |
| [`src/osm-game/game-audio.js`](../src/osm-game/game-audio.js) | Zero-dependency Web Audio procedural synthesis engine (dice, motor, horn, chimes, fanfare) |
| [`src/osm-game/game-ui.js`](../src/osm-game/game-ui.js) | MapLibre controller, camera tracking loop, tactile dice bindings, visual shop modal, and toast alerts |
| [`scripts/game-qa.mjs`](../scripts/game-qa.mjs) | Headless Node.js QA test suite verifying all 30 stations, missions, dice, economy, and victory rules |
| [`assets/tokyo-train-emblem.jpg`](../assets/tokyo-train-emblem.jpg) | High-resolution game emblem asset featuring commuter train on elevated viaduct against Tokyo skyline |
| [`sitemap.xml`](../sitemap.xml) | Search engine sitemap registering `game.html` with priority 0.9 |
| [`robots.txt`](../robots.txt) | Search engine crawler permissions allowing `/game.html` indexing |

---

## 8. SEO, PWA & Discoverability

`game.html` is indexed and optimized for search engines and social platforms:
- **Canonical URL**: `https://train.bachnhan.com/game.html`
- **Social Media Cards**: Open Graph ($1200\times 675$ artwork, bilingual locales) and Twitter `summary_large_image`.
- **Structured Data**: Schema.org JSON-LD graph specifying `VideoGame`, `SoftwareApplication` (1P/2P, WebGL 2, zero cost), and `BreadcrumbList`.
- **Sitemap & Robots**: Indexed in `sitemap.xml` with priority `0.9` and permitted in `robots.txt`.
- **PWA Ready**: Mobile web app capable (`apple-mobile-web-app-capable`, `black-translucent` status bar).
