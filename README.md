# Layer3D

High-performance, framework-agnostic 3D UI library built on **Three.js** with a **single shared WebGL canvas** and lightweight Web Components (`<l3-card>`, `<l3-button>`).

## Why Layer3D?

- **One WebGL context for the whole page** — uses scissor/viewport rendering so adding 30–100+ 3D UI elements won't hit browser WebGL context limits.
- **On-demand rendering** — renders only when elements hover, animate, scroll, or resize (0% idle GPU churn).
- **Off-screen culling** — `IntersectionObserver` skips elements outside the viewport.
- **Responsive by default** — `ResizeObserver` keeps viewports and cameras synced to CSS layout.
- **Adaptive quality & SSR safety** — DPR capped on high-DPI/mobile screens, respects `prefers-reduced-motion`, and safely no-ops on the server.
- **Framework-agnostic core** — use Web Components anywhere today, with thin React/Vue/Angular wrappers coming next.

## Architecture

```text
layer3d/
├── packages/
│   ├── core/       # @layer3d/core — Shared-canvas Three.js engine
│   └── elements/   # @layer3d/elements — Web Components (<l3-card>, <l3-button>)
└── apps/
    └── demo/       # Vite stress-test playground
```

## Quick Start

```bash
npm install
npm run build
npm run dev
```

## Basic Usage

```html
<l3-card color="#4338ca" depth="1">
  <span>Hello Layer3D</span>
</l3-card>

<l3-button color="#6366f1">
  <span>Click Me</span>
</l3-button>
```

## Roadmap

- [x] Shared-canvas `@layer3d/core` engine (scissor rendering, culling, demand loop)
- [x] Initial Web Components (`<l3-card>`, `<l3-button>`)
- [x] Vite stress-test demo playground
- [ ] More primitives (`<l3-badge>`, `<l3-hero>`, `<l3-tilt>`)
- [ ] Framework wrappers (`@layer3d/react`, `@layer3d/vue`, `@layer3d/angular`)
- [ ] `npx create-layer3d` CLI with template selector
