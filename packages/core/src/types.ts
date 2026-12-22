import type { Camera, Scene } from 'three';

export interface Layer3DEngineOptions {
  /** Maximum device pixel ratio to keep GPU usage bounded on high-DPI displays. */
  maxDpr?: number;
  /** CSS z-index for the shared overlay canvas. Defaults to 0. */
  zIndex?: number;
  /** Enable antialiasing on the shared WebGL context. Defaults to true. */
  antialias?: boolean;
  /** Force reduced motion mode. Defaults to matching prefers-reduced-motion. */
  reducedMotion?: boolean;
}

export interface Layer3DViewOptions {
  /** Host DOM element whose bounding box defines the WebGL viewport & scissor rect. */
  element: HTMLElement;
  /** Three.js Scene rendered inside this element's viewport. */
  scene: Scene;
  /** Three.js Camera used to render the scene. */
  camera: Camera;
  /**
   * Called before rendering this view when dirty or animating.
   * Return `true` to request another animation frame (e.g. while a spring settles).
   */
  onUpdate?: (delta: number) => boolean | void;
  /** Called whenever the host element resizes. */
  onResize?: (width: number, height: number) => void;
  /** Called when the view is unregistered and removed from the engine. */
  onDispose?: () => void;
}

export interface Layer3DStats {
  totalViews: number;
  visibleViews: number;
  renderCount: number;
  dpr: number;
  activeCanvasCount: number;
}
