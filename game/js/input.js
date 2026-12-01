/* Pointer and keyboard input for Sunnybrook Garden: clicking beds,
   tool hotkeys, and the End Day / sound shortcuts. */
'use strict';

const GardenInput = (function () {
  let canvas = null;
  let hoverPlot = -1;
  let mouse = { x: 0, y: 0, inside: false };
  let handlers = null;

  function canvasPos(evt) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (evt.clientX - rect.left) * (GardenRender.W / rect.width),
      y: (evt.clientY - rect.top) * (GardenRender.H / rect.height)
    };
  }

  function plotAt(p) {
    for (let i = 0; i < BED_COUNT; i++) {
      const r = GardenRender.cellRect(i);
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) return i;
    }
    return -1;
  }

  function bind(canvasEl, h) {
    canvas = canvasEl;
    handlers = h;
    canvas.addEventListener('mousemove', function (evt) {
      const p = canvasPos(evt);
      mouse = { x: p.x, y: p.y, inside: true };
      hoverPlot = plotAt(p);
      handlers.onHover(hoverPlot, mouse);
    });
    canvas.addEventListener('mouseleave', function () {
      mouse.inside = false;
      hoverPlot = -1;
      handlers.onHover(-1, mouse);
    });
    canvas.addEventListener('click', function (evt) {
      const p = canvasPos(evt);
      const i = plotAt(p);
      if (i >= 0) handlers.onPlotClick(i);
    });
    document.addEventListener('keydown', function (evt) {
      if (evt.target && (evt.target.tagName === 'INPUT' || evt.target.tagName === 'TEXTAREA')) return;
      if (evt.key === '1') handlers.onTool('hand');
      else if (evt.key === '2') handlers.onTool('can');
      else if (evt.key === '3') handlers.onTool('shovel');
      else if (evt.key === ' ') { evt.preventDefault(); handlers.onEndDay(); }
      else if (evt.key === 'b' || evt.key === 'B') handlers.onShopFocus();
      else if (evt.key === 'm' || evt.key === 'M') handlers.onMute();
    });
  }

  return { bind: bind };
})();
