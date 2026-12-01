/* Canvas rendering for Sunnybrook Garden: sky, fence, soil beds and crops
   drawn at four recognisable growth stages, plus the watering-can cursor. */
'use strict';

const GardenRender = (function () {
  const W = 780, H = 640;
  const MARGIN = 34, GAP = 14;
  const CELL = (W - MARGIN * 2 - GAP * (BED_COLS - 1)) / BED_COLS;
  /* Rows need their own height: square 167.5px cells push row 4 to
     y = 640.5, entirely off the 640px canvas (plots 12-15 invisible
     and unclickable). Rows span y=96..624 with a 16px bottom margin. */
  const CELL_H = (H - 96 - 16 - GAP * (BED_ROWS - 1)) / BED_ROWS;

  function cellRect(i) {
    const r = Math.floor(i / BED_COLS), c = i % BED_COLS;
    return {
      x: MARGIN + c * (CELL + GAP),
      y: 96 + r * (CELL_H + GAP),
      w: CELL, h: CELL_H
    };
  }

  function hash(i) { return ((i * 2654435761) >>> 0) / 4294967295; }

  function drawSky(ctx, season) {
    const g = ctx.createLinearGradient(0, 0, 0, 110);
    g.addColorStop(0, season.sky);
    g.addColorStop(1, '#fdf6d8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, 110);
    // Sun with a smile, drifting clouds.
    ctx.fillStyle = '#ffd93b';
    ctx.beginPath(); ctx.arc(700, 46, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(120, 40, 46, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(330, 62, 58, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(520, 30, 40, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3d5a1e';
    ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Sunnybrook Garden', 24, 52);
    ctx.font = '13px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#6b5a3a';
    ctx.fillText('Click a bed to plant, water and harvest', 24, 74);
  }

  function drawFence(ctx) {
    ctx.strokeStyle = '#a9803e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(10, 108); ctx.lineTo(W - 10, 108);
    ctx.moveTo(10, 122); ctx.lineTo(W - 10, 122);
    ctx.stroke();
    ctx.fillStyle = '#b98d4f';
    for (let x = 24; x < W; x += 72) {
      ctx.fillRect(x, 98, 10, 34);
      ctx.beginPath(); ctx.moveTo(x, 98); ctx.lineTo(x + 5, 90); ctx.lineTo(x + 10, 98); ctx.fill();
    }
  }

  function drawPlot(ctx, plot, rect, hover) {
    const r = 12;
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, r);
    ctx.fillStyle = plot.watered ? '#5d3a1e' : '#8a5a2b';
    ctx.fill();
    ctx.strokeStyle = hover ? '#ffd93b' : '#6b4423';
    ctx.lineWidth = hover ? 4 : 2;
    ctx.stroke();
    // Furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 3;
    for (let f = 1; f <= 3; f++) {
      const y = rect.y + (rect.h / 4) * f;
      ctx.beginPath(); ctx.moveTo(rect.x + 10, y); ctx.lineTo(rect.x + rect.w - 10, y); ctx.stroke();
    }
    if (plot.watered) {
      ctx.fillStyle = 'rgba(80,160,255,0.55)';
      for (let d = 0; d < 3; d++) {
        ctx.beginPath();
        ctx.arc(rect.x + 22 + d * 52, rect.y + rect.h - 14, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (plot.crop) drawCrop(ctx, plot, rect);
    else if (plot.tilled) {
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.font = '12px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ready to plant', rect.x + rect.w / 2, rect.y + rect.h / 2 + 4);
    }
  }

  function drawCrop(ctx, plot, rect) {
    const crop = CROPS[plot.crop];
    const cx = rect.x + rect.w / 2;
    const base = rect.y + rect.h - 18;
    const sway = (hash(rect.x + rect.y) - 0.5) * 6;
    ctx.strokeStyle = crop.leaf;
    ctx.fillStyle = crop.leaf;
    if (plot.stage === 0) {
      // Sprout: two small leaves.
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base - 16); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx - 7, base - 14, 8, 4, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 7, base - 14, 8, 4, 0.5, 0, Math.PI * 2); ctx.fill();
    } else if (plot.stage === 1) {
      // Young plant: stem and leaves.
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx + sway, base - 34); ctx.stroke();
      for (let l = 0; l < 4; l++) {
        const a = -0.9 + l * 0.6;
        ctx.beginPath();
        ctx.ellipse(cx + sway + Math.sin(a) * 14, base - 26 + l * 3, 13, 5, a, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (plot.stage === 2) {
      // Bushy plant with buds.
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx + sway, base - 52); ctx.stroke();
      for (let l = 0; l < 6; l++) {
        const a = -1.1 + l * 0.45;
        ctx.beginPath();
        ctx.ellipse(cx + sway + Math.sin(a) * 22, base - 42 + (l % 3) * 8, 17, 7, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = crop.color;
      ctx.beginPath(); ctx.arc(cx + sway - 10, base - 46, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + sway + 12, base - 38, 5, 0, Math.PI * 2); ctx.fill();
    } else {
      // Ripe: full plant heavy with fruit, glowing when ready.
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx + sway, base - 58); ctx.stroke();
      for (let l = 0; l < 7; l++) {
        const a = -1.2 + l * 0.4;
        ctx.beginPath();
        ctx.ellipse(cx + sway + Math.sin(a) * 26, base - 46 + (l % 3) * 9, 19, 8, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = crop.color;
      const fruits = [[-16, -52], [8, -58], [20, -44], [-2, -40], [14, -30]];
      for (const f of fruits) {
        ctx.beginPath(); ctx.arc(cx + sway + f[0], base + f[1], 9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath(); ctx.arc(cx + sway + f[0] - 3, base + f[1] - 3, 3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = crop.color;
      }
      // Ready sparkle.
      ctx.fillStyle = '#fff176';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✦ ripe! ✦', cx, rect.y + 20);
    }
    // Stage pips under the bed.
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let s = 0; s < 4; s++) {
      ctx.beginPath();
      ctx.arc(rect.x + 18 + s * 12, rect.y + rect.h - 6, s <= plot.stage ? 4 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawCan(ctx, x, y) {
    // A cheerful blue watering can following the mouse.
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#4a90d9';
    ctx.beginPath(); ctx.roundRect(-26, -14, 46, 26, 6); ctx.fill();
    ctx.fillStyle = '#3574b8';
    ctx.fillRect(-30, -8, 10, 14);
    ctx.beginPath(); ctx.moveTo(20, -6); ctx.lineTo(38, -22); ctx.lineTo(44, -18); ctx.lineTo(24, 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3574b8'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-4, -16, 10, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#7fc4ff';
    ctx.beginPath(); ctx.arc(46, -24, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(52, -14, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(48, -4, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function draw(ctx, state, hoverPlot, mouse) {
    const season = SEASONS[seasonOf(state.day)];
    ctx.fillStyle = season.grass;
    ctx.fillRect(0, 0, W, H);
    drawSky(ctx, season);
    drawFence(ctx);
    for (let i = 0; i < BED_COUNT; i++) {
      drawPlot(ctx, state.plots[i], cellRect(i), hoverPlot === i);
    }
    if (state.tool === 'can' && mouse && mouse.inside) drawCan(ctx, mouse.x, mouse.y);
    if (state.tool === 'hand' && mouse && mouse.inside) {
      ctx.font = '26px sans-serif';
      ctx.fillText('✋', mouse.x - 12, mouse.y + 8);
    }
    if (state.tool === 'shovel' && mouse && mouse.inside) {
      ctx.font = '26px sans-serif';
      ctx.fillText('⛏️', mouse.x - 12, mouse.y + 8);
    }
  }

  return { draw: draw, cellRect: cellRect, W: W, H: H };
})();
