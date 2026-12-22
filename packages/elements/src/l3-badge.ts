import {
  AmbientLight,
  DirectionalLight,
  ExtrudeGeometry,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
} from 'three';
import { Layer3DBaseElement } from './base-element.js';
import {
  applySurfaceVariant,
  createSurfaceMaterial,
  getRoundedBoxGeometry,
} from './visuals.js';

const sharedBadgeGeometry = getRoundedBoxGeometry(1, 1, 0.14, 0.42, 0.03);

/**
 * <l3-badge> — Compact rounded 3D pill badge rendered inside
 * the single shared Layer3D WebGL canvas.
 *
 * Attributes:
 * - color: CSS/hex badge color (default: "#10b981")
 * - variant: Material preset ("solid" | "glass" | "metallic", default: "solid")
 */
export class L3Badge extends Layer3DBaseElement {
  static observedAttributes = ['color', 'variant'];

  private scene: Scene | null = null;
  private camera: PerspectiveCamera | null = null;
  private mesh: Mesh<ExtrudeGeometry, MeshStandardMaterial> | null = null;
  private material: MeshStandardMaterial | null = null;

  private targetRotY = 0;
  private targetZ = 0;

  private readonly handlePointerEnter = (): void => {
    if (this.engine?.reducedMotion) return;
    this.targetRotY = 0.16;
    this.targetZ = 0.12;
    this.invalidate();
  };

  private readonly handlePointerLeave = (): void => {
    this.targetRotY = 0;
    this.targetZ = 0;
    this.invalidate();
  };

  override connectedCallback(): void {
    this.style.display = this.style.display || 'inline-flex';
    this.style.alignItems = this.style.alignItems || 'center';
    this.style.justifyContent = this.style.justifyContent || 'center';
    this.style.padding = this.style.padding || '0.4rem 0.9rem';
    this.style.boxSizing = 'border-box';

    super.connectedCallback();

    this.addEventListener('pointerenter', this.handlePointerEnter);
    this.addEventListener('pointerleave', this.handlePointerLeave);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('pointerenter', this.handlePointerEnter);
    this.removeEventListener('pointerleave', this.handlePointerLeave);
    super.disconnectedCallback();
  }

  attributeChangedCallback(name: string, _oldVal: string | null, newVal: string | null): void {
    if (!this.material) return;
    if (name === 'color' && newVal) {
      this.material.color.set(newVal);
      this.invalidate();
    } else if (name === 'variant') {
      applySurfaceVariant(this.material, newVal);
      this.invalidate();
    }
  }

  protected createScene() {
    const scene = new Scene();
    const camera = new PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 3.6);

    scene.add(new AmbientLight(0xffffff, 1.05));
    const key = new DirectionalLight(0xffffff, 1.5);
    key.position.set(2, 4, 5);
    scene.add(key);

    const material = createSurfaceMaterial(
      this.getAttribute('color') ?? '#10b981',
      this.getAttribute('variant')
    );

    const mesh = new Mesh(sharedBadgeGeometry, material);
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
    this.mesh.scale.set(frustumWidth * 0.92, frustumHeight * 0.82, 1);
  }

  protected override onUpdate(delta: number): boolean {
    if (!this.mesh) return false;

    const factor = 1 - Math.exp(-delta * 14);
    this.mesh.rotation.y += (this.targetRotY - this.mesh.rotation.y) * factor;
    this.mesh.position.z += (this.targetZ - this.mesh.position.z) * factor;

    const remaining =
      Math.abs(this.targetRotY - this.mesh.rotation.y) +
      Math.abs(this.targetZ - this.mesh.position.z);

    if (remaining < 0.001) {
      this.mesh.rotation.y = this.targetRotY;
      this.mesh.position.z = this.targetZ;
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
