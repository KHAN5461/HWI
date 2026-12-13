# HackWithIndia × AIKTC — Full Scroll-Driven Choreography & Morphing Navigation Upgrade

Transform **HackWithIndia × AIKTC** into a cohesive, scroll-driven digital experience across Home and all six sub-pages by uniting the site under one morphing navigation bar and weaving three signature scroll mechanics—a horizontal sideways manifesto, a pinned 3D peeling event deck, and a sticky-title parallax team gallery with inertia flicks—powered by custom AIKTC campus photography and editorial typography.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> All core product and aesthetic choices below reflect your confirmed Phase 1 selections. Please review and click **Proceed** to begin implementation, or request any adjustments before code changes start.

- **Confirmed Scope:** Full-site scroll-driven upgrade spanning **Home** and all six sub-pages (**Events**, **Guilds**, **Resources**, **Team**, **Verify**, and **Partners**).
- **Confirmed Navigation Morph:** One **unified navigation bar** that morphs smoothly between the floating frosted pill on Home and the numbered full-width **Folder Tabs** (`01 Events` .. `06 Partners`) as visitors scroll or move into sub-pages.
- **Confirmed Signature Scroll Mechanics:**
  1. **Horizontal Sideways Manifesto Scroll** with staggered character drop-ins and pop-in guild/chapter badges (inspired by Tidewell).
  2. **Pinned 3D Peeling Event Card Stack** with a rotating circular stamp badge, mouse tilt, and cursor-following `"Inspect Sprint →"` pill (inspired by Kolibrie).
  3. **Sticky-Title Parallax Team Gallery** with staggered rising rails, light-to-dark scroll theme shift, and velocity-inertia swipe flicks (inspired by Kolibrie).
- **Confirmed Media Direction:** Custom **HWI × AIKTC** themed cards paired with freshly generated AIKTC campus documentary photography (up to 6 bespoke editorial images in one batch) instead of unrelated third-party coastal/studio clips.
- **Recommended Default (Smooth Scroll & Motion Engine):** Implement all scroll choreography, 3D stack transforms, horizontal tracking, and spring-damped inertia flicks using lightweight, compositor-only (`transform` / `opacity`) requestAnimationFrame math paired with pure, unit-tested TypeScript calculators—avoiding heavy external CDN scripts so load speed stays instant and `prefers-reduced-motion` works cleanly everywhere.

---

## 1. Overview & Core Concept

- **What It Does:** Elevates the HWI × AIKTC student chapter site from discrete static sections into a continuous scroll-choreographed showcase. Every page uses motion to clarify structure: the manifesto unrolls horizontally as you read how students ship, events peel away in 3D depth like a sprint calendar, team members float past a pinned core statement on layered rails, and the navigation bar itself adapts its shape and color to match where you are.
- **Target Audience:** AIKTC engineering students (freshers through seniors) looking to join a guild or buildathon, faculty reviewing chapter output, and industry sponsors evaluating flagship hackathon reach.
- **Key Value:** Makes the club feel like a real campus engineering studio ("We build the builders who ship") while preserving instant access to every functional workflow—guild applications, event registration, kit previews, credential verification, and sponsorship inquiries.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Home Scroll Journey (Continuous Narrative):**
   - **Bowl-Glow Hero & Pinned Manifesto Reveal:** Keeps the signature maroon bowl-glow scroll intro and letter-by-letter statement reveal, with the floating frosted pill navbar activating its adaptive `Join Cohort` / compact `Join` CTA.
   - **Dark Split Vision → Horizontal Sideways Manifesto:** After the dark studio split, visitors enter a pinned obsidian horizontal track where oversized editorial typography (`Building in public · Ideate → Sprint → Ship → Demo · at AIKTC New Panvel`) travels horizontally as you scroll vertically. Letters drop in on a staggered cadence while tilted guild stamps (`Tech Pirates`, `Neural Forge`, `Pixel & Motion`, `Cloud & Cyber`) and chapter badges pop in with spring overshoot.
   - **Pinned 3D Peeling Sprint Drops (Events Preview):** Transitions into a warm parchment stage with narrative copy on the left and a 3D perspective deck of all 5 HWI × AIKTC events on the right. Scrolling peels the front card downward while pulling deeper cards forward in `translateZ`, rotating a crimson circular SVG stamp badge (`SHIP · BUILD · HACK · DEMO ·`) and reacting subtly to cursor tilt. Hovering reveals a floating `"Inspect Sprint →"` pill; clicking opens the registration modal pre-filled for that event (or jumps straight to the full Events calendar).
   - **Guilds Overview + Animated Gradient CTA, FAQ & Footer:** Concludes with clean guild access cards and the chapter CTA/FAQ/footer.

2. **Unified Morphing Navigation Across Pages:**
   - **On Home (Top):** Floating rounded frosted pill (`HWI × AIKTC` + 5 primary links + `Partners` + adaptive `Join Cohort`/`Join` pill) with subtle animated SVG hand-drawn crimson underline accents on link hover.
   - **On Home (Deep Scroll) & Sub-Pages (Folder Closed):** Smoothly expands into the docked, full-width **Numbered Folder Tabs bar** (`01 Events` through `06 Partners`) with a crisp hairline scroll-progress indicator along the bottom edge and sheet-matched light or obsidian surface styling.
   - **On Sub-Pages (Top Open Cover):** Renders as a transparent full-bleed editorial header over the animated pastel folder cover, then morphs into the numbered Folder Tabs bar the moment the rising folder sheet nears the top edge—while hiding the S-notch `"Scroll down ↓"` cue cleanly.
   - **On Mobile (`≤ 960px` / `≤ 640px`):** Keeps total sticky height strictly under 15% of viewport height (`54px–60px`), automatically strips `"Cohort"` to a compact `"Join"` button, provides horizontally swipeable tabs when docked, and retains the full-screen drawer menu.

3. **Sub-Page Scroll Journeys (All Six Distinct Pages):**
   - **Events (`#events`):** Opens with the folder-closing parallax cover + `"Scroll down ↓"` notch, leads directly into the **Pinned 3D Peeling Event Stack** showcasing all 5 sprints with custom AIKTC photography, followed by the interactive category-filtered **Full Sprint Ledger**.
   - **Team (`#team`):** Opens with the rose folder cover, then drops straight into the **Sticky-Title Parallax Core Showcase** (`"Meet the Core"`). As you scroll through the tall stage, the canvas smoothly transitions to obsidian `#0b0708` while 6 founding lead typographic-editorial portrait cards and custom behind-the-scenes campus photo frames rise along staggered left/right rails at varied parallax speeds. Swiping across any card triggers a spring-damped **velocity-inertia flick**; clicking a lead opens a clean detail modal with their full bio, guild, and skills. Below the stage, the page transitions smoothly back to light gallery white for the filterable division roster.
   - **Guilds (`#guilds`), Resources (`#resources`), Verify (`#verify`), Partners (`#partners`):** Retain their distinct light, palette-matched surfaces (mineral sage `#F2F6F3`, cool mist `#F4F5F7`, rose-alabaster `#F6F3F5`, warm champagne `#F7F4EE`) with zero redundant header bands, enhanced with smooth compositor-only scroll-reveal cadence and unified morphing navigation.

### Visual Identity & Theme

- **Aesthetic Direction:** High-craft editorial studio meets campus engineering collective—crisp paper surfaces, deep obsidian contrast bands, deliberate whitespace, and physical paper/card depth rather than generic SaaS blocks.
- **Color Palette (60-30-10 Discipline):**
  - *Dominant Neutral Canvas (60%):* Warm parchment `#f7f4ee`, crisp white `#ffffff`, mineral sage `#f2f6f3`, rose-alabaster `#f6f3f5`, and deep obsidian `#0b0708` for the pinned horizontal manifesto and dark parallax team transition.
  - *Structural Surfaces (30%):* Elevated white cards, obsidian inner surfaces `#140d0f`, muted wine-ink body text `#523940`, and hairline dividers (`1px` at 10–12% opacity).
  - *Focused Accent (10%):* Chapter crimson `#e11d48` / deep crimson `#be123c` (and soft rose `#fb7185` on dark surfaces) strictly for primary actions, active folder tab underlines, and rotating stamp accents.
- **Typography & Hierarchy (Strict 2+1 Font System):**
  - *Primary Display & UI Sans:* `Inter Tight` (clean geometric discipline across navigation, headlines, and cards).
  - *Editorial Serif Accent:* `Playfair` (light, high-contrast italic/roman contrast words inside key showcase headlines such as *"Latest **drops**"* and *"Meet **the** core"*).
  - *Data & Index Monospace:* System tabular monospace (`tabular-nums`) exclusively for numbered folder tabs (`01`–`06`), guild codes, event dates, and `HWI-AIKTC-2026-XXX` credential IDs.
- **Visual Media Plan (Custom HWI × AIKTC Assets):**
  - Generate 6 documentary-editorial campus photographs in a single batch (`16:9` frames for the 36-hour Flagship Hackathon, Weekend Guild Buildathon, Applied AI Lab, and Web Dev Orientation; `3:4` documentary candid frames for behind-the-scenes coding sprints and live demo pitching).
  - Use intentional, high-contrast typographic portrait cards (initials, guild division, role) for the 6 real named student leads—avoiding fabricated AI faces—paired with resilient CSS fallback surfaces so no frame can ever appear broken.
- **Interactive Feedback, Accessibility & Reduced Motion:**
  - All scroll animations use `transform` and `opacity` only (zero layout thrashing).
  - Under `prefers-reduced-motion: reduce`, pinned tall tracks collapse into standard stacked grids, horizontal manifesto wraps into a readable static statement with badges, and inertia flicks/tilts gracefully disable while preserving every click, filter, modal, and navigation control.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Single Unified Morphing Navigation Controller vs. Separate Home & Sub-Page Headers**
  - *Chosen Approach:* Unify the Home pill header and sub-page folder header into one shared morphing navigation shell driven by a pure mode state (`pill` | `cover` | `tabs`) plus a live scroll progress bar and theme flag (`light` | `dark`).
  - *Why:* Switching between Home and sub-pages now feels like one continuous product rather than two disconnected layouts, and hand-drawn crimson underline strokes work consistently everywhere.
  - *Alternatives Considered:* Keeping separate Home and sub-page headers—rejected because the user explicitly requested a unified morphing navigation bar bridging Home and sub-pages.

- **Decision 2 — Pure Compositor Scroll Math & Physics vs. External CDN GSAP/Lenis Bundles**
  - *Chosen Approach:* Implement deterministic, frame-rate-independent scroll choreography, 3D card-stack math, horizontal track mapping, and spring-damped inertia flick physics in modular TypeScript utilities driven by native scroll + `requestAnimationFrame`.
  - *Why:* Eliminates external CDN failure risks (including paid/restricted GSAP club plugins like SplitText, DrawSVGPlugin, and InertiaPlugin), guarantees zero hydration flicker, keeps bundle weight minimal, and makes every calculation 100% unit-testable via `node:test`.
  - *Alternatives Considered:* Pulling GSAP + Lenis via CDN—rejected because club plugins require licensing/external hosts and hijacking native scroll often hurts accessibility and iframe preview responsiveness.

- **Decision 3 — Real Named Student Leads as Editorial Portrait Cards + Generated Campus Documentary Photos**
  - *Chosen Approach:* Generate 6 bespoke campus/hackathon/BTS photographs for the 3D Event Stack and Team BTS parallax frames, while rendering the 6 named AIKTC core leads as sculptural typographic portrait cards (monogram, guild, role, angled chapter name stamp) inside the parallax flock.
  - *Why:* Respects real student identities (no synthetic fake portraits assigned to real names), stays within the 6-image generation cap, and delivers an authentic editorial studio aesthetic.
  - *Alternatives Considered:* Reusing unrelated coastal/commercial stock videos from the prompt file—rejected per your confirmed preference for custom HWI × AIKTC themed media.

---

## 4. Technical Architecture & Data Strategy

### Architecture & Component Hierarchy

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                             Application Shell                           │
│  Hash/History Router (home | events | guilds | resources | team | ...)  │
│  Shared Modal State (Join Cohort / Pre-Register / Sponsor / Lead Bio)   │
└───────────────┬─────────────────────────────────────────┬───────────────┘
                │                                         │
                ▼                                         ▼
┌───────────────────────────────────────┐ ┌───────────────────────────────┐
│      Unified Morphing Navigation      │ │     Pure Scroll & Physics     │
│  Modes: pill ⇄ cover ⇄ folder-tabs    │ │           Engines             │
│  • Adaptive "Join Cohort" → "Join"    │ │  • Bowl-Glow & Letter Reveal  │
│  • Hand-drawn SVG hover underlines    │ │  • Horizontal Manifesto Math  │
│  • Bottom hairline scroll progress    │ │  • 3D Peeling Stack & Tilt    │
│  • Responsive mobile drawer & tabs    │ │  • Parallax Rails & Inertia   │
└───────────────┬───────────────────────┘ │  • Folder-Closing Parallax    │
                │                         └───────────────┬───────────────┘
                ▼                                         │
┌─────────────────────────────────────────────────────────┴───────────────┐
│                           Active Route Canvas                           │
│                                                                         │
│  [Home]                                 [Sub-Pages]                     │
│  ├─ Bowl-Glow Hero + Pinned Statement   ├─ Folder-Closing Cover + Notch │
│  ├─ Dark Split Chapter Vision           ├─ Events: 3D Peeling Deck +    │
│  ├─ Horizontal Sideways Manifesto       │          Filterable Ledger    │
│  ├─ Pinned 3D Peeling Sprint Stack      ├─ Team:   Sticky-Title Parallax│
│  ├─ Practice Guilds Directory           │          Flock + Division Grid│
│  └─ Animated CTA, FAQ & Footer          ├─ Guilds / Resources / Verify  │
│                                         │  / Partners (Light Sheets)    │
│                                         └─ Animated CTA, FAQ & Footer   │
└─────────────────────────────────────────────────────────────────────────┘
```

### Data Model & State

- **Chapter Data Store:** Continues using the single canonical HWI × AIKTC dataset (brand metadata, manifesto, 4 shipping steps, 4 guilds, 6 founding leads, 5 events, 5 starter resources, 4 partner tiers, 6 official verification records, FAQs), enriched with typed visual media slots (generated campus photography paths + accent frame colors for the 5 event cards and BTS parallax cards).
- **Navigation & Scroll State:**
  - `activePage`: Current route (`home` or one of the 6 sub-page IDs), synced with URL hash and browser history.
  - `navMode`: Computed continuously from route and scroll position (`pill` on Home hero/mid-sections, `cover` at top of a sub-page folder, `tabs` when a sub-page folder closes or when scrolling past the Home hero into deep chapter chapters, with smooth CSS transitions).
  - `navTheme`: Reactive surface theme (`light` | `dark`) driven by viewport intersection with obsidian sections (Dark Split, Horizontal Manifesto, Dark Team Parallax Stage).
- **Interactive Motion State (Ref-Driven, Zero 60Hz React Re-renders):**
  - Horizontal manifesto track offset, character reveal triggers, and pop-in badge flags are updated smoothly via `requestAnimationFrame` DOM transforms.
  - 3D event card stack progress, card peel offsets, rotating SVG stamp angle, mouse tilt angles, and floating cursor pill coordinates run via smooth damped interpolation (`lerp`).
  - Team parallax rail offsets, scroll-triggered dark background blend, and pointer velocity-inertia flick physics (spring decay back to resting position/rotation) run per-frame via refs and pause cleanly on touch devices or reduced motion.

### Interactive Component & State Mapping

- **Unified Morphing Navbar:** Clicking any numbered tab or pill link navigates immediately to that page and resets scroll cleanly; clicking `Join Cohort` / `Join` opens the validated registration modal; mobile menu button opens the adaptive drawer.
- **Horizontal Manifesto Badges:** Clicking any guild badge (`Tech Pirates`, `Neural Forge`, `Pixel & Motion`, `Cloud & Cyber`) navigates directly to `#guilds` or opens that guild's join flow.
- **3D Peeling Event Stack:** Scrolling peels through all 5 events; clicking the active card opens the registration modal pre-selected for that event (or jumps to its starter kit for completed recaps); secondary quick-jump link scrolls to the full filterable Event Ledger.
- **Parallax Team Gallery:** Hovering/swiping cards imparts velocity-based spring flicks; clicking any founding lead card opens a clean lead profile modal displaying their bio, guild, skills, and verified credential ID; division tabs below filter the roster live.
- **Existing Functional Flows Preserved:** Credential verification lookup (`HWI-AIKTC-2026-001`..`006`), Guild Dossier selector, Resource track/level filtering + repo tree preview, Partner sponsorship deck modal, FAQ accordion, and newsletter dispatch validation all remain fully wired end-to-end.
