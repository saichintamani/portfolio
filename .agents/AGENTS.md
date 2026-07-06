# Sai Chintamani Portfolio Design Guidelines

When tasked with adding new projects or modifying this portfolio, adhere STRICTLY to the following aesthetic and technical guidelines. This ensures consistency with the user's specific "brain type" and planning style.

## 1. Aesthetic Preferences (Deep Tech / Sci-Fi)
- **Vibe:** The user strongly prefers a "deep tech," "cyber," and "sci-fi" aesthetic (e.g., Healthcare OS, AI Agent Swarms).
- **Colors:** Use dark backgrounds (black/slate-950) with high-contrast, glowing accents. Primary accent colors are Neon Cyan (`#22d3ee`), Emerald Green (`#10b981`), and Deep Purple/Indigo (`#8b5cf6`).
- **Typography:** Monospace fonts (`geist-mono`) for metrics/tags, and bold tracking for headers.
- **Backgrounds:** Project cards must include a massive, faint, animated SVG watermark text in the background, rotated vertically or diagonally (see existing projects for examples).

## 2. 3D WebGL Implementations (Mandatory)
- **No static 2D logos:** The user EXPECTS massive, precise, and beautiful 3D WebGL scenes for EVERY project card.
- **Framework:** Use Vanilla `Three.js` directly within `common.js`.
- **Interactivity:** Every 3D scene MUST include mouse-tracking parallax (the scene tilts/rotates slightly when the user moves their cursor over the container).
- **Materials:** Use high-end materials like `MeshPhysicalMaterial` with high `metalness` (0.9), `clearcoat` (1.0), and `emissive` glows.
- **Lighting:** Use dynamic lighting, such as a `PointLight` that moves or pulses over time to make the 3D objects "shine out".

## 3. Project Card Structure (`index.html`)
- All new projects must follow the exact DOM structure of existing projects (`<div class="proj-card reveal tilt">`).
- **Required Elements:**
  1. `<div class="proj-num mono">` for sequence number.
  2. `<div id="projectname-stage" class="viz-stage">` for the 3D canvas.
  3. `<span class="status shipped glow">` for the tagline.
  4. Detailed `<ul>` feature list explaining the deep technical architecture (not just surface features).
  5. `<div class="tags">` for technology stack chips.
  6. Direct links (Live Vercel link and GitHub link) styled nicely with hover effects.

## 4. Professionalism and Polish
- Do not make "simple" or "minimum viable" updates. Every change must be engineered to wow the user.
- **Performance:** When adding 3D scenes, be mindful of browser WebGL context limits. Do not use more than necessary, and optimize animation loops.
