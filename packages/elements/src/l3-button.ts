import {
  AmbientLight,
  BoxGeometry,
  Color,
  DirectionalLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
} from 'three';
import { Layer3DBaseElement } from './base-element.js';

const sharedButtonGeometry = new BoxGeometry(1, 1, 0.28);

/**
 * <l3-button> — Tactile pressable 3D button rendered inside
 * the single shared Layer3D WebGL canvas.
 *
 * Attributes:
 * - color: CSS/hex button color (default: "#6366f1")
 */
export class L3Button extends Layer3DBaseElement {
  static observedAttributes = ['color'];

  private scene: Scene | null = null;
  private camera: PerspectiveCamera | null = null;
  private mesh: Mesh<BoxGeometry, MeshStandardMaterial> | null = null;
  private material: MeshStandardMaterial | null = null;

  private targetZ = 0;
  private targetRotX = 0;

  private readonly handlePointerEnter = (): void => {
    if (this.engine?.reducedMotion) return;
    this.targetZ = 0.14;
    this.invalidate();
  };

  private readonly handlePointerDown = (): void => {
    this.targetZ = -0.22;
    this.targetRotX = 0.08;
    this.invalidate();
  };

  private readonly handlePointerUp = (): void => {
    this.targetZ = 0.14;
    this.targetRotX = 0;
    this.invalidate();
  };

  private readonly handlePointerLeave = (): void => {
    this.targetZ = 0;
    this.targetRotX = 0;
    this.invalidate();
  };

  private readonly handleKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Enter' || e.key === ' ') {
      this.handlePointerDown();
    }
  };

  private readonly handleKeyUp = (e: KeyboardEvent): void => {
    if (e.key === 'Enter' || e.key === ' ') {
      this.handlePointerLeave();
      this.click();
    }
  };

  override connectedCallback(): void {
    this.setAttribute('role', this.getAttribute('role') ?? 'button');
    if (!this.hasAttribute('tabindex')) {
      this.setAttribute('tabindex', '0');
    }

    this.style.display = this.style.display || 'inline-flex';
    this.style.alignItems = this.style.alignItems || 'center';
    this.style.justifyContent = this.style.justifyContent || 'center';
    this.style.cursor = 'pointer';
    this.style.userSelect = 'none';
    this.style.boxSizing = 'border-box';

    super.connectedCallback();

    this.addEventListener('pointerenter', this.handlePointerEnter);
    this.addEventListener('pointerdown', this.handlePointerDown);
    this.addEventListener('pointerup', this.handlePointerUp);
    this.addEventListener('pointerleave', this.handlePointerLeave);
    this.addEventListener('keydown', this.handleKeyDown);
    this.addEventListener('keyup', this.handleKeyUp);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('pointerenter', this.handlePointerEnter);
    this.removeEventListener('pointerdown', this.handlePointerDown);
    this.removeEventListener('pointerup', this.handlePointerUp);
    this.removeEventListener('pointerleave', this.handlePointerLeave);
    this.removeEventListener('keydown', this.handleKeyDown);
    this.removeEventListener('keyup', this.handleKeyUp);
    super.disconnectedCallback();
  }

  attributeChangedCallback(name: string, _oldVal: string | null, newVal: string | null): void {
    if (name === 'color' && this.material && newVal) {
      this.material.color.set(newVal);
      this.invalidate();
    }
  }

  protected createScene() {
    const scene = new Scene();
    const camera = new PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 3.6);

    scene.add(new AmbientLight(0xffffff, 1.0));
    const key = new DirectionalLight(0xffffff, 1.5);
    key.position.set(2, 4, 5);
    scene.add(key);

    const color = new Color(this.getAttribute('color') ?? '#6366f1');
    const material = new MeshStandardMaterial({
      color,
      roughness: 0.28,
      metalness: 0.2,
    });

    const mesh = new Mesh(sharedButtonGeometry, material);
    scene.add(mesh);

    this.scene = scene;
    this.camera = camera;
    this.mesh = mesh;
    this.material = material;

    return { scene, camera };
  }

  protected override onResize(width: number, height: number): void {
    if (!this.camera || !this.mesh) return;
    const aspect = width / Math.max(1, height);
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();

    const frustumHeight = 2 * Math.tan((this.camera.fov * Math.PI) / 360) * this.camera.position.z;
    const frustumWidth = frustumHeight * aspect;
    this.mesh.scale.set(frustumWidth * 0.92, frustumHeight * 0.84, 1);
  }

  protected override onUpdate(delta: number): boolean {
    if (!this.mesh) return false;

    const factor = 1 - Math.exp(-delta * 18);
    this.mesh.position.z += (this.targetZ - this.mesh.position.z) * factor;
    this.mesh.rotation.x += (this.targetRotX - this.mesh.rotation.x) * factor;

    const remaining =
      Math.abs(this.targetZ - this.mesh.position.z) +
      Math.abs(this.targetRotX - this.mesh.rotation.x);

    if (remaining < 0.001) {
      this.mesh.position.z = this.targetZ;
      this.mesh.rotation.x = this.targetRotX;
      return false;
    }

    return true;
  }

  protected override onDispose(): void {
    this.material?.dispose();
    this.material = null;
    this.mesh = null;
    this.camera = null;
    this.scene?.clear();
    this.scene = null;
  }
}
