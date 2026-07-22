import React from 'react';
import PropTypes from 'prop-types';
import './WinnersBar.css';

const WinnersBar = ({ results, home, away }) => (
  <div className="winners">
    <div className="winners__head">
      <span className="eyebrow">Payouts</span>
      {results.length === 0 && (
        <span className="winners__waiting">
          Nothing locked in yet — the first payout lands at the end of the 1st.
        </span>
      )}
    </div>

    {results.length > 0 && (
      <div className="winners__list">
        {results.map((result) => (
          <div
            className={`winner ${result.winner === 'Wild' ? 'winner--wild' : ''}`}
            key={result.key}
          >
            <span className="winner__period">{result.label}</span>
            <span className="winner__name">{result.winner || '—'}</span>
            <span className="winner__score">
              {away.abbrev} {result.awayScore} · {home.abbrev} {result.homeScore}
            </span>
            <span className="winner__square">
              {away.abbrev} {result.row} / {home.abbrev} {result.col}
            </span>
          </div>
        ))}
      </div>
    )}
  </div>
);

WinnersBar.propTypes = {
  results: PropTypes.array.isRequired,
  home: PropTypes.object.isRequired,
  away: PropTypes.object.isRequired,
};

export default WinnersBar;
