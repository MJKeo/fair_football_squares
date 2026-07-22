import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchGame } from '../api/espn';
import { createDemoFeed, loadDemoPlays, QUARTER_SECONDS } from './demoFeed';

const LIVE_POLL_MS = 10000;
const PREGAME_POLL_MS = 60000;
const DEMO_TICK_MS = 250;

/**
 * Owns everything about keeping the board's game state current.
 *
 * Live games are polled every 10s — ESPN serves the scoreboard with
 * `Cache-Control: max-age=9`, so that's the cadence it expects. Polling pauses
 * while the tab is hidden and stops altogether once the game is final.
 */
export default function useGameFeed(selectedGame, demoSpeed) {
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(false);
  const demoPlaysRef = useRef(null);
  const demoElapsedRef = useRef(0);

  const gameId = selectedGame?.id;
  const isDemo = Boolean(demoSpeed);

  // A replay has to start from kickoff, so the finished game handed over by the
  // picker must not be shown even for a frame — otherwise every payout would
  // settle immediately off its final linescores.
  useEffect(() => {
    setGame(isDemo ? null : selectedGame);
    demoElapsedRef.current = 0;
    demoPlaysRef.current = null;
  }, [selectedGame, isDemo]);

  const load = useCallback(
    async (signal) => {
      if (!gameId) return;
      try {
        const next = await fetchGame(gameId, signal);
        setGame(next);
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Could not refresh the game', error);
        }
      }
    },
    [gameId]
  );

  // Live polling.
  useEffect(() => {
    if (!gameId || isDemo) return undefined;

    const controller = new AbortController();
    setLoading(true);
    load(controller.signal).finally(() => setLoading(false));

    if (selectedGame.completed) return () => controller.abort();

    const intervalMs =
      selectedGame.state === 'in' ? LIVE_POLL_MS : PREGAME_POLL_MS;
    const timer = setInterval(() => {
      if (document.hidden) return;
      load(controller.signal);
    }, intervalMs);

    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, [gameId, isDemo, load, selectedGame]);

  // Demo replay of a finished game.
  useEffect(() => {
    if (!isDemo || !selectedGame) return undefined;

    const controller = new AbortController();
    let frameAt = null;
    let timer = null;

    (async () => {
      try {
        if (!demoPlaysRef.current) {
          demoPlaysRef.current = await loadDemoPlays(
            selectedGame.id,
            controller.signal
          );
        }
        frameAt = createDemoFeed(selectedGame, demoPlaysRef.current);
        setGame(frameAt(demoElapsedRef.current));

        timer = setInterval(() => {
          demoElapsedRef.current += (DEMO_TICK_MS / 1000) * demoSpeed;
          setGame(frameAt(demoElapsedRef.current));
          if (demoElapsedRef.current >= 4 * QUARTER_SECONDS) {
            clearInterval(timer);
          }
        }, DEMO_TICK_MS);
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Could not start the demo replay', error);
        }
      }
    })();

    return () => {
      if (timer) clearInterval(timer);
      controller.abort();
    };
  }, [isDemo, demoSpeed, selectedGame]);

  return { game, loading };
}
