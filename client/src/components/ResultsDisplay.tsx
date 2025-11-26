import { RollResult } from '../types';
import './ResultsDisplay.css';

interface ResultsDisplayProps {
  results: RollResult[];
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ results }) => {
  if (results.length === 0) return null;

  const total = results.reduce((sum, result) => sum + result.value, 0);

  return (
    <div className="results-display">
      <div className="results-header">
        <h2>Results</h2>
        <div className="total">
          Total: <span className="total-value">{total}</span>
        </div>
      </div>
      <div className="results-list">
        {results.map((result, index) => (
          <div key={index} className="result-item">
            <span className="result-dice">{result.diceType.toUpperCase()}</span>
            <span className="result-value">{result.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ResultsDisplay;
