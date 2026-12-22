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

const sharedCardGeometry = getRoundedBoxGeometry(1, 1, 0.1, 0.09, 0.025);

/**
 * <l3-card> — High-performance rounded 3D interactive tilt card rendered inside
 * the single shared Layer3D WebGL canvas.
 *
 * Attributes:
 * - color: CSS/hex accent color for the 3D slab (default: "#1e293b")
 * - depth: Tilt intensity multiplier (default: "1")
 * - variant: Material preset ("solid" | "glass" | "metallic", default: "solid")
 */
export class L3Card extends Layer3DBaseElement {
  static observedAttributes = ['color', 'depth', 'variant'];

  private scene: Scene | null = null;
  private camera: PerspectiveCamera | null = null;
  private mesh: Mesh<ExtrudeGeometry, MeshStandardMaterial> | null = null;
  private material: MeshStandardMaterial | null = null;

  private targetRotX = 0;
  private targetRotY = 0;
  private targetZ = 0;

  private readonly handlePointerMove = (e: PointerEvent): void => {
    if (this.engine?.reducedMotion) return;
    const rect = this.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const intensity = this.getDepthMultiplier();

    this.targetRotY = nx * 0.42 * intensity;
    this.targetRotX = -ny * 0.34 * intensity;
    this.targetZ = 0.2 * intensity;
    this.invalidate();
  };

  private readonly handlePointerLeave = (): void => {
    this.targetRotX = 0;
    this.targetRotY = 0;
    this.targetZ = 0;
    this.invalidate();
  };

  override connectedCallback(): void {
    this.style.display = this.style.display || 'flex';
    this.style.alignItems = this.style.alignItems || 'center';
    this.style.justifyContent = this.style.justifyContent || 'center';
    this.style.padding = this.style.padding || '1.5rem';
    this.style.boxSizing = 'border-box';

    super.connectedCallback();

    this.addEventListener('pointermove', this.handlePointerMove);
    this.addEventListener('pointerleave', this.handlePointerLeave);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('pointermove', this.handlePointerMove);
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
    const camera = new PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 0, 4.2);

    scene.add(new AmbientLight(0xffffff, 0.95));

    const key = new DirectionalLight(0xffffff, 1.45);
    key.position.set(3, 4, 5);
    scene.add(key);

    const rim = new DirectionalLight(0x818cf8, 0.9);
    rim.position.set(-4, -2, 3);
    scene.add(rim);

    const material = createSurfaceMaterial(
      this.getAttribute('color') ?? '#1e293b',
      this.getAttribute('variant')
    );

    const mesh = new Mesh(sharedCardGeometry, material);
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
    this.mesh.scale.set(frustumWidth * 0.86, frustumHeight * 0.82, 1);
  }

  protected override onUpdate(delta: number): boolean {
    if (!this.mesh) return false;

    const factor = 1 - Math.exp(-delta * 12);
    this.mesh.rotation.x += (this.targetRotX - this.mesh.rotation.x) * factor;
    this.mesh.rotation.y += (this.targetRotY - this.mesh.rotation.y) * factor;
    this.mesh.position.z += (this.targetZ - this.mesh.position.z) * factor;

    const remaining =
      Math.abs(this.targetRotX - this.mesh.rotation.x) +
      Math.abs(this.targetRotY - this.mesh.rotation.y) +
      Math.abs(this.targetZ - this.mesh.position.z);

    if (remaining < 0.001) {
      this.mesh.rotation.x = this.targetRotX;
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

  private getDepthMultiplier(): number {
    const raw = Number(this.getAttribute('depth'));
    return Number.isFinite(raw) && raw > 0 ? raw : 1;
  }
}
