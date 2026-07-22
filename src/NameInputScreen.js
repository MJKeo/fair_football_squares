import React, { useState } from 'react';
import PropTypes from 'prop-types';
import './NameInputScreen.css';
import { computeHatCount, TOTAL_SQUARES } from './game/squares';

const NameInputScreen = ({ names2, onCreateSquares }) => {
  const [name, setName] = useState('');
  const [names, setNames] = useState(names2);
  const [notice, setNotice] = useState('');

  const handleAddName = () => {
    const trimmed = name.trim();
    if (trimmed === '') return;

    if (names.includes(trimmed)) {
      setNotice(`${trimmed} is already on the list.`);
      return;
    }

    setNames((prevNames) => [...prevNames, trimmed]);
    setName('');
    setNotice('');
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault();
      handleAddName();
    }
  };

  const handleRemoveName = (index) => {
    setNames((prevNames) => prevNames.filter((_, i) => i !== index));
    setNotice('');
  };

  const wildCards = computeHatCount(names.length);
  const perPlayer = names.length
    ? Math.floor((TOTAL_SQUARES - wildCards) / names.length)
    : 0;

  return (
    <div className="setup">
      <div className="setup__card">
        <header className="setup__header">
          <span className="eyebrow">Football Squares</span>
          <h1 className="setup__title">Who&rsquo;s playing?</h1>
          <p className="setup__sub">
            Squares are dealt best-first in rounds, so everyone gets a fair mix
            of the good numbers and the dead ones.
          </p>
        </header>

        <div className="setup__input-row">
          <input
            type="text"
            className="setup__input"
            placeholder="Add a player"
            value={name}
            autoFocus
            onChange={(e) => setName(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button
            className="btn btn--primary"
            onClick={handleAddName}
            disabled={name.trim() === ''}
          >
            Add
          </button>
        </div>

        {notice && <p className="setup__notice">{notice}</p>}

        {names.length > 0 && (
          <div className="setup__stats">
            <div className="stat">
              <span className="stat__value">{names.length}</span>
              <span className="stat__label">players</span>
            </div>
            <div className="stat">
              <span className="stat__value">{perPlayer}</span>
              <span className="stat__label">squares each</span>
            </div>
            <div className="stat">
              <span className="stat__value">{wildCards}</span>
              <span className="stat__label">wild</span>
            </div>
          </div>
        )}

        <div className="setup__names">
          {names.length === 0 ? (
            <p className="setup__empty">
              No players yet — type a name and hit Enter.
            </p>
          ) : (
            names.map((n, index) => (
              <div className="chip" key={`${n}-${index}`}>
                <span className="chip__name">{n}</span>
                <button
                  className="chip__remove"
                  onClick={() => handleRemoveName(index)}
                  aria-label={`Remove ${n}`}
                >
                  ×
                </button>
              </div>
            ))
          )}
        </div>

        <button
          className="btn btn--go"
          onClick={() => onCreateSquares(names)}
          disabled={names.length === 0}
        >
          Create Squares
        </button>
      </div>
    </div>
  );
};

NameInputScreen.propTypes = {
  names2: PropTypes.arrayOf(PropTypes.string),
  onCreateSquares: PropTypes.func.isRequired,
};

NameInputScreen.defaultProps = {
  names2: [],
};

export default NameInputScreen;
