// src/app/shared/components/score-ring/score-ring.component.ts
import { Component, Input, computed, signal } from '@angular/core';

@Component({
  selector: 'air-score-ring',
  standalone: true,
  template: `
    <div class="score-ring" [style.--c]="color()">
      {{ pct() }}
    </div>
  `,
  styles: [`
    .score-ring {
      width: 36px; height: 36px; flex-shrink: 0; border-radius: 50%;
      border: 2px solid var(--c, var(--accent)); display: flex; align-items: center;
      justify-content: center; font-family: var(--mono); font-size: 10px;
      font-weight: 700; color: var(--c, var(--accent));
    }
  `]
})
export class ScoreRingComponent {
  @Input({ required: true }) set score(v: number) { this._score.set(v); }
  private readonly _score = signal(0);
  readonly pct = computed(() => Math.round(this._score() * 100));
  readonly color = computed(() => {
    const s = this._score();
    if (s >= .9) return 'var(--accent3)';
    if (s >= .75) return 'var(--accent)';
    if (s >= .6)  return 'var(--warn)';
    return 'var(--danger)';
  });
}
