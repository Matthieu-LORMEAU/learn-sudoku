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

export const TECHNIQUES = Object.keys(TECHNIQUE_LEVELS).filter(isTechnique);

function isTechnique(id: string): id is Technique {
  return id in TECHNIQUE_LEVELS;
}

/** The English path of a technique's page: xyWing → /techniques/xy-wing. */
export const techniquePath = (id: Technique): string =>
  `/techniques/${id.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
