# Ragini Sarkar — portfolio

An explorable, scroll-driven 3D portfolio. Vite + Three.js + GSAP + Lenis. No external 3D assets: every object is procedural.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

## Make it yours (all in `src/content.js`)

Name, role, skills, projects, timeline, about text, links and the caption copy all live in one file. The 3D world, captions, project panel and the plain-text view are generated from it.

| In content.js | Becomes |
| --- | --- |
| `opening` | the details left and right of the name on the first screen |
| `skills[]` | a monolith per skill (hover for the note) |
| `projects[]` | a portal per project (click for the detail panel) |
| `timeline[]` | a light on the water per entry |
| `captions` | the large typography over each scene |

## How it is put together

- `src/world.js` — the Three.js world: particle name, monoliths, portals, sea, gateway, palettes, hover/raycasting.
- `src/scenes.js` — camera path (`PATH`), gate positions (`GATES`) and the scroll window of each caption (`SCENES`). If you add many skills or projects, adjust their z-spacing in `world.js` and the path here.
- `src/ui.js` — gold hover frame, cursor, rail navigation, captions, project panel, plain view, theme toggle.
- `src/style.css` — typography and the golden frame.

## Design notes

- **Opening:** no hero or loader. The name is engraved in the dark and fills with gold under your cursor, flanked by a database and a browser wireframe (the full stack) and details on each side.
- **Golden border:** a 1px frame that is barely visible at rest and lights up in a radius around the pointer. It is a fixed overlay, so it works on every scene.
- **Dark / light:** toggle top right. It follows the system setting first, then remembers the choice. Each scene has its own background and fog colour in both themes (`PAL` in `world.js`).
- **Recruiter-friendly:** "Plain view" (top right) shows everything as normal accessible HTML. It is also shown automatically if WebGL is unavailable, and there is a skip link for keyboard users.
- **Reduced motion:** with `prefers-reduced-motion` smoothing is removed and the name is shown without needing the cursor.
- **Performance:** pixel ratio is capped, MSAA and extra dust are skipped on phones and low-core devices. If it is heavy for you, lower `dustN` or set `bloom` to 0 in `world.js`.

## Fonts

Fraunces and JetBrains Mono load from Google Fonts in `index.html`. For production, self-host them so the particle name never falls back to a system font.

## Before you publish

- Replace the GitHub and LinkedIn URLs in `src/content.js` (`links`); they currently point to the sites' home pages.
- `public/Ragini_Sarkar_Resume.pdf` is linked as "Résumé" and contains your phone numbers. Remove it or swap it for a version you are happy to make public.
- Project links: Bansal NX uses a `share.google` short link; replace it with the site's direct URL if you have it.
