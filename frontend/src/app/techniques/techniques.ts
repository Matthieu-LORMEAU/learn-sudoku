import { TitleCasePipe } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Level } from '../api/models/level';
import { LESSONS, Lesson } from './lessons';

@Component({
  selector: 'app-techniques',
  imports: [RouterLink, TitleCasePipe],
  templateUrl: './techniques.html',
  styleUrl: './techniques.css',
})
export class Techniques {
  protected readonly levels: { level: Level; lessons: Lesson[] }[] = (
    ['easy', 'medium', 'hard', 'expert'] satisfies Level[]
  ).map((level) => ({
    level,
    lessons: Object.values(LESSONS).filter((lesson) => lesson.level === level),
  }));
}
