import { getLayer3DEngine } from '@layer3d/core';
import '@layer3d/elements';
import './style.css';

const palette = [
  '#334155',
  '#4338ca',
  '#0f766e',
  '#1d4ed8',
  '#6d28d9',
  '#be123c',
  '#0369a1',
  '#3730a3',
];

const grid = document.getElementById('card-grid') as HTMLElement;
const statsEl = document.getElementById('stats') as HTMLElement;
const addBtn = document.getElementById('add-card-btn') as HTMLElement;
const resetBtn = document.getElementById('reset-btn') as HTMLElement;

let cardCount = 0;

function addCards(count: number): void {
  for (let i = 0; i < count; i += 1) {
    cardCount += 1;
    const card = document.createElement('l3-card');
    card.setAttribute('color', palette[(cardCount - 1) % palette.length]);
    card.setAttribute('depth', '1');
    card.innerHTML = `<div class="card-label"><strong>&lt;l3-card&gt; #${cardCount}</strong><span>Hover to tilt</span></div>`;
    grid.appendChild(card);
  }
}

function resetGrid(): void {
  grid.innerHTML = '';
  cardCount = 0;
  addCards(16);
}

addBtn.addEventListener('click', () => addCards(4));
resetBtn.addEventListener('click', resetGrid);

resetGrid();

const engine = getLayer3DEngine();
function updateStats(): void {
  if (!engine) {
    statsEl.textContent = 'WebGL unavailable — fallback mode active';
    return;
  }
  const s = engine.getStats();
  statsEl.textContent =
    `Canvases: ${s.activeCanvasCount} | Views: ${s.visibleViews} visible / ${s.totalViews} total | Renders: ${s.renderCount} | DPR: ${s.dpr}`;
}

updateStats();
window.setInterval(updateStats, 300);
