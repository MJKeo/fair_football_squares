import React from 'react';
import './Legend.css';
import { SCORING_PLAYS } from '../game/scoring';

const Legend = () => (
  <div className="legend">
    <span className="legend__item legend__item--live">
      <i className="legend__swatch legend__swatch--live" />
      On the board now
    </span>
    {SCORING_PLAYS.map((play) => (
      <span className="legend__item" key={play.key}>
        <i className={`legend__swatch play-${play.key}`} />
        {play.label}
        <em className="legend__badge">{play.badge}</em>
      </span>
    ))}
  </div>
);

export default Legend;
