import { TitleCasePipe } from '@angular/common';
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
import { LESSONS, LEVELS } from './lessons';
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
    TitleCasePipe,
  ],
  templateUrl: './techniques.html',
  styleUrl: './techniques.css',
})
export class Techniques {
  /** The technique a link points at (`/techniques#xWing`) starts open. */
  protected readonly open = inject(ActivatedRoute).snapshot.fragment;
  protected readonly levels = LEVELS.map((level) => ({
    level,
    techniques: Object.entries(LESSONS)
      .filter(([, lesson]) => lesson.level === level)
      .map(([id, lesson]) => ({ id, lesson, examples: EXAMPLES[id] ?? [] })),
  }));
}
