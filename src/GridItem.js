import React from 'react';
import PropTypes from 'prop-types';

export const ItemType = {
  NAME: 'Name',
  HAT: 'Hat',
  LABEL: 'Label',
};

const GridItem = ({ text, type, reach, isLive, isWinner }) => {
  const classes = ['cell', `cell--${type.toLowerCase()}`];
  if (isLive) classes.push('cell--live');
  if (isWinner) classes.push('cell--winner');
  if (reach && !isLive) classes.push('cell--reach', `play-${reach.playKey}`);

  return (
    <div
      className={classes.join(' ')}
      title={reach && !isLive ? `${reach.label} (${reach.team})` : undefined}
    >
      <span className="cell__text">{text}</span>
      {reach && !isLive && <span className="cell__badge">{reach.badge}</span>}
    </div>
  );
};

GridItem.propTypes = {
  text: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  type: PropTypes.oneOf(Object.values(ItemType)).isRequired,
  reach: PropTypes.object,
  isLive: PropTypes.bool,
  isWinner: PropTypes.bool,
};

export default GridItem;
