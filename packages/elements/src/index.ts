import { L3Badge } from './l3-badge.js';
import { L3Button } from './l3-button.js';
import { L3Card } from './l3-card.js';

export { Layer3DBaseElement } from './base-element.js';
export { L3Badge } from './l3-badge.js';
export { L3Card } from './l3-card.js';
export { L3Button } from './l3-button.js';
export {
  getRoundedBoxGeometry,
  applySurfaceVariant,
  createSurfaceMaterial,
  type Layer3DVariant,
} from './visuals.js';

/**
 * Registers all Layer3D custom elements (<l3-card>, <l3-button>, <l3-badge>).
 * Safe to call multiple times or in SSR environments.
 */
export function defineLayer3DElements(): void {
  if (typeof customElements === 'undefined') return;
  if (!customElements.get('l3-card')) {
    customElements.define('l3-card', L3Card);
  }
  if (!customElements.get('l3-button')) {
    customElements.define('l3-button', L3Button);
  }
  if (!customElements.get('l3-badge')) {
    customElements.define('l3-badge', L3Badge);
  }
}

defineLayer3DElements();
