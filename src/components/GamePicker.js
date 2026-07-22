import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import './GamePicker.css';
import { fetchScoreboard } from '../api/espn';

const toEspnDate = (value) => value.replace(/-/g, '');

const kickoffText = (iso) => {
  if (!iso) return '';
  return new Date(iso).toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

const TeamRow = ({ team, winner }) => (
  <div className={`picker-team ${winner ? 'picker-team--winner' : ''}`}>
    <img className="picker-team__logo" src={team.logo} alt="" />
    <span className="picker-team__name">{team.name}</span>
    <span className="picker-team__score">{team.score}</span>
  </div>
);

TeamRow.propTypes = {
  team: PropTypes.object.isRequired,
  winner: PropTypes.bool,
};

const GamePicker = ({ onSelect, onBack }) => {
  const [date, setDate] = useState('');
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchScoreboard(date ? toEspnDate(date) : undefined)
      .then((events) => {
        setGames(events);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [date]);

  return (
    <div className="picker">
      <div className="picker__card">
        <header className="picker__header">
          <div>
            <span className="eyebrow">Step 2</span>
            <h1 className="picker__title">Pick a game to track</h1>
          </div>
          <button className="btn btn--ghost" onClick={onBack}>
            Back
          </button>
        </header>

        <div className="picker__controls">
          <label className="picker__date">
            <span>Date</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          {date && (
            <button className="btn btn--ghost" onClick={() => setDate('')}>
              This week
            </button>
          )}
        </div>

        {loading && <p className="picker__msg">Loading the slate…</p>}
        {error && <p className="picker__msg picker__msg--error">{error}</p>}
        {!loading && !error && games.length === 0 && (
          <p className="picker__msg">No NFL games scheduled for that date.</p>
        )}

        <div className="picker__list">
          {games.map((game) => (
            <div className="picker-game" key={game.id}>
              <div className="picker-game__teams">
                <TeamRow
                  team={game.away}
                  winner={game.completed && game.away.score > game.home.score}
                />
                <TeamRow
                  team={game.home}
                  winner={game.completed && game.home.score > game.away.score}
                />
              </div>
              <div className="picker-game__meta">
                <span
                  className={`picker-game__status picker-game__status--${game.state}`}
                >
                  {game.state === 'in' && <i className="live-dot" />}
                  {game.statusDetail || kickoffText(game.date)}
                </span>
                <div className="picker-game__actions">
                  <button
                    className="btn btn--primary btn--sm"
                    onClick={() => onSelect(game, 0)}
                  >
                    Track
                  </button>
                  {game.completed && (
                    <button
                      className="btn btn--ghost btn--sm"
                      onClick={() => onSelect(game, 60)}
                    >
                      Replay
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

GamePicker.propTypes = {
  onSelect: PropTypes.func.isRequired,
  onBack: PropTypes.func.isRequired,
};

export default GamePicker;
