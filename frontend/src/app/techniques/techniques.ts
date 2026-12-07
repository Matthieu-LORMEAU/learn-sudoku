import { Component, inject } from '@angular/core';
import {
  MatExpansionPanel,
  MatExpansionPanelHeader,
  MatExpansionPanelTitle,
} from '@angular/material/expansion';
import { RouterLink } from '@angular/router';
import { I18n } from '../i18n/i18n';
import { LEVELS, TECHNIQUE_LEVELS, TECHNIQUES, techniquePath } from './lessons';

/** Every technique by level, each with the idea behind it and a link to its page. */
@Component({
  selector: 'app-techniques',
  imports: [MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelTitle, RouterLink],
  templateUrl: './techniques.html',
  styleUrl: './techniques.css',
})
export class Techniques {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly levels = LEVELS.map((level) => ({
    level,
    techniques: TECHNIQUES.filter((id) => TECHNIQUE_LEVELS[id] === level),
  }));
  protected readonly techniquePath = techniquePath;
}
