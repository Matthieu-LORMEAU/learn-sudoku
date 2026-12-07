import { TitleCasePipe } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LESSONS, LEVELS } from './lessons';

@Component({
  selector: 'app-techniques',
  imports: [RouterLink, TitleCasePipe],
  templateUrl: './techniques.html',
  styleUrl: './techniques.css',
})
export class Techniques {
  protected readonly levels = LEVELS.map((level) => ({
    level,
    lessons: Object.values(LESSONS).filter((lesson) => lesson.level === level),
  }));
}
