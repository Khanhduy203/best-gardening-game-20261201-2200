/* Game state for Sunnybrook Garden: 16 beds, inventories, day/season clock,
   and the deterministic ?shot= presets used for screenshots. */
'use strict';

const BED_ROWS = 4;
const BED_COLS = 4;
const BED_COUNT = BED_ROWS * BED_COLS;

function newPlot() {
  return { crop: null, stage: 0, growth: 0, need: 0, watered: false, tilled: false };
}

function freshState() {
  const plots = [];
  for (let i = 0; i < BED_COUNT; i++) plots.push(newPlot());
  return {
    day: 1,
    coins: START_GOLD,
    earned: 0,
    plots: plots,
    seeds: { sunberry: 4, starcarrot: 2 },
    harvest: {},
    tool: 'can',
    selectedSeed: 'sunberry',
    over: false,
    won: false,
    message: ''
  };
}

/* Plant a crop id into a plot on the current day. */
function plantCrop(state, plot, cropId) {
  const crop = CROPS[cropId];
  plot.crop = cropId;
  plot.stage = 0;
  plot.growth = 0;
  plot.need = growDaysFor(crop, state.day);
  plot.watered = false;
  plot.tilled = true;
}

/* Deterministic stage preset: plot i gets the crop/stage the shot needs. */
function presetPlot(state, i, cropId, stage, watered) {
  const plot = state.plots[i];
  plantCrop(state, plot, cropId);
  plot.stage = stage;
  plot.growth = stage >= 3 ? plot.need : Math.round((plot.need * stage) / 3);
  plot.watered = !!watered;
  plot.tilled = true;
}

/* ?shot=start — a fresh garden on Spring day 1, can in hand. */
function presetStart(state) {
  for (let i = 0; i < 6; i++) state.plots[i].tilled = true;
  state.tool = 'can';
  state.selectedSeed = 'sunberry';
  return state;
}

/* ?shot=play — mid-Autumn, beds at every growth stage, full inventories. */
function presetPlay(state) {
  state.day = 18;
  state.coins = 342;
  state.earned = 318;
  state.seeds = { sunberry: 6, starcarrot: 4, moonmelon: 3, emberpepper: 5, goldpumpkin: 2, frostberry: 0 };
  state.harvest = { sunberry: 5, starcarrot: 3, moonmelon: 2 };
  const plan = [
    ['sunberry', 3, true], ['starcarrot', 2, true], ['moonmelon', 1, false], ['emberpepper', 0, true],
    ['goldpumpkin', 2, true], ['sunberry', 1, false], ['starcarrot', 3, true], ['moonmelon', 0, true],
    ['emberpepper', 3, true], ['goldpumpkin', 1, false], ['sunberry', 2, true], ['starcarrot', 0, true],
    ['moonmelon', 3, true], ['emberpepper', 2, false], ['goldpumpkin', 3, true], ['frostberry', 1, true]
  ];
  for (let i = 0; i < BED_COUNT; i++) presetPlot(state, i, plan[i][0], plan[i][1], plan[i][2]);
  state.tool = 'can';
  state.selectedSeed = 'emberpepper';
  return state;
}

/* ?shot=end — Winter day 28, the season summary after a winning harvest. */
function presetEnd(state) {
  state.day = 28;
  state.coins = 612;
  state.earned = 612;
  state.seeds = { sunberry: 2, frostberry: 4 };
  state.harvest = { goldpumpkin: 3, frostberry: 6, emberpepper: 2 };
  const plan = [
    ['frostberry', 3, true], ['frostberry', 2, true], ['goldpumpkin', 3, true], ['emberpepper', 3, true],
    ['frostberry', 1, false], ['frostberry', 3, true], ['sunberry', 2, true], ['frostberry', 0, true],
    ['goldpumpkin', 2, true], ['frostberry', 3, true], ['emberpepper', 1, false], ['frostberry', 3, true],
    ['frostberry', 2, true], ['sunberry', 3, true], ['frostberry', 1, true], ['goldpumpkin', 3, true]
  ];
  for (let i = 0; i < BED_COUNT; i++) presetPlot(state, i, plan[i][0], plan[i][1], plan[i][2]);
  state.tool = 'hand';
  state.over = true;
  state.won = true;
  return state;
}

function applyShotPreset(state) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot === 'start') return presetStart(state);
  if (shot === 'play') return presetPlay(state);
  if (shot === 'end') return presetEnd(state);
  return state;
}
