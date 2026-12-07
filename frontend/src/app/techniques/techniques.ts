import { Component, inject } from '@angular/core';
import {
  MatAccordion,
  MatExpansionPanel,
  MatExpansionPanelContent,
  MatExpansionPanelHeader,
  MatExpansionPanelTitle,
} from '@angular/material/expansion';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Technique } from '../api/models/technique';
import { EXAMPLES } from './examples';
import { I18n } from '../i18n/i18n';
import { LEVELS, TECHNIQUE_LEVELS } from './lessons';
import { TechniqueExample } from './technique-example';

const TECHNIQUES = Object.keys(TECHNIQUE_LEVELS).filter(isTechnique);

function isTechnique(id: string): id is Technique {
  return id in TECHNIQUE_LEVELS;
}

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
  protected readonly t = inject(I18n).t;
  protected readonly levels = LEVELS.map((level) => ({
    level,
    techniques: TECHNIQUES.filter((id) => TECHNIQUE_LEVELS[id] === level).map((id) => ({
      id,
      examples: EXAMPLES[id] ?? [],
    })),
  }));
}
