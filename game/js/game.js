/* Sunnybrook Garden — game logic: planting, watering, harvesting, the seed
   shop, days and seasons, and the 600-gold goal by the end of Winter. */
'use strict';

(function () {
  const state = applyShotPreset(freshState());
  const canvas = document.getElementById('garden');
  const ctx = canvas.getContext('2d');
  let hoverPlot = -1;
  let mouse = { x: 0, y: 0, inside: false };
  let bannerTimer = null;

  const $ = function (id) { return document.getElementById(id); };

  /* ---------- HUD ---------- */

  function buildCalendar() {
    const cal = $('calendar');
    cal.innerHTML = '';
    for (let d = 1; d <= TOTAL_DAYS; d++) {
      const cell = document.createElement('div');
      cell.className = 'cal-day ' + SEASONS[seasonOf(d)].name.toLowerCase();
      if (d === state.day) cell.classList.add('today');
      if (d < state.day) cell.classList.add('past');
      cell.textContent = d;
      cell.title = SEASONS[seasonOf(d)].name + ' day ' + ((d - 1) % 7 + 1);
      cal.appendChild(cell);
    }
  }

  function updateHud() {
    $('coins').textContent = state.coins;
    $('goal-earned').textContent = state.earned;
    $('goal-fill').style.width = Math.min(100, (state.earned / GOAL_GOLD) * 100) + '%';
    $('season-name').textContent = SEASONS[seasonOf(state.day)].name;
    $('day-num').textContent = state.day;
    buildCalendar();
    const toolNames = { hand: 'Hand', can: 'Watering Can', shovel: 'Shovel' };
    $('in-hand-name').textContent = toolNames[state.tool];
    document.querySelectorAll('.tool').forEach(function (btn) {
      btn.classList.toggle('selected', btn.dataset.tool === state.tool);
    });
    renderShop();
    renderInventories();
  }

  function renderShop() {
    const list = $('shop-list');
    list.innerHTML = '';
    CROP_ORDER.forEach(function (id) {
      const crop = CROPS[id];
      const li = document.createElement('li');
      const dot = document.createElement('span');
      dot.className = 'crop-dot';
      dot.style.background = crop.color;
      const name = document.createElement('span');
      name.className = 'crop-name';
      name.textContent = crop.name;
      const info = document.createElement('span');
      info.className = 'crop-info';
      info.textContent = crop.blurb + ' · sells ' + crop.sellPrice + 'g';
      const price = document.createElement('span');
      price.className = 'crop-price';
      price.textContent = crop.seedCost + 'g';
      const btn = document.createElement('button');
      btn.className = 'buy-btn';
      btn.textContent = 'Buy';
      btn.disabled = state.over || state.coins < crop.seedCost;
      btn.addEventListener('click', function () { buySeed(id); });
      li.appendChild(dot); li.appendChild(name); li.appendChild(info);
      li.appendChild(price); li.appendChild(btn);
      list.appendChild(li);
    });
  }

  function renderInventories() {
    const seeds = $('seed-inventory');
    seeds.innerHTML = '';
    let anySeed = false;
    CROP_ORDER.forEach(function (id) {
      const n = state.seeds[id] || 0;
      if (!n) return;
      anySeed = true;
      const crop = CROPS[id];
      const li = document.createElement('li');
      const dot = document.createElement('span');
      dot.className = 'crop-dot';
      dot.style.background = crop.color;
      const name = document.createElement('span');
      name.className = 'crop-name';
      name.textContent = crop.name + ' seed';
      const count = document.createElement('span');
      count.className = 'inv-count';
      count.textContent = '×' + n;
      const pick = document.createElement('button');
      pick.className = 'seed-pick' + (state.selectedSeed === id ? ' picked' : '');
      pick.textContent = state.selectedSeed === id ? 'Selected' : 'Plant this';
      pick.addEventListener('click', function () {
        state.selectedSeed = id;
        state.tool = 'hand';
        log('Planting ' + crop.name + ' seeds — click an empty bed.');
        updateHud();
      });
      li.appendChild(dot); li.appendChild(name); li.appendChild(count); li.appendChild(pick);
      seeds.appendChild(li);
    });
    if (!anySeed) {
      const li = document.createElement('li');
      li.className = 'inv-empty';
      li.textContent = 'No seeds — buy some at the shop!';
      seeds.appendChild(li);
    }

    const harv = $('harvest-inventory');
    harv.innerHTML = '';
    let anyHarvest = false;
    let total = 0;
    CROP_ORDER.forEach(function (id) {
      const n = state.harvest[id] || 0;
      if (!n) return;
      anyHarvest = true;
      const crop = CROPS[id];
      total += n * crop.sellPrice;
      const li = document.createElement('li');
      const dot = document.createElement('span');
      dot.className = 'crop-dot';
      dot.style.background = crop.color;
      const name = document.createElement('span');
      name.className = 'crop-name';
      name.textContent = crop.name;
      const count = document.createElement('span');
      count.className = 'inv-count';
      count.textContent = '×' + n + ' · ' + (n * crop.sellPrice) + 'g';
      li.appendChild(dot); li.appendChild(name); li.appendChild(count);
      harv.appendChild(li);
    });
    if (!anyHarvest) {
      const li = document.createElement('li');
      li.className = 'inv-empty';
      li.textContent = 'Basket is empty — harvest a ripe crop!';
      harv.appendChild(li);
    }
    $('sell-all').textContent = anyHarvest
      ? 'Sell harvest (+' + total + 'g) 💰'
      : 'Sell harvest 💰';
    $('sell-all').disabled = !anyHarvest || state.over;
  }

  function log(msg) {
    const li = document.createElement('li');
    li.textContent = 'Day ' + state.day + ' — ' + msg;
    const list = $('log');
    list.prepend(li);
    while (list.children.length > 8) list.removeChild(list.lastChild);
  }

  function showBanner(title, sub, ms) {
    const b = $('banner');
    b.innerHTML = '';
    const t = document.createElement('div');
    t.textContent = title;
    b.appendChild(t);
    if (sub) {
      const s = document.createElement('small');
      s.textContent = sub;
      b.appendChild(s);
    }
    b.classList.remove('hidden');
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(function () { b.classList.add('hidden'); }, ms || 2400);
  }

  /* ---------- Actions ---------- */

  function buySeed(id) {
    const crop = CROPS[id];
    if (state.over) return;
    if (state.coins < crop.seedCost) {
      GardenAudio.error();
      log('Not enough gold for ' + crop.name + ' seeds.');
      return;
    }
    state.coins -= crop.seedCost;
    state.seeds[id] = (state.seeds[id] || 0) + 1;
    state.selectedSeed = id;
    GardenAudio.buy();
    log('Bought a ' + crop.name + ' seed for ' + crop.seedCost + 'g.');
    updateHud();
  }

  function usePlot(i) {
    if (state.over) return;
    const plot = state.plots[i];
    if (state.tool === 'can') {
      if (!plot.crop) {
        GardenAudio.error();
        log('Nothing to water here — plant a seed first.');
        return;
      }
      if (plot.watered) {
        log('This bed is already watered today.');
        return;
      }
      plot.watered = true;
      GardenAudio.water();
      log('Watered the ' + CROPS[plot.crop].name + ' bed. It will grow tonight.');
      updateHud();
      return;
    }
    if (state.tool === 'shovel') {
      if (!plot.crop && !plot.tilled) { log('This bed is already bare.'); return; }
      plot.crop = null; plot.stage = 0; plot.growth = 0; plot.need = 0;
      plot.watered = false; plot.tilled = false;
      GardenAudio.plant();
      log('Cleared a bed.');
      updateHud();
      return;
    }
    // Hand tool.
    if (plot.crop) {
      if (plot.stage < 3) {
        log('The ' + CROPS[plot.crop].name + ' is still growing (stage ' + (plot.stage + 1) + '/4).');
        GardenAudio.error();
        return;
      }
      const id = plot.crop;
      state.harvest[id] = (state.harvest[id] || 0) + 1;
      plot.crop = null; plot.stage = 0; plot.growth = 0; plot.need = 0;
      plot.watered = false; plot.tilled = true;
      GardenAudio.harvest();
      log('Harvested a ripe ' + CROPS[id].name + '! Sell it in the basket.');
      updateHud();
      return;
    }
    const seedId = state.selectedSeed;
    if (!state.seeds[seedId]) {
      GardenAudio.error();
      log('No ' + CROPS[seedId].name + ' seeds left — buy more at the shop.');
      return;
    }
    state.seeds[seedId]--;
    plantCrop(state, plot, seedId);
    GardenAudio.plant();
    log('Planted a ' + CROPS[seedId].name + ' seed. Water it so it grows!');
    updateHud();
  }

  function sellHarvest() {
    let total = 0;
    let count = 0;
    CROP_ORDER.forEach(function (id) {
      const n = state.harvest[id] || 0;
      if (!n) return;
      total += n * CROPS[id].sellPrice;
      count += n;
      state.harvest[id] = 0;
    });
    if (!total) return;
    state.coins += total;
    state.earned += total;
    GardenAudio.coin();
    log('Sold ' + count + ' crops for ' + total + 'g. Total earned: ' + state.earned + 'g.');
    updateHud();
    checkBankrupt();
  }

  function endDay() {
    if (state.over) return;
    // Grow watered crops; unwatered ones wait.
    let grew = 0;
    let ripened = 0;
    state.plots.forEach(function (plot) {
      if (!plot.crop) return;
      if (!plot.watered) return;
      plot.growth++;
      plot.watered = false;
      grew++;
      const next = Math.min(3, Math.floor((plot.growth / plot.need) * 4));
      if (next > plot.stage) {
        plot.stage = next;
        if (next === 3) ripened++;
      }
    });
    GardenAudio.dayEnd();
    state.day++;
    if (state.day > TOTAL_DAYS) {
      finishGame();
      return;
    }
    const prevSeason = seasonOf(state.day - 1);
    const newSeason = seasonOf(state.day);
    if (newSeason !== prevSeason) {
      showBanner(SEASONS[newSeason].name + ' has arrived!',
        'Season ' + (newSeason + 1) + ' of 4 — ' + seasonTip(newSeason), 3000);
      log(SEASONS[newSeason].name + ' begins. ' + seasonTip(newSeason));
    } else if (ripened) {
      log('Overnight: ' + grew + ' crops grew, ' + ripened + ' ripened!');
    } else if (grew) {
      log('Overnight: ' + grew + ' watered crops grew a little.');
    } else {
      log('Overnight: nothing grew — remember to water your beds!');
    }
    updateHud();
    checkBankrupt();
  }

  function seasonTip(s) {
    return [
      'Sunberries love the spring sun.',
      'Starcarrots and Moonmelons thrive in summer heat.',
      'Emberpeppers and Goldpumpkins ripen in autumn.',
      'Only Frostberries brave the winter cold.'
    ][s];
  }

  function checkBankrupt() {
    if (state.over) return;
    const cheapest = Math.min.apply(null, CROP_ORDER.map(function (id) { return CROPS[id].seedCost; }));
    const hasSeeds = CROP_ORDER.some(function (id) { return (state.seeds[id] || 0) > 0; });
    const hasCrops = state.plots.some(function (p) { return !!p.crop; });
    const hasHarvest = CROP_ORDER.some(function (id) { return (state.harvest[id] || 0) > 0; });
    if (state.coins < cheapest && !hasSeeds && !hasCrops && !hasHarvest) {
      state.over = true;
      state.won = false;
      showEnd(false, 'The garden ran out of gold with nothing growing and nothing to sell.');
    }
  }

  function finishGame() {
    state.over = true;
    state.won = state.earned >= GOAL_GOLD;
    showEnd(state.won, state.won
      ? 'You earned ' + state.earned + 'g across all four seasons — the Harvest Festival is yours!'
      : 'You earned ' + state.earned + 'g of the ' + GOAL_GOLD + 'g goal. The frost came too soon.');
  }

  function showEnd(won, text) {
    const screen = $('end-screen');
    screen.innerHTML = '';
    const h = document.createElement('h2');
    h.textContent = won ? '🌻 Harvest Festival Champion! 🌻' : '🥀 The Garden Rests…';
    const p1 = document.createElement('p');
    p1.className = 'big';
    p1.textContent = text;
    const p2 = document.createElement('p');
    p2.textContent = 'Gold earned: ' + state.earned + 'g / ' + GOAL_GOLD + 'g · Coins on hand: ' + state.coins + 'g · Days: ' + Math.min(state.day, TOTAL_DAYS) + ' / ' + TOTAL_DAYS;
    const p3 = document.createElement('p');
    p3.textContent = won
      ? 'Sunnybrook Garden blooms again next spring. Thanks for playing!'
      : 'Tip: water every bed every day, and plant what the season loves. Refresh to try again!';
    screen.appendChild(h); screen.appendChild(p1); screen.appendChild(p2); screen.appendChild(p3);
    screen.classList.remove('hidden');
    if (won) GardenAudio.win(); else GardenAudio.lose();
    updateHud();
  }

  /* ---------- Wiring ---------- */

  GardenInput.bind(canvas, {
    onHover: function (i, m) { hoverPlot = i; mouse = m; },
    onPlotClick: usePlot,
    onTool: function (t) { state.tool = t; updateHud(); },
    onEndDay: endDay,
    onShopFocus: function () { document.querySelector('.shop-panel').scrollIntoView({ block: 'nearest' }); },
    onMute: function () {
      const muted = GardenAudio.toggleMute();
      $('sound-toggle').textContent = muted ? '🔇 Muted' : '🔊 Sound';
    }
  });

  document.querySelectorAll('.tool').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.tool = btn.dataset.tool;
      updateHud();
    });
  });
  $('end-day').addEventListener('click', endDay);
  $('sell-all').addEventListener('click', sellHarvest);
  $('sound-toggle').addEventListener('click', function () {
    const muted = GardenAudio.toggleMute();
    $('sound-toggle').textContent = muted ? '🔇 Muted' : '🔊 Sound';
  });

  function frame() {
    GardenRender.draw(ctx, state, hoverPlot, mouse);
    requestAnimationFrame(frame);
  }

  log('Welcome to Sunnybrook Garden! Plant seeds, water them, harvest and sell.');
  if (state.over && state.won) {
    showEnd(true, 'You earned ' + state.earned + 'g across all four seasons — the Harvest Festival is yours!');
  }
  updateHud();
  frame();
})();
