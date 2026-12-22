import type { Camera, Scene } from 'three';
import { getLayer3DEngine, type Layer3DEngine } from '@layer3d/core';

const BaseElementCtor: typeof HTMLElement =
  typeof HTMLElement !== 'undefined' ? HTMLElement : (class {} as typeof HTMLElement);

/**
 * Shared base class for all Layer3D (<l3-*>) Web Components.
 * Safely no-ops during SSR and falls back cleanly when WebGL is unavailable.
 */
export abstract class Layer3DBaseElement extends BaseElementCtor {
  protected engine: Layer3DEngine | null = null;
  private unregisterView: (() => void) | null = null;

  protected abstract createScene(): { scene: Scene; camera: Camera };
  protected onUpdate(_delta: number): boolean | void {
    return false;
  }
  protected onResize(_width: number, _height: number): void {}
  protected onDispose(): void {}

  connectedCallback(): void {
    this.style.display = this.style.display || 'block';
    this.style.position = this.style.position || 'relative';

    this.engine = getLayer3DEngine();
    if (!this.engine) return;

    const { scene, camera } = this.createScene();
    this.unregisterView = this.engine.register({
      element: this,
      scene,
      camera,
      onUpdate: (delta) => this.onUpdate(delta),
      onResize: (width, height) => this.onResize(width, height),
      onDispose: () => this.onDispose(),
    });
  }

  disconnectedCallback(): void {
    if (this.unregisterView) {
      this.unregisterView();
      this.unregisterView = null;
    }
    this.engine = null;
  }

  protected invalidate(): void {
    this.engine?.invalidate();
  }
}
