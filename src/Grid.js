import React from 'react';
import PropTypes from 'prop-types';
import './Grid.css';
import GridItem, { ItemType } from './GridItem';
import { currentSquare, reachableSquares, squareKey } from './game/scoring';

const DIGITS = Array.from({ length: 10 }, (_, i) => i);

function contrastText(hex) {
  const value = hex.replace('#', '');
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? '#14171c' : '#ffffff';
}

/**
 * Columns are the home team's last digit and rows are the away team's, so the
 * team bars sit on the axis each one actually controls.
 */
const Grid = ({ data, home, away, homeScore, awayScore, showLive, winners }) => {
  const live = showLive ? currentSquare(homeScore, awayScore) : null;
  const winnerSquares = new Set(
    winners.map((result) => squareKey(result.row, result.col))
  );

  return (
    <div className="board">
      <div
        className="board__team board__team--home"
        style={{ background: home.color, color: contrastText(home.color) }}
      >
        <img className="board__team-logo" src={home.logo} alt="" />
        {home.displayName}
      </div>

      <div
        className="board__team board__team--away"
        style={{ background: away.color, color: contrastText(away.color) }}
      >
        <img className="board__team-logo" src={away.logo} alt="" />
        {away.displayName}
      </div>

      <div className="board__grid">
        <GridItem text="" type={ItemType.LABEL} key="corner" />
        {DIGITS.map((digit) => (
          <GridItem
            text={digit}
            type={ItemType.LABEL}
            key={`col-${digit}`}
            isLive={live?.col === digit}
          />
        ))}

        {DIGITS.map((row) => (
          <React.Fragment key={`row-${row}`}>
            <GridItem
              text={row}
              type={ItemType.LABEL}
              key={`row-label-${row}`}
              isLive={live?.row === row}
            />
            {DIGITS.map((col) => {
              const reach = showLive
                ? reachableSquares(homeScore, awayScore).get(squareKey(row, col))
                : null;
              const value = data[row][col];
              return (
                <GridItem
                  key={`${row}-${col}`}
                  text={value}
                  type={value === '???' ? ItemType.HAT : ItemType.NAME}
                  reach={reach}
                  isLive={live?.row === row && live?.col === col}
                  isWinner={winnerSquares.has(squareKey(row, col))}
                />
              );
            })}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

Grid.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.arrayOf(
      PropTypes.oneOfType([PropTypes.string, PropTypes.number])
    ).isRequired
  ).isRequired,
  home: PropTypes.object.isRequired,
  away: PropTypes.object.isRequired,
  homeScore: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  awayScore: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  showLive: PropTypes.bool,
  winners: PropTypes.array,
};

Grid.defaultProps = {
  homeScore: 0,
  awayScore: 0,
  showLive: false,
  winners: [],
};

export default Grid;
