import { DiceType, DICE_CONFIGS } from '../types';
import './DiceSelector.css';

interface DiceSelectorProps {
  selectedDice: DiceType[];
  onAddDice: (diceType: DiceType) => void;
  onRemoveDice: (index: number) => void;
  onClearAll: () => void;
}

const DiceSelector: React.FC<DiceSelectorProps> = ({
  selectedDice,
  onAddDice,
  onRemoveDice,
  onClearAll
}) => {
  const diceTypes: DiceType[] = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100'];

  return (
    <div className="dice-selector">
      <div className="dice-buttons">
        {diceTypes.map(diceType => (
          <button
            key={diceType}
            className="dice-button"
            style={{
              backgroundColor: DICE_CONFIGS[diceType].color,
              color: diceType === 'd20' ? '#000' : '#fff'
            }}
            onClick={() => onAddDice(diceType)}
          >
            {diceType.toUpperCase()}
          </button>
        ))}
      </div>

      {selectedDice.length > 0 && (
        <div className="selected-dice">
          <div className="selected-dice-header">
            <span>Selected ({selectedDice.length})</span>
            <button className="clear-button" onClick={onClearAll}>
              Clear All
            </button>
          </div>
          <div className="selected-dice-list">
            {selectedDice.map((diceType, index) => (
              <button
                key={index}
                className="selected-dice-chip"
                style={{ backgroundColor: DICE_CONFIGS[diceType].color }}
                onClick={() => onRemoveDice(index)}
              >
                {diceType.toUpperCase()}
                <span className="remove-icon">×</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DiceSelector;
