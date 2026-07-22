import {
  currentSquare,
  lastDigit,
  reachableSquares,
  squareKey,
} from './game/scoring';
import { computeHatCount, createGridFromNames, WILD_SQUARE } from './game/squares';

describe('scoring', () => {
  test('lastDigit handles plain and wrapping scores', () => {
    expect(lastDigit(0)).toBe(0);
    expect(lastDigit(7)).toBe(7);
    expect(lastDigit(24)).toBe(4);
    expect(lastDigit(100)).toBe(0);
  });

  test('columns follow the home score, rows follow the away score', () => {
    expect(currentSquare(14, 10)).toEqual({ row: 0, col: 4 });
    expect(currentSquare(27, 18)).toEqual({ row: 8, col: 7 });
  });

  test('reachable squares form a cross through the live square', () => {
    const reach = reachableSquares(14, 10);
    const { row, col } = currentSquare(14, 10);

    // Home scoring moves along the current row.
    expect(reach.get(squareKey(row, 6))).toMatchObject({
      playKey: 'safety',
      team: 'home',
    });
    expect(reach.get(squareKey(row, 1))).toMatchObject({
      playKey: 'touchdown-xp',
      team: 'home',
    });

    // Away scoring moves down the current column.
    expect(reach.get(squareKey(2, col))).toMatchObject({
      playKey: 'safety',
      team: 'away',
    });
    expect(reach.get(squareKey(8, col))).toMatchObject({
      playKey: 'touchdown-two',
      team: 'away',
    });

    // Ten distinct squares, and never the one the game is already on.
    expect(reach.size).toBe(10);
    expect(reach.has(squareKey(row, col))).toBe(false);
  });
});

describe('squares', () => {
  const names = ['Ada', 'Grace', 'Linus', 'Ken', 'Barbara', 'Alan'];

  test('every square is dealt', () => {
    const flat = createGridFromNames(names).flat();
    expect(flat).toHaveLength(100);
    expect(flat.filter((cell) => cell === '')).toHaveLength(0);
  });

  test('wild cards match the advertised count', () => {
    const wild = createGridFromNames(names)
      .flat()
      .filter((cell) => cell === WILD_SQUARE);
    expect(wild).toHaveLength(computeHatCount(names.length));
  });

  test('players get within one square of each other', () => {
    const roster = [...names, 'Edsger'];
    const counts = {};
    for (const cell of createGridFromNames(roster).flat()) {
      if (cell !== WILD_SQUARE) counts[cell] = (counts[cell] || 0) + 1;
    }
    const totals = Object.values(counts);
    expect(Math.max(...totals) - Math.min(...totals)).toBeLessThanOrEqual(1);
  });

  test('an empty roster yields an empty board rather than hanging', () => {
    expect(createGridFromNames([]).flat().every((cell) => cell === '')).toBe(
      true
    );
  });
});
