// src/app/shared/components/sparkline/sparkline.component.ts
import { Component, Input, computed, signal } from '@angular/core';
import { SparkPoint } from '@core/models';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'air-sparkline',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="sparkline">
      @for (bar of bars(); track $index) {
        <div class="spark-bar" [style.height.%]="bar.pct" [title]="bar.label"></div>
      }
    </div>
    @if (showLabels) {
      <div class="spark-labels">
        @for (point of points; track $index) {
          <span>{{ point.date | date:'MMM d' }}</span>
        }
      </div>
    }
  `,
  styles: [`
    .sparkline { display: flex; align-items: flex-end; gap: 2px; height: 60px; }
    .spark-bar { flex: 1; background: var(--accent); border-radius: 2px 2px 0 0; opacity: .7; transition: opacity .15s; min-width: 4px; }
    .spark-bar:hover { opacity: 1; }
    .spark-labels { display: flex; justify-content: space-between; font-size: 10px; color: var(--text3); font-family: var(--mono); margin-top: 6px; }
    .spark-labels span { flex: 1; text-align: center; }
  `]
})
export class SparklineComponent {
  @Input({ required: true }) set points(v: SparkPoint[]) { this._points.set(v); }
  get points(): SparkPoint[] { return this._points(); }
  @Input() showLabels = true;

  private readonly _points = signal<SparkPoint[]>([]);

  readonly bars = computed(() => {
    const pts = this._points();
    const max = Math.max(...pts.map(p => p.count), 1);
    return pts.map(p => ({ pct: Math.round(p.count / max * 100), label: `${p.date}: ${p.count}` }));
  });
}
