// Every way a football score can change on a single scoring sequence, and the
// tint each one gets on the board.
export const SCORING_PLAYS = [
  { key: 'safety', points: 2, label: 'Safety', badge: '+2' },
  { key: 'field-goal', points: 3, label: 'Field Goal', badge: '+3' },
  { key: 'touchdown', points: 6, label: 'Touchdown', badge: '+6' },
  { key: 'touchdown-xp', points: 7, label: 'TD + XP', badge: '+7' },
  { key: 'touchdown-two', points: 8, label: 'TD + 2PT', badge: '+8' },
];

export const lastDigit = (score) => ((score % 10) + 10) % 10;

export const squareKey = (row, col) => `${row},${col}`;

/**
 * Columns are the home team's last digit, rows are the away team's.
 */
export function currentSquare(homeScore, awayScore) {
  return { row: lastDigit(awayScore), col: lastDigit(homeScore) };
}

/**
 * Every square the next scoring play could land on.
 *
 * The home team scoring moves along the current row, the away team scoring
 * moves down the current column, so the result reads as a plus-shape centred
 * on the live square. Position tells you which team, colour tells you which
 * kind of score.
 */
export function reachableSquares(homeScore, awayScore) {
  const { row, col } = currentSquare(homeScore, awayScore);
  const reachable = new Map();

  for (const play of SCORING_PLAYS) {
    reachable.set(squareKey(row, lastDigit(homeScore + play.points)), {
      playKey: play.key,
      badge: play.badge,
      label: play.label,
      team: 'home',
    });
    reachable.set(squareKey(lastDigit(awayScore + play.points), col), {
      playKey: play.key,
      badge: play.badge,
      label: play.label,
      team: 'away',
    });
  }

  return reachable;
}
