import { Hint } from '../api/models/hint';

/** A real position where a technique is the easiest next step. */
export interface Example {
  givens: number[];
  values: number[];
  hint: Hint;
}
