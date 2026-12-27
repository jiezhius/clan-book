// 自己测用：假装手指拖、双指缩放。window.D
window.D = (() => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), raf = () => new Promise(r => requestAnimationFrame(r)), T = () => document.querySelector('#ph .touch');
  const ev = (k, id, x, y) => { const e = T(), r = document.querySelector('#ph .app').getBoundingClientRect(), z = r.width / A.T.P.env.w; e.dispatchEvent(new PointerEvent(k, { pointerId: id, clientX: r.left + x * z, clientY: r.top + y * z, bubbles: true, pointerType: 'touch' })); };
  const blank = () => { const S = [...document.querySelectorAll('#ph .bf')].map(e => +getComputedStyle(e).opacity); return S; };
  return { wait, raf, ev, blank,
    async drag(x0, y0, x1, y1, n = 20) { ev('pointerdown', 1, x0, y0); for (let i = 1; i <= n; i++) { await raf(); ev('pointermove', 1, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); } ev('pointerup', 1, x1, y1); },
    async pinch(cx, cy, a, b, n = 24) { ev('pointerdown', 1, cx - a, cy); ev('pointerdown', 2, cx + a, cy); for (let i = 1; i <= n; i++) { await raf(); const d = a + (b - a) * i / n; ev('pointermove', 1, cx - d, cy); ev('pointermove', 2, cx + d, cy); } ev('pointerup', 2, cx + b, cy); ev('pointerup', 1, cx - b, cy); },
    tap(x, y) { ev('pointerdown', 1, x, y); ev('pointerup', 1, x, y); } };
})();
