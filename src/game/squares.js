import { convertToMaxHeap } from '../MaxHeap';

export const WILD_SQUARE = '???';

export const GRID_SIZE = 10;
export const TOTAL_SQUARES = GRID_SIZE * GRID_SIZE;

/**
 * How often each (away digit, home digit) pair actually comes up in real NFL
 * finals. Squares are dealt highest-probability-first so that everyone ends up
 * with a comparable mix of good and dead squares.
 */
export const SQUARE_PROBABILITIES = [
  [1.96, 1.58, 0.52, 2.52, 2.54, 0.64, 1.2, 3.78, 0.98, 0.67],
  [1.58, 0.9, 0.35, 1.13, 2.38, 0.55, 0.73, 1.99, 1.19, 0.44],
  [0.52, 0.35, 0.12, 0.35, 0.51, 0.28, 0.24, 0.61, 0.27, 0.25],
  [2.52, 1.13, 0.35, 1.02, 1.64, 0.43, 1.15, 2.13, 0.71, 0.52],
  [2.54, 2.38, 0.51, 1.64, 1.75, 0.64, 1.03, 3.64, 1.15, 0.68],
  [0.64, 0.55, 0.28, 0.43, 0.64, 0.19, 0.25, 0.71, 0.53, 0.2],
  [1.2, 0.73, 0.24, 1.15, 1.03, 0.25, 0.4, 1.21, 0.42, 0.46],
  [3.78, 1.99, 0.61, 2.13, 3.64, 1.15, 1.21, 2.36, 1.12, 0.76],
  [0.98, 1.19, 0.27, 0.71, 1.15, 0.53, 0.42, 1.12, 0.41, 0.26],
  [0.67, 0.44, 0.25, 0.52, 0.68, 0.2, 0.46, 0.76, 0.26, 0.16],
];

export const emptyGrid = () =>
  Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(''));

/**
 * Squares held back as wild cards so that 100 divides evenly across players.
 */
export function computeHatCount(playerCount) {
  if (playerCount <= 0) return 0;

  const minimumHats = 5;
  const idealHatCount = 10;
  const mod = TOTAL_SQUARES % playerCount;
  const avg = (mod + playerCount) / 2.0;

  let hats = mod;
  if (avg <= idealHatCount || mod < minimumHats) {
    hats += playerCount;
  }
  return hats;
}

function shuffledOrder(n) {
  const array = Array.from({ length: n }, (_, index) => index);
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

/**
 * Deals every name onto the board one round at a time, always handing out the
 * best remaining squares first, so no one can be shut out of the good ones.
 */
export function createGridFromNames(namesArray) {
  const grid = emptyGrid();
  const playerCount = namesArray.length;
  if (playerCount === 0) return grid;

  const maxHeap = convertToMaxHeap(SQUARE_PROBABILITIES);

  const place = (value) => {
    const square = maxHeap.pop();
    if (square == null) return false;
    const [, row, col] = square;
    grid[row][col] = value;
    return true;
  };

  // Round 1 — everyone gets one of the very best squares.
  for (const player of shuffledOrder(playerCount)) {
    if (!place(namesArray[player])) return grid;
  }

  // Set the wild cards aside next so they aren't all dregs.
  for (let i = computeHatCount(playerCount); i > 0; i--) {
    if (!place(WILD_SQUARE)) return grid;
  }

  // Then keep dealing rounds until the board is full.
  const rounds = Math.ceil(TOTAL_SQUARES / playerCount) - 2;
  for (let i = rounds; i > 0; i--) {
    for (const player of shuffledOrder(playerCount)) {
      if (!place(namesArray[player])) return grid;
    }
  }

  return grid;
}
