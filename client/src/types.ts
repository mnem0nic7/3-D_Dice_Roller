export type DiceType = 'd4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20' | 'd100';

export interface DiceConfig {
  type: DiceType;
  sides: number;
  color: string;
  geometry: 'tetrahedron' | 'box' | 'octahedron' | 'decahedron' | 'dodecahedron' | 'icosahedron';
}

export interface RollResult {
  diceType: DiceType;
  value: number;
}

export const DICE_CONFIGS: Record<DiceType, DiceConfig> = {
  d4: { type: 'd4', sides: 4, color: '#ff6b6b', geometry: 'tetrahedron' },
  d6: { type: 'd6', sides: 6, color: '#4ecdc4', geometry: 'box' },
  d8: { type: 'd8', sides: 8, color: '#45b7d1', geometry: 'octahedron' },
  d10: { type: 'd10', sides: 10, color: '#96ceb4', geometry: 'decahedron' },
  d12: { type: 'd12', sides: 12, color: '#ffeaa7', geometry: 'dodecahedron' },
  d20: { type: 'd20', sides: 20, color: '#dfe6e9', geometry: 'icosahedron' },
  d100: { type: 'd100', sides: 10, color: '#a29bfe', geometry: 'decahedron' }
};
