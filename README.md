# THE BARBED CAGE by BRANDON

A 30-level browser trap-platformer built with pure HTML5 Canvas, modular JavaScript, procedural Web Audio SFX, and mobile-first responsive CSS.

**Play Live:** https://brandon7-j.github.io/the-barbed-cage/

## Features
- **30 Hand-Tuned Stages (Easy 1-10, Normal 11-20, Difficult 21-30):** Two distinct troll mechanics per level, scaling from fake floors and moving doors to reversed crate pushes, gravity flips, no-backtrack combustion, and wrap-around saw & button gauntlets.
- **Fixed 60 Hz Physics Engine:** Consistent jump arcs and hazard timing across 60 Hz, 90 Hz, 120 Hz, and 144 Hz screens.
- **High-Stakes Progression:** Integrated single/double jump, fail more than 5 times on a stage and drop back one level, plus a 30-level interactive campaign map with fog-of-war blueprints.
- **Built for Phones & PC:** Slanted landscape console layout (thumb-friendly controls + safe-area insets), PC Theater Mode (`T`), Fullscreen (`F`), Pause (`P`), zero-erase reload persistence, and one-tap WhatsApp score sharing.

## Controls
- **Move:** `Arrow Left / Right` or `A / D` (or touch `LEFT` / `RIGHT`)
- **Single / Double Jump:** `Space`, `Arrow Up`, `W`, or `Shift` (tap again mid-air for double jump)
- **Pause:** `P` or `Esc`
- **Theater Mode / Fullscreen:** `T` / `F`

## Architecture
- `index.html` - Semantic shell, modals, and SVG iconography
- `styles.css` - Mobile-first CSS, landscape console layout, PC Theater Mode, and reduced-motion support
- `sfx.js` - Procedural Web Audio sound effects, ambient synth loop, and Android haptics
- `storage.js` - Persistent run state and local leaderboard
- `levels.js` - 30-level definitions, tier palettes, and non-spoiler teasers
- `render.js` - Parallax barbed-cage backdrop, animated character, accessible tile patterns, and map mini-previews
- `engine.js` - Fixed-timestep physics, rect-circle hitboxes, anti-exploit scoring, and all 15 trap systems
- `ui.js` - Collapsible menu drawer, `inert` modal isolation, campaign map browser, and score sharing

---
Crafted by **BRANDON**