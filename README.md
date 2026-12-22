# Layer3D

High-performance, framework-agnostic 3D UI library built on **Three.js** with a **single shared WebGL canvas** and lightweight Web Components (`<l3-card>`, `<l3-button>`, `<l3-badge>`).

## Why Layer3D?

- **One WebGL context for the whole page** — uses scissor/viewport rendering so adding 30–100+ 3D UI elements won't hit browser WebGL context limits.
- **On-demand rendering** — renders only when elements hover, animate, scroll, or resize (0% idle GPU churn).
- **Off-screen culling** — `IntersectionObserver` skips elements outside the viewport.
- **Responsive by default** — `ResizeObserver` keeps viewports and cameras synced to CSS layout.
- **Rounded beveled geometry & variants** — cached `ExtrudeGeometry` buffers with `solid`, `glass`, and `metallic` material presets.
- **Adaptive quality & SSR safety** — DPR capped on high-DPI/mobile screens, respects `prefers-reduced-motion`, and safely no-ops on the server.
- **Framework-agnostic core** — use Web Components anywhere, or import thin React wrappers from `@layer3d/react`.

## Architecture

```text
layer3d/
├── packages/
│   ├── core/       # @layer3d/core — Shared-canvas Three.js engine
│   ├── elements/   # @layer3d/elements — Web Components (<l3-card>, <l3-button>, <l3-badge>)
│   └── react/      # @layer3d/react — SSR-safe React wrappers
└── apps/
    └── demo/       # Vite stress-test playground
```

## Quick Start

```bash
npm install
npm run build
npm run dev
```

## Usage

### HTML / Web Components

```html
<l3-badge color="#059669" variant="metallic">v0.1.0</l3-badge>

<l3-card color="#4338ca" variant="glass" depth="1">
  <span>Hello Layer3D</span>
</l3-card>

<l3-button color="#6366f1" variant="solid">
  <span>Click Me</span>
</l3-button>
```

### React (`@layer3d/react`)

```tsx
import { L3Badge, L3Button, L3Card } from '@layer3d/react';

export function Example() {
  return (
    <>
      <L3Badge color="#059669" variant="metallic">v0.1.0</L3Badge>
      <L3Card color="#4338ca" variant="glass" depth={1.2}>
        <span>Hello Layer3D</span>
      </L3Card>
      <L3Button color="#6366f1" onClick={() => console.log('clicked')}>
        Click Me
      </L3Button>
    </>
  );
}
```

## Roadmap

- [x] Shared-canvas `@layer3d/core` engine (scissor rendering, culling, demand loop)
- [x] Web Components (`<l3-card>`, `<l3-button>`, `<l3-badge>`) with rounded beveled geometry
- [x] Material presets (`solid`, `glass`, `metallic`)
- [x] Vite stress-test demo playground with live telemetry
- [x] React wrapper package (`@layer3d/react`)
- [ ] Vue & Angular wrappers (`@layer3d/vue`, `@layer3d/angular`)
- [ ] `npx create-layer3d` CLI with template selector
