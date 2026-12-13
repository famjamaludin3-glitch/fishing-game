// input.js — mouse dan keyboard, dipetakan ke koordinat kanvas 1280x720.
import { W, H } from './state.js';

export const input = {
  mx: 0, my: 0,
  mouseDown: false,
  clicks: [], // {x, y}
  keys: {},
  pressed: {}, // tombol yang baru ditekan frame ini
};

export function setupInput(canvas) {
  function toCanvas(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * W,
      y: ((e.clientY - r.top) / r.height) * H,
    };
  }
  canvas.addEventListener('mousemove', (e) => {
    const p = toCanvas(e);
    input.mx = p.x; input.my = p.y;
  });
  canvas.addEventListener('mousedown', (e) => {
    const p = toCanvas(e);
    input.mx = p.x; input.my = p.y;
    input.mouseDown = true;
    input.clicks.push({ x: p.x, y: p.y });
  });
  window.addEventListener('mouseup', () => { input.mouseDown = false; });
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    input.keys[e.key.toLowerCase()] = true;
    input.pressed[e.key.toLowerCase()] = true;
    if (e.key === ' ') e.preventDefault();
  });
  window.addEventListener('keyup', (e) => {
    input.keys[e.key.toLowerCase()] = false;
  });
}

export function endFrame() {
  input.clicks.length = 0;
  for (const k of Object.keys(input.pressed)) input.pressed[k] = false;
}

export function clickedIn(x, y, w, h) {
  for (const c of input.clicks) {
    if (c.x >= x && c.x <= x + w && c.y >= y && c.y <= y + h) return true;
  }
  return false;
}

export function hoverIn(x, y, w, h) {
  return input.mx >= x && input.mx <= x + w && input.my >= y && input.my <= y + h;
}
