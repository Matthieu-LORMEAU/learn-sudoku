import { Level } from '../api/models/level';
import { Technique } from '../api/models/technique';

export const LEVELS: readonly Level[] = ['easy', 'medium', 'hard', 'expert'];

/** The puzzle level that first needs each technique. */
export const TECHNIQUE_LEVELS: Record<Technique, Level> = {
  hiddenSingle: 'easy',
  nakedSingle: 'easy',
  pointingCandidates: 'medium',
  boxLineReduction: 'medium',
  nakedPair: 'medium',
  hiddenPair: 'medium',
  nakedTriple: 'hard',
  hiddenTriple: 'hard',
  xWing: 'hard',
  nakedQuad: 'hard',
  hiddenQuad: 'hard',
  xyWing: 'expert',
  swordfish: 'expert',
  jellyfish: 'expert',
};
