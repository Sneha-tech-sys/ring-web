# Diamond ring site

React + Vite, React Three Fiber, drei, GSAP ScrollTrigger, Lenis, Tailwind CSS. Frontend only.

## Run

```
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/, with the CSP meta tag
npm run preview    # serve the production build
npm run assets     # re-copy the Draco decoder into public/draco
npm run photos     # re-render the shop photos from the 3D rings (dev server running)
```

## Make it yours

| What | Where |
| --- | --- |
| Brand name, currency, contact email | `src/config/brand.js` |
| Rings (name, price, metal, shape, photos, model) | `src/data/rings.js` |
| Ring models (`.glb`, Draco supported) | `public/models/` then set `model: '/models/your-ring.glb'` |
| Ring photos | `public/photos/` then list them in `photos` |
| Where the ring sits in each section, its tilt and zoom | `src/lib/stages.js` |
| Colours and fonts (both themes) | top of `src/index.css` |

Ring models: name the diamond meshes (or their materials) with "diamond", "gem" or
"stone" so they get the refractive material. Everything else is treated as metal and
tinted to the selected metal; add `keepMaterials: true` to a ring to keep its own
materials. Models should stand upright with the stone at the top (+Y). A missing or
broken model falls back to the built-in placeholder ring.

## Themes, sound and motion

- Two themes, switched from the nav and remembered: Midnight (black deepening to
  midnight blue-black, with gold foil details) and Light. All colours are tokens at the
  top of `src/index.css`; the canvas gradient is `MIDNIGHT_STOPS` in
  `src/three/Experience.jsx`.
- Ring sounds are synthesised in `src/lib/sound.js` (no audio files). They start after
  the visitor's first click or tap, and the speaker button in the nav mutes them.
- In the hero the ring turns to follow the cursor; in Collections it can be dragged.
- Rendering quality steps down by itself when the frame rate drops, and the canvas
  pauses while the Shop grid fills the screen (`src/three/Experience.jsx`,
  `src/lib/scroll.js`).
- With "reduce motion" switched on in the operating system, smooth scrolling, spins,
  reveals and the marquee are turned off.

## Enquiry form

With no endpoint configured the form validates and shows a success state but sends
nothing. To connect it, copy `.env.example` to `.env`, set `VITE_ENQUIRY_ENDPOINT`
to a public HTTPS URL that accepts a JSON `POST`, and rebuild (the build adds that
origin to the CSP). Validate again on the server: browser checks can be bypassed.

## Security notes

- No secrets in the frontend. Anything prefixed `VITE_` is public.
- The CSP is injected as a meta tag at build time; `public/_headers` carries the same
  policy plus headers that only work as real HTTP headers. Use it on Netlify or
  Cloudflare Pages, or copy the values into your host's config.
- All dependencies are pinned to exact versions (`.npmrc` has `save-exact=true`).
- Shop photos are rendered from the 3D rings with `npm run photos` (dev server running).
- three.js is pinned to 0.187.0, the newest release the bloom library supports.

## Credits

`public/hdri/studio_1k.hdr` is "Studio Small 08" from Poly Haven (CC0).
