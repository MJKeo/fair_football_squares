import React, { useState } from 'react';
import NameInputScreen from './NameInputScreen';
import SquaresScreen from './SquaresScreen';
import GamePicker from './components/GamePicker';
import { createGridFromNames, emptyGrid } from './game/squares';

const Screen = {
  SETUP: 'setup',
  PICKER: 'picker',
  BOARD: 'board',
};

function App() {
  const [screen, setScreen] = useState(Screen.SETUP);
  const [grid, setGrid] = useState(emptyGrid);
  const [names, setNames] = useState([]);
  const [selectedGame, setSelectedGame] = useState(null);
  const [demoSpeed, setDemoSpeed] = useState(0);

  const handleCreateSquares = (namesArray) => {
    setNames(namesArray);
    setGrid(createGridFromNames(namesArray));
    setScreen(Screen.PICKER);
  };

  const handleSelectGame = (game, speed) => {
    setSelectedGame(game);
    setDemoSpeed(speed);
    setScreen(Screen.BOARD);
  };

  const handleStartOver = () => {
    setGrid(emptyGrid());
    setScreen(Screen.SETUP);
  };

  if (screen === Screen.PICKER) {
    return (
      <GamePicker
        onSelect={handleSelectGame}
        onBack={() => setScreen(Screen.SETUP)}
      />
    );
  }

  if (screen === Screen.BOARD) {
    return (
      <SquaresScreen
        data={grid}
        selectedGame={selectedGame}
        demoSpeed={demoSpeed}
        onStartOver={handleStartOver}
        onChangeGame={() => setScreen(Screen.PICKER)}
      />
    );
  }

  return (
    <NameInputScreen names2={names} onCreateSquares={handleCreateSquares} />
  );
}

export default App;
