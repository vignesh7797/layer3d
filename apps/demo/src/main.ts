import { getLayer3DEngine } from '@layer3d/core';
import '@layer3d/elements';
import './style.css';

const themes: Record<string, string[]> = {
  indigo: ['#334155', '#4338ca', '#3730a3', '#1e3a8a', '#5b21b6', '#4f46e5'],
  ocean: ['#0f766e', '#0369a1', '#0284c7', '#155e75', '#0e7490', '#1d4ed8'],
  sunset: ['#be123c', '#c2410c', '#9a3412', '#a21caf', '#b45309', '#be185d'],
};

const grid = document.getElementById('card-grid') as HTMLElement;
const add4Btn = document.getElementById('add-4-btn') as HTMLElement;
const add16Btn = document.getElementById('add-16-btn') as HTMLElement;
const resetBtn = document.getElementById('reset-btn') as HTMLElement;
const depthSlider = document.getElementById('depth-slider') as HTMLInputElement;
const depthValue = document.getElementById('depth-value') as HTMLElement;
const swatches = Array.from(document.querySelectorAll<HTMLButtonElement>('.swatch'));
const variantButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.variant-btn'));

const statCanvases = document.getElementById('stat-canvases') as HTMLElement;
const statViews = document.getElementById('stat-views') as HTMLElement;
const statRenders = document.getElementById('stat-renders') as HTMLElement;
const statDpr = document.getElementById('stat-dpr') as HTMLElement;

let activeTheme = 'indigo';
let activeVariant = 'solid';
let cardCount = 0;

function getColor(index: number): string {
  const palette = themes[activeTheme] ?? themes.indigo;
  return palette[index % palette.length];
}

function addCards(count: number): void {
  const depth = depthSlider.value;
  for (let i = 0; i < count; i += 1) {
    cardCount += 1;
    const card = document.createElement('l3-card');
    card.setAttribute('color', getColor(cardCount - 1));
    card.setAttribute('depth', depth);
    card.setAttribute('variant', activeVariant);
    card.innerHTML = `
      <div class="card-label">
        <span class="card-index">#${String(cardCount).padStart(2, '0')}</span>
        <strong>&lt;l3-card&gt;</strong>
        <span class="card-hint">Hover to tilt</span>
      </div>
    `;
    grid.appendChild(card);
  }
}

function applyThemeToExistingCards(): void {
  const cards = Array.from(grid.querySelectorAll('l3-card'));
  cards.forEach((card, index) => {
    card.setAttribute('color', getColor(index));
  });
}

function applyDepthToExistingCards(depth: string): void {
  const cards = Array.from(grid.querySelectorAll('l3-card'));
  cards.forEach((card) => {
    card.setAttribute('depth', depth);
  });
}

function applyVariantToAll(variant: string): void {
  const cards = Array.from(grid.querySelectorAll('l3-card'));
  cards.forEach((card) => card.setAttribute('variant', variant));

  [add4Btn, add16Btn, resetBtn].forEach((btn) => btn.setAttribute('variant', variant));
}

function resetGrid(): void {
  grid.innerHTML = '';
  cardCount = 0;
  addCards(16);
}

add4Btn.addEventListener('click', () => addCards(4));
add16Btn.addEventListener('click', () => addCards(16));
resetBtn.addEventListener('click', resetGrid);

depthSlider.addEventListener('input', () => {
  depthValue.textContent = `${Number(depthSlider.value).toFixed(1)}x`;
  applyDepthToExistingCards(depthSlider.value);
});

swatches.forEach((swatch) => {
  swatch.addEventListener('click', () => {
    const theme = swatch.dataset.theme;
    if (!theme || !themes[theme]) return;
    activeTheme = theme;
    swatches.forEach((btn) => btn.classList.toggle('is-active', btn === swatch));
    applyThemeToExistingCards();
  });
});

variantButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const variant = btn.dataset.variant;
    if (!variant) return;
    activeVariant = variant;
    variantButtons.forEach((item) => item.classList.toggle('is-active', item === btn));
    applyVariantToAll(variant);
  });
});

resetGrid();

const engine = getLayer3DEngine();
function updateStats(): void {
  if (!engine) {
    statCanvases.textContent = '0';
    statViews.textContent = 'fallback';
    return;
  }
  const s = engine.getStats();
  statCanvases.textContent = String(s.activeCanvasCount);
  statViews.textContent = `${s.visibleViews} / ${s.totalViews}`;
  statRenders.textContent = String(s.renderCount);
  statDpr.textContent = s.dpr.toFixed(1);
}

updateStats();
window.setInterval(updateStats, 250);
