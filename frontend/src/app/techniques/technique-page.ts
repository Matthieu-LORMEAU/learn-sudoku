import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Technique } from '../api/models/technique';
import { I18n } from '../i18n/i18n';
import { EXAMPLES } from './examples';
import { TechniqueExample } from './technique-example';

/** One technique: its lesson and a real example to try. */
@Component({
  selector: 'app-technique-page',
  imports: [RouterLink, TechniqueExample],
  templateUrl: './technique-page.html',
  styleUrl: './technique-page.css',
})
export class TechniquePage {
  /** From the route's data. */
  readonly technique = input.required<Technique>();
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly lesson = computed(() => this.t().lessons[this.technique()]);
  protected readonly examples = computed(() => EXAMPLES[this.technique()] ?? []);
}
