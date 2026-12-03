# Product Configurator (React + TypeScript + Three.js)

```
npm install && npm run dev      # http://localhost:5173
npm run build                   # static output in dist/ (deploy to Vercel/Netlify)
```

## Architecture
- **`types.ts`** – product-agnostic model. `Configuration` is the single serializable source of truth (options + per-section color/layers).
- **`products/*.ts`** – a `ProductDef` (sections, option groups). New product = new file; UI is data-driven. Prices are *not* here.
- **`state.ts`** – pure reducer over `Configuration`.
- **2D/3D sync** – `render/panel.ts` draws a section to a canvas. The 2D editor displays that canvas and the 3D preview uses an offscreen canvas of the same function as a `CanvasTexture`. Both read the same state, so they can't diverge. Dragging in 2D updates x/y (normalized 0..1) -> reducer -> both redraw.
- **Pricing** – `services/pricing.ts` defines `PricingService`. `HttpPricingService` POSTs the configuration to `VITE_PRICING_API_URL`; `MockPricingService` uses `mock/pricingServer.ts` (stand-in for backend/CRM: variant prices, per-text/per-image fees, print fees). UI only renders the returned `Quote`. **The server must recompute the price at checkout; never trust the client total.**
- **Shopify** – `services/shopify.ts` builds a `CartPayload` (variant id, quantity, line-item `properties` incl. `_configuration` JSON, `_quoted_total`, `_production_pdf` URL). In an iframe it `postMessage`s the host theme, which calls `/cart/add.js`. For custom pricing in production use a Cart Transform / Shopify Function or draft-order API driven by the same backend quote (Shopify variant price alone can't be dynamic). Uploaded images should be uploaded to storage and referenced by URL rather than embedded as data URLs.
- **PDF** – `services/pdf.ts` (jsPDF): selections, per-element details, price lines, 3D screenshot, print-ready panel images, config JSON. Returns a `Blob` so it can be uploaded and its URL attached to the order.
- **Embedding** – the app is a plain SPA, so `<iframe src="https://your-demo" style="width:100%;height:800px;border:0">` works. Host listens: `window.addEventListener('message',e=>{if(e.data.type==='CONFIGURATOR_ADD_TO_CART'){/* fetch('/cart/add.js') */}})`.
- **Performance** – on-demand 3D rendering (only on orbit/state change), pixel ratio capped, textures reused, price requests debounced.

## Known gaps / next steps
Procedural canopy geometry (swap for the supplied GLB via `GLTFLoader` and map the `roof`/`valance` textures to named meshes), undo/redo, snapping/guides, validation of image DPI, code-splitting jsPDF/three, tests.
