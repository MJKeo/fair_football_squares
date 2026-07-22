import React from 'react';
import PropTypes from 'prop-types';
import './SquaresScreen.css';
import Grid from './Grid';
import Scorebug from './components/Scorebug';
import Legend from './components/Legend';
import WinnersBar from './components/WinnersBar';
import useGameFeed from './game/useGameFeed';
import useQuarterResults from './game/useQuarterResults';

const SquaresScreen = ({ data, selectedGame, demoSpeed, onStartOver, onChangeGame }) => {
  const { game, loading } = useGameFeed(selectedGame, demoSpeed);
  const results = useQuarterResults(game, data);

  if (loading || !game) {
    return <div className="board-screen__loading">Loading the game…</div>;
  }

  const showLive = game.state !== 'pre';

  return (
    <div className="board-screen">
      <div className="board-screen__inner">
        <Scorebug game={game} />

        {demoSpeed > 0 && (
          <div className="demo-banner">
            Replaying a finished game at {demoSpeed}× so you can see the board
            work out of season.
          </div>
        )}

        <div className="board-screen__board">
          <Grid
            data={data}
            home={game.home}
            away={game.away}
            homeScore={game.home.score}
            awayScore={game.away.score}
            showLive={showLive}
            winners={results}
          />
          <Legend />
        </div>

        <WinnersBar results={results} home={game.home} away={game.away} />

        <div className="board-screen__actions">
          <button className="btn btn--ghost" onClick={onChangeGame}>
            Change game
          </button>
          <button className="btn btn--ghost" onClick={onStartOver}>
            Start Over
          </button>
        </div>
      </div>
    </div>
  );
};

SquaresScreen.propTypes = {
  data: PropTypes.arrayOf(PropTypes.arrayOf(PropTypes.string).isRequired)
    .isRequired,
  selectedGame: PropTypes.object.isRequired,
  demoSpeed: PropTypes.number,
  onStartOver: PropTypes.func.isRequired,
  onChangeGame: PropTypes.func.isRequired,
};

SquaresScreen.defaultProps = {
  demoSpeed: 0,
};

export default SquaresScreen;
