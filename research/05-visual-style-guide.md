# Genie Grimoire — Visual Style Guide

> **Audience Target:** Cozy, all-ages magical arcade RPG — warm and welcoming for primary & upper-school classrooms on a projector, yet crisp, stylish, and rewarding for adults.
> **Aesthetic North Star:** *Cozy Twilight Storybook Observatory* (Studio Ghibli warmth + Zelda clarity + Hades graphic crispness, zero grimdark/gore).

---

## 1. Art Direction & Color System

### 1.1 Mood & Lighting Rules
- **Warm Twilight, Never Pitch Black:** Ground floors live in rich indigo-slate (`#242B4A`–`#2F385E`), illuminated by warm lantern pools (`#FDE68A` at 12–18% alpha) so bright characters and spells pop effortlessly even on washed-out classroom projectors.
- **Storybook Ink Outlines:** All Canvas entities use a `2.5px` deep-navy ink stroke (`#13172E`) plus a soft oval ground shadow (`rgba(15, 20, 41, 0.35)`). This keeps silhouettes crisp at any zoom level.
- **Zero Visual Clutter on Floors:** Courtyard tiles use low-contrast stone seams (≤ 6% luminance delta) so enemies, runes, and familiars always read first.

### 1.2 Core Palette Tokens (CSS & Canvas)

```css
:root {
  /* === Environment / Canvas Grounds === */
  --bg-void:             #13172E; /* Deep twilight framing & entity ink outline */
  --bg-zone1-floor:      #273054; /* Zone 1: Observatory Courtyard (cozy slate-blue) */
  --bg-zone1-tile:       #2E3861; /* Subtle checkerboard/cobble highlight */
  --bg-zone2-floor:      #23344D; /* Zone 2: Moonlit Garden Courtyard (teal-indigo) */
  --bg-zone2-tile:       #2B3F5C; /* Garden stone accent */
  --bg-zone3-floor:      #2B254D; /* Zone 3: Starlight Boss Arena (plum-indigo) */
  --bg-zone3-ring:       #3B336B; /* Arena floor constellation ring */
  --env-lantern-glow:    #FDE68A; /* Warm lantern radial pools (use at 12-18% alpha) */
  --env-hedge-leaf:      #2D6A62; /* Courtyard foliage / borders */
  --env-stone-wall:      #46517A; /* Raised parapet / shrine base */

  /* === HUD Surfaces & Accessible Foregrounds === */
  --hud-surface:         rgba(20, 24, 48, 0.88); /* Frosted panel backdrop */
  --hud-surface-solid:   #181D38; /* Modal / Shrine config card */
  --hud-surface-elevated:#232A4F; /* Hover state / input field */
  --hud-border:          #4B568A; /* Crisp 1.5px panel border (3.1:1 vs void) */
  --text-primary:        #F8FAFC; /* 14.8:1 contrast on --hud-surface-solid */
  --text-secondary:      #CBD5E1; /* 10.6:1 contrast on --hud-surface-solid */
  --text-muted:          #94A3B8; /* 5.8:1 contrast (passes WCAG AA) */

  /* === 4 Colorblind-Friendly AI Habit Runes === */
  --rune-goal:           #FBBF24; /* Sunburst Gold   | Shape: ◆ Star/Diamond */
  --rune-goal-glow:      #FEF08A;
  --rune-context:        #38BDF8; /* Sky Cerulean    | Shape: ● Compass Ring */
  --rune-context-glow:   #BAE6FD;
  --rune-constraints:    #F472B6; /* Orchid Berry    | Shape: ⬡ Shield Hex   */
  --rune-constraints-glow:#FBCFE8;
  --rune-verification:   #34D399; /* Mint Emerald    | Shape: ▲ Check Prism  */
  --rune-verification-glow:#A7F3D0;

  /* === RPG Meters & Feedback === */
  --meter-resolve:       #FB7185; /* Warm Coral-Rose (Player Resolve / Hearts) */
  --meter-mana:          #60A5FA; /* Starlight Blue  (Arcane Mana) */
  --meter-xp:            #C084FC; /* Enchanted Lilac (Mastery XP) */
  --feedback-crit:       #FDE047; /* Critical Clarity burst */
  --feedback-solid:      #38BDF8; /* Solid Cast wave */
  --feedback-miscast:    #E879F9; /* Playful Miscast puff (never harsh red) */
}
```

### 1.3 Rune Quadruple-Encoding (Colorblind & Projector Safe)
Never convey a Rune by color alone. Every Rune pill, spell beam, and Familiar badge combines **Color + Geometric Shape + Lucide Icon + Short Label**:

| AI Habit | Hex | Contrast on `#181D38` | Canvas Shape | Lucide Icon | Short Label |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **Goal** | `#FBBF24` | 10.4:1 | `◆` 4-Point Star / Diamond | `Target` | `GOAL` |
| **Context** | `#38BDF8` | 8.5:1 | `●` Concentric Compass Ring | `Compass` | `CONTEXT` |
| **Constraints** | `#F472B6` | 6.5:1 | `⬡` Rounded Shield Hexagon | `Shield` | `RULES` |
| **Verification** | `#34D399` | 9.5:1 | `▲` Upward Check Prism | `CheckCircle2` | `CHECK` |

---

## 2. Canvas Sprite Specifications (Procedural 2D)

All entities are drawn in logical world coordinates (`1 tile = 48px`, `1280×720` default viewport) using standard HTML5 Canvas 2D primitives (`arc`, `roundRect`, `bezierCurveTo`, `lineTo`).
**Shared Render Pass Order:**
1. Ground contact shadow (`ctx.ellipse`, `rgba(15, 20, 41, 0.35)`).
2. Under-aura / targeting ring (if active).
3. Body layers (back-to-front, stroked with `#13172E`, `lineWidth = 2.5`).
4. Expressive eyes / face (always oriented slightly toward movement or target).
5. Overhead status badge / speech micro-callout (if active).

### 2.1 Characters & Props

#### Apprentice Wizard (Player)
- **Hitbox / Visual Size:** `r = 18px` hitbox, `44×52px` visual footprint.
- **Silhouette & Layers:**
  1. **Trailing Scarf:** 2 connected circles (`r = 6, 4`, `#FBBF24`) lagging behind velocity vector.
  2. **Robe Body:** Rounded bell/cone (`#3B82F6` fill, `#93C5FD` center trim stripe) with gentle idle squash-stretch (`scaleY = 1 + 0.03 * sin(t*4)`).
  3. **Face Peek:** Warm crescent (`#FDE6D2`) with two cheerful dark-navy dot eyes (`#13172E`) + tiny white sparkle catchlights.
  4. **Wizard Hat:** Wide tilted ellipse brim (`#1E3A8A`) + slightly floppy curved cone (`bezierCurveTo`) with a gold band (`#FBBF24`) and a tiny star tip that tilts `±10°` toward movement.
  5. **Wand / Staff:** Held at right side (`18px` warm oak `#B45309` line) with a glowing orb tip (`r = 5px`) that shifts color to match the strongest active Rune during casting.
- **Arcane Focus (Hold Space):** Draws a rotating dashed golden-cerulean clockwork ring (`r = 38px`) around the player's feet and raises the wand overhead.

#### Archmage Mentor (Zone 1 Guide NPC)
- **Hitbox / Visual Size:** `r = 22px` hitbox, `52×64px` visual footprint.
- **Silhouette & Layers:**
  1. **Warm Safe-Zone Aura:** Soft pulsing gold ring (`r = 46px`, `rgba(251, 191, 36, 0.22)`).
  2. **Cloak:** Tall rounded trapezoid (`#5B21B6` deep twilight plum, `#FBBF24` star-dot hem).
  3. **Cloud Beard & Head:** Overlapping white/lavender circles (`#F1F5F9`) forming a fluffy crescent beard, tiny gold round spectacles (`ctx.stroke` two `r = 4px` circles), friendly curved happy-eyes (`ctx.arc` smile arcs).
  4. **Orbiting Grimoire:** Small open book (`16×12px`, `#FEF3C7` pages, `#7C3AED` cover) bobbing `sin(t*3) * 4px` to the left.

#### Training Dummy (Zone 1 Target)
- **Hitbox / Visual Size:** `r = 20px`, `40×48px`.
- **Layers:** Wooden cross-post (`#92400E`), plump stitched burlap sack (`#D6B28D` `roundRect`), painted 3-ring bullseye (`#F8FAFC` / `#FB7185`) on torso, goofy X-button eyes.
- **Hit Reaction:** Damped spring wobble (`rotation = sin(hitT * 24) * exp(-hitT * 5) * 0.45`) + straw sparkle puff.

---

### 2.2 Orbiting AI Familiars
All three orbit the player at radius `52–68px` with gentle vertical bob (`sin(t * 4 + phase) * 3px`) and shift forward when actively performing their habit.

| Familiar | Core Visual & Canvas Primitives | Active (Strong Config) Visual | Funny Failure / Hallucination State |
| :--- | :--- | :--- | :--- |
| **Scout Sprite** *(Context)* | `22×22px`. Teardrop cerulean glow-owl (`#38BDF8`), white belly dot, two fluttering translucent oval wings (`rgba(186,230,253,0.75)`), tiny brass lens (`#FBBF24`) orbiting front. | Projects a soft translucent cerulean spotlight cone onto the true target and pins a rotating `●` crosshair on its weak spot. | **Butterfly Chase:** Flies off in goofy figure-8 loops chasing tiny glowing gold decoy butterflies with a `?` thought bubble. |
| **Ward Golem** *(Constraints)* | `28×26px`. Chubby stacked river-pebble turtle/golem (`#64748B` body, `#94A3B8` shoulder stones), glowing orchid-berry `⬡` rune on chest (`#F472B6`), two wide friendly dot eyes. | Projects a crisp curved berry-pink hexagonal energy barrier (`arc`, `lineWidth = 4`) intercepting incoming hazards and bouncing them back as sparkles. | **Wrong-Way Shield:** Spins 180° to heroically shield an empty patch of grass, displaying a swirling dizzy halo and `"Oops!"` micro-tag. |
| **Critic Wisp** *(Verification)* | `20×24px`. Floating faceted mint-emerald diamond (`#34D399` outer, `#A7F3D0` inner facet), tiny gold scholar-ring halo, trailing sparkle-quill tail. | Fires crisp dashed mint verification rays that "pop" fake decoys into confetti and stamp a glowing `✓` badge on real targets. | **Over-Explainer:** Puffs up 1.35× size surrounded by tiny orbiting parchment pages (`...`), leaking blue mana bubbles until re-scoped. |

---

### 2.3 Whimsical Enemies & Boss

#### Goofy Ambiguity Imps (Zone 2 & Miscast Spawns)
- **Hitbox / Visual Size:** `r = 16px`, `34×34px` bouncy squash-and-stretch blob.
- **Silhouette & Layers:**
  1. **Fuzzy Ink-Puff Body:** Soft plum-indigo circle (`#6366F1` / `#7C3AED`) with 3 small rounded tuft bumps on top (Studio Ghibli soot-sprite energy).
  2. **Paper-Airplane Ears:** Two small folded white/lavender triangles (`#E0E7FF`) flapping on the sides.
  3. **Mismatched Googly Eyes:** Left eye `r = 5.5px`, right eye `r = 3.5px` (`#FFFFFF` sclera, `#13172E` pupils drifting slightly independently).
  4. **Antenna:** Springy curly line topped with a bobbing `?` (`#FBBF24`).
- **Tamed / Banished Animation:** Inflates briefly (`scale 1.25`) over `120ms`, then **poofs** into a ring of 8 pastel star-confetti particles and a rising `"Clarified!"` caption.

#### The Hallucination Hydra (Zone 3 Boss)
- **Hitbox / Visual Size:** `r = 54px` central body, total span `~160×130px`. Whimsical, plush origami-and-cloud dragon — playful, never scary.
- **Silhouette & Layers:**
  1. **Nebula Cushion & Plump Body:** Swirling pastel-violet cloud base (`rgba(167, 139, 250, 0.35)`), rounded teal-plum pear body (`#4C1D95` with `#8B5CF6` belly scales).
  2. **3 Sinusoidal Bezier Necks** (`lineWidth = 14`, `#6D28D9` with `#13172E` outer stroke) waving smoothly with offset `sin(t * 2.5 + headIdx * 2)`.
  3. **3 Distinct Goofy Heads:**
     - **Head A (Tall-Tale):** Rounded snout, rosy cheeks, crooked yellow paper crown (`#FBBF24`). Puffs sparkling rainbow "fake fact" bubbles.
     - **Head B (Mirage):** Wears big round swirly glasses (`#38BDF8` spiral lenses). Spawns glowing decoy butterflies.
     - **Head C (Ramble):** Oversized puffed cheeks, bow-tie collar (`#F472B6`). Launches slow comic speech-bubble rings.
- **True Core vs. Mirage Signifier:** Mirage heads display a subtle shimmering dashed outline (`setLineDash([5, 5])`). When Scout Sprite + Critic Wisp lock onto the real head, it receives a bright gold-mint target halo (`✓ REAL CORE`).
- **Victory / Tamed State:** Shrinks smoothly over `600ms` into a tiny blushing baby-hydra curled up sleeping on a star pillow with floating `Zzz` bubbles (`"Hydra Tamed & Fact-Checked!"`).

---

## 3. Typography, HUD Layout & Classroom Accessibility

### 3.1 Typography Scale (Projector-Ready)
Uses the fonts already loaded in `index.html`: **`Cinzel`** (magical headings), **`Inter`** (clean classroom-legible UI), and **`JetBrains Mono`** (prompt tokens & stats).
Minimum sizes are sized for **1080p/720p classroom projectors viewed from 6–8 meters**:

| Role | Font Family | Size / Weight | Line Height | Usage |
| :--- | :--- | :--- | :---: | :--- |
| **Zone Banner / Boss Title** | `Cinzel` | `28px` / `700` | `1.2` | Zone intros, Boss name, Victory banner |
| **Live Spell Cast Prompt** | `Inter` | `20px` / `600` | `1.35` | Duolingo-style voice transcript & text input |
| **Coach Tips & Captions** | `Inter` | `17px` / `500` | `1.4` | Archmage guidance, 1-line familiar feedback |
| **HUD Labels & Rune Pills** | `Inter` | `14px` / `700` | `1.2` | Rune chips (`GOAL`, `CONTEXT`), controls |
| **Canvas Floating Callouts** | `Inter` | `18px` / `700` | `1.0` | `"Critical Clarity!"`, `"Poof!"`, `"+25 XP"` (with `3px` `#13172E` stroke) |
| **Stats / Scores / Keys** | `JetBrains Mono` | `14px` / `600` | `1.2` | Confidence `%`, Mana numbers, `[SPACE]` keycaps |

### 3.2 Low-Clutter HUD Layout (≥ 78% Open Playfield)
All HUD elements anchor cleanly to the perimeter inside frosted dark pills (`--hud-surface`, `backdrop-filter: blur(8px)`, `12px` radius). No sidebars covering gameplay.

```text
+------------------------------------------------------------------------------+
| [♥ ♥ ♥ ♥ ♥] [Mana ████░ 80] [Lv.2 60%]   [ ZONE 2: MOONLIT COURTYARD ]  [⚙🔊Cc]|
|                                          (Boss Bar appears here in Zone 3)   |
|                                                                              |
|                                                                              |
|                         OPEN 2D CANVAS PLAYFIELD                             |
|                     (Unobstructed center >= 78% area)                        |
|                                                                              |
|                                                                              |
| [Scout ●] [Ward ⬡] [Critic ▲]                                                |
|                                                                              |
|              +------------------------------------------------+              |
|              | [◆ GOAL] [● CONTEXT] [⬡ RULES] [▲ CHECK]       |              |
|              | 🎙 "Shield me from imps and check the mirage!" |              |
|              | Hold [SPACE] to Speak  •  Press [ENTER] to Type|              |
|              +------------------------------------------------+              |
+------------------------------------------------------------------------------+
```

- **Duolingo-Style Real-Time Rune Lighting:** As the player speaks or types in the bottom cast bar, each of the 4 Rune pills transitions from muted (`opacity: 0.45`, dashed border) to **Lit** (full rune hex fill, `scale(1.06)` spring pop, solid icon) at 0ms latency.
- **Arcane Focus (Hold Space):** Soft indigo radial vignette (`rgba(19, 23, 46, 0.35)` at edges only — never darkens the center), gentle floating star-dust slowdown, and an animated mic-level ring around the `🎙` button.

### 3.3 Gentle, Non-Violent Combat Feedback
- **Language:** Never use *kill, blood, die, destroy, damage*. Use **Clarify, Tame, Banish, Poof, Resolve, Clarity**.
- **Outcome VFX Mapping:**
  - **Critical Hit (`≥ 0.85`):** Golden-rainbow starburst beam + expanding concentric ripple ring + confetti stars + `"✨ Critical Clarity!"` floating callout.
  - **Solid Cast (`0.55–0.84`):** Crisp cerulean arcane bolt + soft sparkle splash + `"✦ Solid Spell!"`.
  - **Miscast (`< 0.55`):** Whimsical lilac puff cloud + comical springy bounce + spawns a goofy Ambiguity Imp + friendly 1-line coach tip in the caption bar (e.g., *"Add a clear Goal or Rule so your spell knows what to aim for!"*).
- **Player Hit Feedback:** Never flash full-screen red. Instead, the Apprentice Wizard does a brief cartoon hop with a gentle coral-rose ring (`#FB7185`) and loses 1 Resolve Heart (which refills automatically at the Summoning Shrine or between waves).

### 3.4 Sound-Off & Accessibility Checklist (Classroom Essential)
Many school classrooms run muted or with shared speakers. Every feedback channel works **100% silently**:
1. **Always-On Visual Captions (`Cc` toggle, default ON):** A single compact toast strip above the Spell Cast Bar displays Archmage dialogue, Familiar quirk explanations, and spell evaluation tips (`17px` Inter on `--hud-surface`).
2. **Visual Sound Ripples:** Every cast, shield block, and imp poof emits an expanding `2px` Canvas ring so impacts feel snappy even with audio muted.
3. **Mic-Free Parity:** If no microphone is detected or classroom noise is high, `[ENTER]` immediately focuses the bottom cast bar for full-speed keyboard casting — identical gameplay, zero penalty.
4. **Reduced Motion Support:** Respect `prefers-reduced-motion: reduce` and expose a quick toggle in the top-right settings popover: disables subtle camera nudge, replaces pulsing glows with steady high-contrast borders, and reduces ambient particle count by 70%.
5. **WCAG AA Compliance:** All HUD text exceeds `4.5:1` contrast (`5.8:1` to `14.8:1`); all interactive buttons and Rune pills have `≥ 44×44px` click/touch targets and visible `2px solid #FBBF24` keyboard focus rings.
