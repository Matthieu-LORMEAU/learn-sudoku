import { Component, inject } from '@angular/core';
import {
  MatAccordion,
  MatExpansionPanel,
  MatExpansionPanelContent,
  MatExpansionPanelHeader,
  MatExpansionPanelTitle,
} from '@angular/material/expansion';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EXAMPLES } from './examples';
import { I18n } from '../i18n/i18n';
import { LEVELS, TECHNIQUE_LEVELS, TECHNIQUES } from './lessons';
import { TechniqueExample } from './technique-example';

@Component({
  selector: 'app-techniques',
  imports: [
    MatAccordion,
    MatExpansionPanel,
    MatExpansionPanelContent,
    MatExpansionPanelHeader,
    MatExpansionPanelTitle,
    RouterLink,
    TechniqueExample,
  ],
  templateUrl: './techniques.html',
  styleUrl: './techniques.css',
})
export class Techniques {
  /** The technique a link points at (`/techniques#xWing`) starts open. */
  protected readonly open = inject(ActivatedRoute).snapshot.fragment;
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly levels = LEVELS.map((level) => ({
    level,
    techniques: TECHNIQUES.filter((id) => TECHNIQUE_LEVELS[id] === level).map((id) => ({
      id,
      examples: EXAMPLES[id] ?? [],
    })),
  }));
}
