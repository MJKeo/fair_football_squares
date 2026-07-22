import { useEffect, useRef, useState } from 'react';
import { lastDigit } from './scoring';

const PAYOUT_PERIODS = [
  { key: 'q1', period: 1, label: 'End of 1st' },
  { key: 'q2', period: 2, label: 'Halftime' },
  { key: 'q3', period: 3, label: 'End of 3rd' },
];

const sumThrough = (linescores, quarters) =>
  linescores.slice(0, quarters).reduce((total, points) => total + points, 0);

/**
 * Records the winning square at the end of each quarter, at the half, and at
 * the final whistle.
 *
 * Quarter scores come from ESPN's `linescores`, which is the score as of the
 * end of each quarter — far more dependable than trying to catch the live
 * score at exactly the right moment. If they haven't landed yet we fall back
 * to the last score we saw while that quarter was still being played.
 *
 * A result is only ever written once; later polls never rewrite it.
 */
export default function useQuarterResults(game, grid) {
  const [results, setResults] = useState([]);
  const lastSeenByPeriod = useRef({});

  useEffect(() => {
    setResults([]);
    lastSeenByPeriod.current = {};
  }, [grid]);

  useEffect(() => {
    if (!game || !game.home || !game.away) return;

    lastSeenByPeriod.current[game.period] = {
      home: Number(game.home.score),
      away: Number(game.away.score),
    };

    setResults((previous) => {
      const recorded = new Set(previous.map((result) => result.key));
      const additions = [];

      const record = (key, label, homeScore, awayScore) => {
        const row = lastDigit(awayScore);
        const col = lastDigit(homeScore);
        const name = grid[col][row];
        additions.push({
          key,
          label,
          homeScore,
          awayScore,
          row,
          col,
          winner: name === '???' ? 'Wild' : name,
        });
      };

      for (const { key, period, label } of PAYOUT_PERIODS) {
        if (recorded.has(key)) continue;
        if (!game.completed && game.period <= period) continue;

        const fallback = lastSeenByPeriod.current[period];
        const haveLines =
          game.home.linescores.length >= period &&
          game.away.linescores.length >= period;

        if (haveLines) {
          record(
            key,
            label,
            sumThrough(game.home.linescores, period),
            sumThrough(game.away.linescores, period)
          );
        } else if (fallback) {
          record(key, label, fallback.home, fallback.away);
        }
      }

      if (game.completed && !recorded.has('final')) {
        record('final', 'Final', Number(game.home.score), Number(game.away.score));
      }

      return additions.length ? [...previous, ...additions] : previous;
    });
  }, [game, grid]);

  return results;
}
