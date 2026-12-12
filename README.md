# FLORA HUB INTERIORS — Showroom, Catalogue & Admin

A responsive interior showroom website for **FLORA HUB INTERIORS**, built with React, TypeScript, video/photo media, Lenis, Tailwind CSS, Framer Motion, Firebase and Zustand.

> **Phase 1 Scope (Current Build):** Storefront entrance, **Zone 01: Reception & Concierge**, and **Zone 02: The Living Gallery**, built at 1:1 metric scale (`1 unit = 1 meter`) with real CC0 GLB models, 2K PBR textures, and 2K indoor HDRI lighting. Catalog prices are demo values and must be replaced with verified business prices before accepting paid orders.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Download CC0 models, 2K PBR textures & HDRI from Poly Haven and Draco-pack GLBs
npm run download-assets

# 3. Run development server
npm run dev

# 4. Production typecheck & bundle build
npm run build
```

## Higgsfield AI Studio Integration

- Open **AI Studio** from the top navbar to capture any live 3D Reception or Living Room angle and generate photorealistic editorial stills (`higgsfield-ai/soul/v2/standard`) or cinematic dolly video reels (`higgsfield-ai/dop/standard`) via Higgsfield AI.
- Credentials stay **strictly server-side** in `server/higgsfieldProxy.mjs` (mounted in `vite.config.ts`). Copy `.env.example` to `.env.local` and set `HF_API_KEY_ID` + `HF_API_KEY_SECRET` (from https://open.higgsfield.ai), then restart `npm run dev`.

## Razorpay Standard Checkout

- Local development uses the Vite middleware; Vercel deployments use `/api/payments/status`, `/api/payments/create-order`, and `/api/payments/verify` serverless functions.
- Keep `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in the ignored local `.env` file. Only `VITE_RAZORPAY_KEY_ID` is public; never prefix the secret with `VITE_`.
- For Vercel, configure `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `FIREBASE_SERVICE_ACCOUNT_JSON` as server environment variables. The Firebase service-account JSON must belong to this Firebase project and have Firestore access. Keep it server-only; never prefix it with `VITE_` or commit it. Set `VITE_RAZORPAY_KEY_ID` for the Admin diagnostics, then redeploy.
- Order endpoints require a signed-in Firebase user. The server calculates totals from the Firestore product catalog, binds Razorpay orders to the user, confirms captured amount/currency with Razorpay, and writes both COD and paid orders with Admin SDK privileges. Deploy the updated `firestore.rules` so clients cannot create or forge orders directly.
- The server-side Firebase Admin SDK requires Node.js 22 or newer.
- Test locally with test-mode keys using `npm run dev`; sign in, add a priced item, choose online payment, and complete the Razorpay test flow. Run `node --test server/razorpayService.test.mjs api/payments/handlers.test.mjs` for payment endpoint validation tests.

## Architecture & Realism Pipeline

- **Single Configuration File:** All brand copy, theme tokens, camera waypoints, zone definitions, and catalog items live in `src/config/showroomConfig.ts`.
- **CC0 Asset Pipeline (`scripts/download-assets.mjs`):** Fetches Poly Haven CC0 models, 2K PBR texture maps (`Diffuse`, `nor_gl`, `arm`), and 2K `.hdr` environments, copies local Draco/Basis decoders to `public/`, and Draco-compresses every `.glb`. Provenance and licences are recorded in `src/config/assetsManifest.json` and `ASSETS_ATTRIBUTION.md`.
- **Lighting & Color Management:**
  - `THREE.SRGBColorSpace` output with `NoToneMapping` on the renderer and `ToneMappingMode.AGX` applied once at the end of `EffectComposer`.
  - Layered lighting: 2K indoor HDRI (`photo_studio_loft_hall_2k.hdr`), architectural `RectAreaLight` ceiling cove & window sky fills, warm ~3000K directional/spot accent lights, `ContactShadows`, `N8AO`, and `SMAA`.
- **Blender Cycles Lightmaps (`scripts/bake_cycles_lightmaps.py`):** See `docs/BLENDER_LIGHTMAP_BAKING.md` for baking 2K Cycles GI lightmaps into `public/assets/lightmaps/`, which `usePBRTextureSet` automatically attaches when present.
- **Accessibility & Performance:** Local Draco decoding, quality tier switcher (`3D High`, `3D Lite`, `2D View`), `prefers-reduced-motion` support, and responsive 2D catalog fallback (`Fallback2DView.tsx`).
