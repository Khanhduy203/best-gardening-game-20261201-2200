/* Crop catalog and the four seasons of Sunnybrook Garden.
   Every crop is an original Sunnybrook variety with its own palette,
   price, growth time and favourite season. */
'use strict';

const SEASONS = [
  { name: 'Spring', days: 7, sky: '#bfe3a8', grass: '#a8d08d', accent: '#7fb069' },
  { name: 'Summer', days: 7, sky: '#ffe9a3', grass: '#9ccb6f', accent: '#e9c46a' },
  { name: 'Autumn', days: 7, sky: '#f7c98f', grass: '#c2a15e', accent: '#e07b39' },
  { name: 'Winter', days: 7, sky: '#d7e6f5', grass: '#b9cbb0', accent: '#7fa8c9' }
];

const TOTAL_DAYS = 28;
const GOAL_GOLD = 600;
const START_GOLD = 40;

const CROPS = {
  sunberry: {
    id: 'sunberry', name: 'Sunberry', color: '#e94f37', leaf: '#3f7d2c',
    seedCost: 5, growDays: 2, sellPrice: 12,
    favSeasons: [0], blurb: '2 days · loves Spring'
  },
  starcarrot: {
    id: 'starcarrot', name: 'Starcarrot', color: '#f48c06', leaf: '#2f6b2a',
    seedCost: 8, growDays: 3, sellPrice: 20,
    favSeasons: [1], blurb: '3 days · loves Summer'
  },
  moonmelon: {
    id: 'moonmelon', name: 'Moonmelon', color: '#6a994e', leaf: '#386641',
    seedCost: 15, growDays: 4, sellPrice: 38,
    favSeasons: [1], blurb: '4 days · loves Summer'
  },
  emberpepper: {
    id: 'emberpepper', name: 'Emberpepper', color: '#c1121f', leaf: '#386641',
    seedCost: 12, growDays: 3, sellPrice: 30,
    favSeasons: [2], blurb: '3 days · loves Autumn'
  },
  goldpumpkin: {
    id: 'goldpumpkin', name: 'Goldpumpkin', color: '#f77f00', leaf: '#2d6a4f',
    seedCost: 25, growDays: 5, sellPrice: 70,
    favSeasons: [2], blurb: '5 days · loves Autumn'
  },
  frostberry: {
    id: 'frostberry', name: 'Frostberry', color: '#90e0ef', leaf: '#40916c',
    seedCost: 10, growDays: 3, sellPrice: 26,
    favSeasons: [3], blurb: '3 days · loves Winter'
  }
};

const CROP_ORDER = ['sunberry', 'starcarrot', 'moonmelon', 'emberpepper', 'goldpumpkin', 'frostberry'];

/* Season index (0-3) for a 1-based day number. */
function seasonOf(day) {
  return Math.min(3, Math.floor((day - 1) / 7));
}

/* Days a crop needs when planted on the given day: +2 days out of season. */
function growDaysFor(crop, day) {
  return crop.growDays + (crop.favSeasons.indexOf(seasonOf(day)) === -1 ? 2 : 0);
}
