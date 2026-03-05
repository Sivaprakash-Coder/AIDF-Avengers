// src/app/features/findings/findings.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { FindingsService } from '@core/services';
import { FindingCardComponent } from '@shared/components/finding-card/finding-card.component';
import { FindingCategory } from '@core/models';

interface TabDef { label: string; category: FindingCategory | null; }

@Component({
  selector: 'air-findings',
  standalone: true,
  imports: [FindingCardComponent],
  template: `
    <!-- CATEGORY TABS -->
    <div class="tabs">
      @for (tab of tabs; track tab.label) {
        <div class="tab"
             [class.active]="activeTab === tab.category"
             (click)="setTab(tab.category)">
          {{ tab.label }}
        </div>
      }
    </div>

    <!-- FINDINGS LIST -->
    <div class="card">
      @if (findingsService.loading()) {
        <div class="empty-state">Loading findings…</div>
      } @else if (findingsService.filteredFindings().length === 0) {
        <div class="empty-state">No findings match the current filter.</div>
      } @else {
        @for (finding of findingsService.filteredFindings(); track finding.id) {
          <air-finding-card [finding]="finding" />
        }
      }
    </div>
  `,
  styles: [`
    .tabs { display: flex; gap: 2px; background: var(--bg3); border-radius: 8px; padding: 3px; margin-bottom: 20px; }
    .tab { flex: 1; text-align: center; padding: 7px 16px; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer; color: var(--text3); transition: all .15s; }
    .tab.active { background: var(--bg2); color: var(--text); box-shadow: 0 1px 4px rgba(0,0,0,.4); }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 10px; overflow: hidden; }
    .empty-state { padding: 48px; text-align: center; color: var(--text3); font-size: 13px; }
  `]
})
export class FindingsComponent implements OnInit {
  readonly findingsService = inject(FindingsService);
  activeTab: FindingCategory | null = null;

  readonly tabs: TabDef[] = [
    { label: 'All',        category: null },
    { label: 'Models',     category: 'model' },
    { label: 'APIs',       category: 'api' },
    { label: 'Benchmarks', category: 'benchmark' },
    { label: 'Research',   category: 'research' },
    { label: 'Pricing',    category: 'pricing' },
  ];

  ngOnInit(): void {
    this.findingsService.loadFindings();
  }

  setTab(category: FindingCategory | null): void {
    this.activeTab = category;
    this.findingsService.setFilter({ category: category ?? undefined });
  }
}
