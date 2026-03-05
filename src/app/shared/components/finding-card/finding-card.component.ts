// src/app/shared/components/finding-card/finding-card.component.ts
import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Finding } from '@core/models';
import { ScoreRingComponent } from '../score-ring/score-ring.component';
import { StatusBadgeComponent } from '../status-badge/status-badge.component';
import { RelativeTimePipe } from 'src/app/shared/pipes/relative-time.pipe';

@Component({
  selector: 'air-finding-card',
  standalone: true,
  imports: [RouterLink, ScoreRingComponent, StatusBadgeComponent,RelativeTimePipe],
  template: `
    <div class="finding-item" [routerLink]="['/findings', finding.id]">
      <air-score-ring [score]="finding.impactScore.total" />

      <div class="finding-body">
        <div class="finding-title">{{ finding.title }}</div>
        <div class="finding-meta">
          <air-status-badge [category]="finding.category" />
           <span class="finding-source">{{ finding.publisher }} · {{ finding.dateDetected | relativeTime }}</span>
        </div>
        <div class="finding-summary">{{ finding.summaryShort }}</div>
        <div class="score-bar-wrap">
          <div class="score-bar-track">
            <div class="score-bar-fill" [style.width.%]="finding.impactScore.total * 100"></div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .finding-item {
      padding: 14px 16px; border-bottom: 1px solid var(--border);
      transition: background .15s; cursor: pointer; display: flex; gap: 14px;
      text-decoration: none; color: inherit;
    }
    .finding-item:last-child { border-bottom: none; }
    .finding-item:hover { background: rgba(255,255,255,.02); }
    .finding-body { flex: 1; min-width: 0; }
    .finding-title { font-size: 13px; font-weight: 600; margin-bottom: 4px; line-height: 1.4; }
    .finding-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 4px; }
    .finding-source { font-size: 11px; color: var(--text3); font-family: var(--mono); }
    .finding-summary { font-size: 12px; color: var(--text2); line-height: 1.6; }
    .score-bar-wrap { margin-top: 6px; }
    .score-bar-track { background: var(--border); border-radius: 3px; height: 3px; }
    .score-bar-fill { height: 3px; border-radius: 3px; background: linear-gradient(90deg, var(--accent2), var(--accent)); }
  `]
})
export class FindingCardComponent {
  @Input({ required: true }) finding!: Finding;
}
