import './RollButton.css';

interface RollButtonProps {
  onClick: () => void;
  disabled: boolean;
  isRolling: boolean;
}

const RollButton: React.FC<RollButtonProps> = ({ onClick, disabled, isRolling }) => {
  return (
    <button
      className={`roll-button ${disabled ? 'disabled' : ''} ${isRolling ? 'rolling' : ''}`}
      onClick={onClick}
      disabled={disabled}
    >
      {isRolling ? (
        <>
          <span className="spinner">🎲</span>
          Rolling...
        </>
      ) : (
        <>
          🎲 Roll Dice
        </>
      )}
    </button>
  );
};

export default RollButton;
