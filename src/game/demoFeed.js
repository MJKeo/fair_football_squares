import { fetchScoringPlays } from '../api/espn';

const QUARTER_SECONDS = 15 * 60;
const REGULATION_QUARTERS = 4;

const clockText = (seconds) => {
  const safe = Math.max(0, Math.round(seconds));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
};

/** Total elapsed game seconds at a given period + remaining-clock reading. */
const elapsedAt = (period, secondsRemaining) =>
  (period - 1) * QUARTER_SECONDS + (QUARTER_SECONDS - secondsRemaining);

/**
 * Replays a real, finished game so the live board can be exercised out of
 * season. It emits exactly the same shape `normalizeEvent` produces, including
 * per-quarter linescores filled in as each quarter closes, so nothing
 * downstream needs to know this isn't a live feed.
 */
export function createDemoFeed(baseGame, plays) {
  const finalElapsed = REGULATION_QUARTERS * QUARTER_SECONDS;

  const scoreAt = (elapsed) => {
    let home = 0;
    let away = 0;
    for (const play of plays) {
      if (elapsedAt(play.period, play.clockSeconds) <= elapsed) {
        home = play.homeScore;
        away = play.awayScore;
      }
    }
    return { home, away };
  };

  // Points scored in each completed quarter, mirroring ESPN's linescores.
  const linescoresThrough = (completedQuarters) => {
    const home = [];
    const away = [];
    for (let q = 1; q <= completedQuarters; q++) {
      const before = scoreAt(elapsedAt(q, QUARTER_SECONDS));
      const after = scoreAt(q * QUARTER_SECONDS);
      home.push(after.home - before.home);
      away.push(after.away - before.away);
    }
    return { home, away };
  };

  return function frameAt(elapsed) {
    const clamped = Math.min(elapsed, finalElapsed);
    const completed = clamped >= finalElapsed;
    const period = Math.min(
      REGULATION_QUARTERS,
      Math.floor(clamped / QUARTER_SECONDS) + 1
    );
    const secondsRemaining = QUARTER_SECONDS - (clamped % QUARTER_SECONDS);
    const { home, away } = scoreAt(clamped);
    const completedQuarters = completed
      ? REGULATION_QUARTERS
      : Math.floor(clamped / QUARTER_SECONDS);
    const lines = linescoresThrough(completedQuarters);

    const lastPlay = [...plays]
      .reverse()
      .find((play) => elapsedAt(play.period, play.clockSeconds) <= clamped);

    return {
      ...baseGame,
      state: completed ? 'post' : 'in',
      completed,
      period,
      displayClock: completed ? '0:00' : clockText(secondsRemaining),
      statusDetail: completed ? 'Final' : `Q${period} ${clockText(secondsRemaining)}`,
      home: { ...baseGame.home, score: home, linescores: lines.home },
      away: { ...baseGame.away, score: away, linescores: lines.away },
      possessionTeamId:
        completed || !lastPlay
          ? null
          : lastPlay.homeScore > lastPlay.awayScore
            ? baseGame.away.id
            : baseGame.home.id,
      downDistanceText: lastPlay ? lastPlay.text : null,
      isDemo: true,
    };
  };
}

export async function loadDemoPlays(eventId, signal) {
  return fetchScoringPlays(eventId, signal);
}

export { QUARTER_SECONDS, REGULATION_QUARTERS };
