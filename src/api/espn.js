const BASE = 'https://site.api.espn.com/apis/site/v2/sports/football/nfl';

/**
 * ESPN's public scoreboard JSON. No key required, and it serves
 * `Access-Control-Allow-Origin: *` so the browser can call it directly.
 *
 * Undocumented and unsupported — ESPN can change the shape at any time, so
 * everything it returns gets funnelled through `normalizeEvent` below and the
 * rest of the app only ever sees our own shape.
 */

async function getJson(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`ESPN request failed (${response.status})`);
  }
  return response.json();
}

/** `date` is an optional YYYYMMDD string; omitted means the current week. */
export async function fetchScoreboard(date, signal) {
  const url = date ? `${BASE}/scoreboard?dates=${date}` : `${BASE}/scoreboard`;
  const data = await getJson(url, signal);
  return (data.events || []).map(normalizeEvent);
}

export async function fetchGame(eventId, signal) {
  const events = await fetchScoreboard(undefined, signal);
  return events.find((event) => event.id === eventId) || null;
}

/** Scoring plays for a finished game, used to drive the demo replay. */
export async function fetchScoringPlays(eventId, signal) {
  const data = await getJson(`${BASE}/summary?event=${eventId}`, signal);
  return (data.scoringPlays || []).map((play) => ({
    id: play.id,
    period: play.period?.number ?? 1,
    displayClock: play.clock?.displayValue ?? '0:00',
    clockSeconds: play.clock?.value ?? 0,
    homeScore: play.homeScore,
    awayScore: play.awayScore,
    scoringType: play.scoringType?.displayName ?? 'Score',
    text: play.text ?? '',
  }));
}

function normalizeTeam(competitor) {
  const team = competitor.team || {};
  return {
    id: team.id,
    abbrev: team.abbreviation,
    name: team.shortDisplayName || team.name,
    displayName: team.displayName,
    color: team.color ? `#${team.color}` : '#3b4252',
    altColor: team.alternateColor ? `#${team.alternateColor}` : '#8b95a5',
    logo: team.logo,
    score: competitor.score,
    linescores: (competitor.linescores || []).map((line) => line.value ?? 0),
  };
}

/**
 * ESPN only attaches `situation` while a game is actually in progress, and the
 * field it uses for possession has moved around before, so read it defensively
 * and simply show nothing if it isn't there.
 */
function readPossession(competition) {
  const situation = competition.situation;
  if (!situation) return { possessionTeamId: null, downDistanceText: null };
  return {
    possessionTeamId: situation.possession ?? situation.lastPlay?.team?.id ?? null,
    downDistanceText: situation.downDistanceText ?? null,
    isRedZone: Boolean(situation.isRedZone),
  };
}

export function normalizeEvent(event) {
  const competition = event.competitions?.[0] || {};
  const competitors = competition.competitors || [];
  const home = competitors.find((c) => c.homeAway === 'home');
  const away = competitors.find((c) => c.homeAway === 'away');
  const status = event.status || {};

  return {
    id: event.id,
    name: event.shortName,
    date: event.date,
    state: status.type?.state ?? 'pre',
    completed: Boolean(status.type?.completed),
    statusDetail: status.type?.shortDetail ?? '',
    period: status.period ?? 0,
    displayClock: status.displayClock ?? '',
    home: home ? normalizeTeam(home) : null,
    away: away ? normalizeTeam(away) : null,
    ...readPossession(competition),
  };
}
