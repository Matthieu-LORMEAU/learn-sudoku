import { Component, input } from '@angular/core';
import { Hint } from '../api/models/hint';

/** What each colour on the board means, for the parts this hint has. */
@Component({
  selector: 'app-hint-legend',
  templateUrl: './hint-legend.html',
  styleUrl: './hint-legend.css',
})
export class HintLegend {
  readonly hint = input.required<Hint>();
}
