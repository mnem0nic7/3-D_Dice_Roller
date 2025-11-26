import { useState } from 'react';
import DiceScene from './components/DiceScene';
import DiceSelector from './components/DiceSelector';
import RollButton from './components/RollButton';
import ResultsDisplay from './components/ResultsDisplay';
import { DiceType, RollResult } from './types';
import './App.css';

function App() {
  const [selectedDice, setSelectedDice] = useState<DiceType[]>([]);
  const [rollTrigger, setRollTrigger] = useState(0);
  const [results, setResults] = useState<RollResult[]>([]);
  const [isRolling, setIsRolling] = useState(false);

  const handleAddDice = (diceType: DiceType) => {
    setSelectedDice([...selectedDice, diceType]);
  };

  const handleRemoveDice = (index: number) => {
    setSelectedDice(selectedDice.filter((_, i) => i !== index));
  };

  const handleClearAll = () => {
    setSelectedDice([]);
    setResults([]);
  };

  const handleRoll = () => {
    if (selectedDice.length === 0 || isRolling) return;

    setIsRolling(true);
    setResults([]);
    setRollTrigger(prev => prev + 1);

    // Reset rolling state after animation completes
    setTimeout(() => {
      setIsRolling(false);
    }, 3000);
  };

  const handleRollComplete = (newResults: RollResult[]) => {
    setResults(newResults);
  };

  return (
    <div className="app">
      <DiceScene
        selectedDice={selectedDice}
        rollTrigger={rollTrigger}
        onRollComplete={handleRollComplete}
      />

      <div className="ui-overlay">
        <header className="app-header">
          <h1>🎲 D&D Dice Roller</h1>
        </header>

        <DiceSelector
          selectedDice={selectedDice}
          onAddDice={handleAddDice}
          onRemoveDice={handleRemoveDice}
          onClearAll={handleClearAll}
        />

        <RollButton
          onClick={handleRoll}
          disabled={selectedDice.length === 0 || isRolling}
          isRolling={isRolling}
        />

        <ResultsDisplay results={results} />
      </div>
    </div>
  );
}

export default App;
