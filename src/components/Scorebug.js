import React from 'react';
import PropTypes from 'prop-types';
import './Scorebug.css';

function contrastText(hex) {
  const value = hex.replace('#', '');
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? '#14171c' : '#ffffff';
}

const periodLabel = (period) => {
  if (period === 0) return '';
  if (period <= 4) return `Q${period}`;
  return period === 5 ? 'OT' : `${period - 4}OT`;
};

const TeamSide = ({ team, hasBall, align }) => (
  <div className={`bug-team bug-team--${align}`}>
    <img className="bug-team__logo" src={team.logo} alt="" />
    <div className="bug-team__id">
      <span className="bug-team__abbrev">{team.abbrev}</span>
      <span className="bug-team__name">{team.name}</span>
    </div>
    <span
      className="bug-team__score"
      style={{ color: contrastText(team.color) === '#ffffff' ? team.color : team.color }}
    >
      {team.score}
    </span>
    {hasBall && (
      <span className="bug-team__ball" title="Has possession">
        🏈
      </span>
    )}
  </div>
);

TeamSide.propTypes = {
  team: PropTypes.object.isRequired,
  hasBall: PropTypes.bool,
  align: PropTypes.oneOf(['left', 'right']).isRequired,
};

const Scorebug = ({ game }) => {
  const { home, away } = game;
  const live = game.state === 'in';

  return (
    <div className="bug">
      <div
        className="bug__stripe"
        style={{
          background: `linear-gradient(90deg, ${away.color} 0%, ${away.color} 50%, ${home.color} 50%, ${home.color} 100%)`,
        }}
      />
      <div className="bug__body">
        <TeamSide
          team={away}
          align="left"
          hasBall={game.possessionTeamId === away.id}
        />

        <div className="bug__center">
          {live ? (
            <>
              <span className="bug__period">{periodLabel(game.period)}</span>
              <span className="bug__clock">{game.displayClock}</span>
            </>
          ) : (
            <span className="bug__status">{game.statusDetail}</span>
          )}
          {game.downDistanceText && (
            <span className="bug__down">{game.downDistanceText}</span>
          )}
        </div>

        <TeamSide
          team={home}
          align="right"
          hasBall={game.possessionTeamId === home.id}
        />
      </div>
    </div>
  );
};

Scorebug.propTypes = {
  game: PropTypes.object.isRequired,
};

export default Scorebug;
