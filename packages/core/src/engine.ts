import { WebGLRenderer } from 'three';
import type { Layer3DEngineOptions, Layer3DStats, Layer3DViewOptions } from './types.js';

interface InternalView extends Layer3DViewOptions {
  visible: boolean;
  width: number;
  height: number;
}

export function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof document !== 'undefined';
}

export function supportsWebGL(): boolean {
  if (!isBrowser()) return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

/**
 * Single shared WebGLRenderer that renders all visible Layer3D views
 * using scissor/viewport clipping, IntersectionObserver culling,
 * ResizeObserver tracking, and an on-demand animation loop.
 */
export class Layer3DEngine {
  readonly canvas: HTMLCanvasElement;
  readonly renderer: WebGLRenderer;
  readonly reducedMotion: boolean;

  private readonly maxDpr: number;
  private readonly views = new Map<HTMLElement, InternalView>();
  private readonly intersectionObserver: IntersectionObserver;
  private readonly resizeObserver: ResizeObserver;

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private dirty = false;
  private renderCount = 0;
  private disposed = false;

  private readonly handleWindowResize = (): void => {
    this.syncRendererSize();
    this.invalidate();
  };

  private readonly handleScroll = (): void => {
    this.invalidate();
  };

  private readonly tick = (timestamp: number): void => {
    this.rafId = null;
    if (this.disposed) return;

    const delta = this.lastTimestamp > 0 ? Math.min((timestamp - this.lastTimestamp) / 1000, 0.1) : 0.016;
    this.lastTimestamp = timestamp;

    const needsNextFrame = this.renderFrame(delta);
    this.dirty = false;

    if (needsNextFrame) {
      this.scheduleFrame();
    }
  };

  constructor(options: Layer3DEngineOptions = {}) {
    if (!isBrowser()) {
      throw new Error('Layer3DEngine can only be instantiated in a browser environment.');
    }

    const isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    this.maxDpr = options.maxDpr ?? (isCoarsePointer ? 1.5 : 2);
    this.reducedMotion =
      options.reducedMotion ??
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ??
      false;

    this.canvas = document.createElement('canvas');
    this.canvas.setAttribute('data-layer3d-canvas', 'true');
    this.canvas.setAttribute('aria-hidden', 'true');
    Object.assign(this.canvas.style, {
      position: 'fixed',
      inset: '0',
      width: '100vw',
      height: '100vh',
      pointerEvents: 'none',
      zIndex: String(options.zIndex ?? 0),
    });

    this.renderer = new WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: options.antialias ?? true,
      powerPreference: 'high-performance',
    });
    this.renderer.setScissorTest(true);
    this.renderer.setClearColor(0x000000, 0);

    document.body.prepend(this.canvas);
    this.syncRendererSize();

    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        let changed = false;
        for (const entry of entries) {
          const view = this.views.get(entry.target as HTMLElement);
          if (view && view.visible !== entry.isIntersecting) {
            view.visible = entry.isIntersecting;
            changed = true;
          }
        }
        if (changed) {
          this.invalidate();
        }
      },
      { rootMargin: '64px 0px' }
    );

    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        const view = this.views.get(el);
        if (!view) continue;
        const rect = entry.contentRect;
        const width = Math.max(1, Math.round(rect.width));
        const height = Math.max(1, Math.round(rect.height));
        if (width !== view.width || height !== view.height) {
          view.width = width;
          view.height = height;
          view.onResize?.(width, height);
        }
      }
      this.invalidate();
    });

    window.addEventListener('resize', this.handleWindowResize, { passive: true });
    window.addEventListener('scroll', this.handleScroll, { passive: true, capture: true });
  }

  register(options: Layer3DViewOptions): () => void {
    if (this.disposed) return () => {};

    // Clean up any existing view registered for the same element.
    this.unregister(options.element);

    const rect = options.element.getBoundingClientRect();
    const view: InternalView = {
      ...options,
      visible: true,
      width: Math.max(1, Math.round(rect.width)),
      height: Math.max(1, Math.round(rect.height)),
    };

    this.views.set(options.element, view);
    this.intersectionObserver.observe(options.element);
    this.resizeObserver.observe(options.element);
    view.onResize?.(view.width, view.height);
    this.invalidate();

    return () => this.unregister(options.element);
  }

  unregister(element: HTMLElement): void {
    const view = this.views.get(element);
    if (!view) return;

    this.intersectionObserver.unobserve(element);
    this.resizeObserver.unobserve(element);
    this.views.delete(element);
    view.onDispose?.();
    this.invalidate();
  }

  /** Request an on-demand render on the next animation frame. */
  invalidate(): void {
    if (this.disposed) return;
    this.dirty = true;
    this.scheduleFrame();
  }

  getStats(): Layer3DStats {
    let visibleViews = 0;
    for (const view of this.views.values()) {
      if (view.visible) visibleViews += 1;
    }
    return {
      totalViews: this.views.size,
      visibleViews,
      renderCount: this.renderCount,
      dpr: this.renderer.getPixelRatio(),
      activeCanvasCount: this.disposed ? 0 : 1,
    };
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    window.removeEventListener('resize', this.handleWindowResize);
    window.removeEventListener('scroll', this.handleScroll, true);

    this.intersectionObserver.disconnect();
    this.resizeObserver.disconnect();

    for (const view of this.views.values()) {
      view.onDispose?.();
    }
    this.views.clear();

    this.renderer.dispose();
    this.canvas.remove();
  }

  private syncRendererSize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, this.maxDpr);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
  }

  private scheduleFrame(): void {
    if (this.rafId !== null || this.disposed) return;
    this.rafId = requestAnimationFrame(this.tick);
  }

  private renderFrame(delta: number): boolean {
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    this.renderer.setScissorTest(false);
    this.renderer.clear(true, true, true);
    this.renderer.setScissorTest(true);

    let keepAnimating = false;
    let drewAnyView = false;

    for (const view of this.views.values()) {
      if (!view.visible) continue;

      const rect = view.element.getBoundingClientRect();
      if (
        rect.width <= 0 ||
        rect.height <= 0 ||
        rect.bottom < 0 ||
        rect.top > viewportHeight ||
        rect.right < 0 ||
        rect.left > viewportWidth
      ) {
        continue;
      }

      if (view.onUpdate) {
        const wantsAnotherFrame = Boolean(view.onUpdate(delta));
        if (wantsAnotherFrame) {
          keepAnimating = true;
        }
      }

      const bottom = viewportHeight - rect.bottom;
      this.renderer.setViewport(rect.left, bottom, rect.width, rect.height);
      this.renderer.setScissor(rect.left, bottom, rect.width, rect.height);
      this.renderer.render(view.scene, view.camera);
      drewAnyView = true;
    }

    if (drewAnyView || this.dirty) {
      this.renderCount += 1;
    }

    return keepAnimating;
  }
}

let sharedEngine: Layer3DEngine | null = null;

/** Returns the singleton shared Layer3DEngine in browsers with WebGL support, or null otherwise. */
export function getLayer3DEngine(options?: Layer3DEngineOptions): Layer3DEngine | null {
  if (!isBrowser() || !supportsWebGL()) return null;
  if (!sharedEngine) {
    sharedEngine = new Layer3DEngine(options);
  }
  return sharedEngine;
}

/** Disposes the singleton shared engine instance (useful for tests or teardown). */
export function disposeLayer3DEngine(): void {
  if (sharedEngine) {
    sharedEngine.dispose();
    sharedEngine = null;
  }
}
