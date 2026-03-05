// src/app/features/findings/finding-detail/finding-detail.component.ts
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FindingsService } from '@core/services';
import { Finding } from '@core/models';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { ScoreRingComponent } from '@shared/components/score-ring/score-ring.component';

@Component({
  selector: 'air-finding-detail',
  standalone: true,
  imports: [RouterLink, StatusBadgeComponent, ScoreRingComponent],
  template: `
    <a class="back-link" routerLink="/findings">← Back to Findings</a>

    @if (finding(); as f) {
      <div class="detail-grid">

        <!-- LEFT: MAIN CONTENT -->
        <div>
          <div class="card mb-16">
            <div class="card-body">
              <div class="detail-header">
                <air-score-ring [score]="f.impactScore.total" />
                <div class="detail-meta">
                  <air-status-badge [category]="f.category" />
                  <span class="publisher">{{ f.publisher }}</span>
                  <span class="date">{{ f.dateDetected }}</span>
                </div>
              </div>
              <h1 class="detail-title">{{ f.title }}</h1>
              <a class="source-link" [href]="f.sourceUrl" target="_blank">{{ f.sourceUrl }}</a>
            </div>
          </div>

          <div class="card mb-16">
            <div class="card-header"><div class="card-title">Summary</div></div>
            <div class="card-body">
              <p class="body-text">{{ f.summaryShort }}</p>
              <pre class="long-summary">{{ f.summaryLong }}</pre>
            </div>
          </div>

          <div class="card mb-16">
            <div class="card-header"><div class="card-title">Why It Matters</div></div>
            <div class="card-body">
              <p class="body-text">{{ f.whyItMatters }}</p>
            </div>
          </div>

          <div class="card">
            <div class="card-header"><div class="card-title">Evidence</div></div>
            <div class="card-body">
              @for (ev of f.evidence; track ev.sourceUrl) {
                <div class="evidence-item">
                  <div class="evidence-snippet">"{{ ev.snippet }}"</div>
                  <a class="source-link" [href]="ev.sourceUrl" target="_blank">{{ ev.sourceUrl }}</a>
                </div>
              }
            </div>
          </div>
        </div>

        <!-- RIGHT: METADATA -->
        <div>
          <div class="card mb-16">
            <div class="card-header"><div class="card-title">Impact Score</div></div>
            <div class="card-body">
              @for (dim of scoreDims(f); track dim.label) {
                <div class="score-dim">
                  <div class="score-dim-label">{{ dim.label }}</div>
                  <div class="score-dim-bar">
                    <div class="score-dim-fill" [style.width.%]="dim.value * 100"></div>
                  </div>
                  <div class="score-dim-value">{{ (dim.value * 100).toFixed(0) }}</div>
                </div>
              }
              <div class="score-total">
                <span>Total</span>
                <span class="total-val">{{ (f.impactScore.total * 100).toFixed(0) }}</span>
              </div>
            </div>
          </div>

          <div class="card mb-16">
            <div class="card-header"><div class="card-title">Tags</div></div>
            <div class="card-body">
              <div class="tags-wrap">
                @for (tag of f.tags; track tag) {
                  <span class="tag tag-plain">{{ tag }}</span>
                }
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-header"><div class="card-title">Entities</div></div>
            <div class="card-body">
              <div class="tags-wrap">
                @for (entity of f.entities; track entity) {
                  <span class="tag tag-entity">{{ entity }}</span>
                }
              </div>
            </div>
          </div>
        </div>

      </div>
    } @else {
      <div class="loading">Loading…</div>
    }
  `,
  styles: [`
    .back-link { display: inline-block; color: var(--text3); font-size: 12px; text-decoration: none; margin-bottom: 20px; }
    .back-link:hover { color: var(--text); }
    .detail-grid { display: grid; grid-template-columns: 1fr 320px; gap: 16px; align-items: start; }
    .mb-16 { margin-bottom: 16px; }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 10px; overflow: hidden; }
    .card-header { padding: 16px 20px; border-bottom: 1px solid var(--border); }
    .card-title { font-size: 13px; font-weight: 600; }
    .card-body { padding: 20px; }
    .detail-header { display: flex; align-items: center; gap: 14px; margin-bottom: 12px; }
    .detail-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .publisher { font-size: 12px; font-weight: 600; color: var(--text2); }
    .date { font-size: 11px; color: var(--text3); font-family: var(--mono); }
    .detail-title { font-size: 18px; font-weight: 700; line-height: 1.4; letter-spacing: -.3px; margin-bottom: 10px; }
    .source-link { font-size: 11px; color: var(--accent); font-family: var(--mono); text-decoration: none; word-break: break-all; }
    .body-text { font-size: 13px; color: var(--text2); line-height: 1.7; margin-bottom: 12px; }
    .long-summary { font-size: 12px; color: var(--text2); line-height: 1.8; font-family: var(--sans); white-space: pre-wrap; background: var(--bg3); padding: 14px; border-radius: 7px; margin-top: 8px; }
    .evidence-item { padding: 12px; background: var(--bg3); border-radius: 7px; margin-bottom: 10px; }
    .evidence-snippet { font-size: 12px; color: var(--text2); font-style: italic; margin-bottom: 6px; }
    .score-dim { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
    .score-dim-label { width: 100px; font-size: 11px; color: var(--text3); font-family: var(--mono); }
    .score-dim-bar { flex: 1; background: var(--border); border-radius: 3px; height: 6px; overflow: hidden; }
    .score-dim-fill { height: 100%; background: linear-gradient(90deg, var(--accent2), var(--accent)); border-radius: 3px; }
    .score-dim-value { width: 28px; font-size: 11px; font-family: var(--mono); color: var(--text2); text-align: right; }
    .score-total { display: flex; justify-content: space-between; margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border); font-size: 12px; font-weight: 600; }
    .total-val { color: var(--accent); font-family: var(--mono); font-size: 18px; font-weight: 700; }
    .tags-wrap { display: flex; flex-wrap: wrap; gap: 6px; }
    .tag { font-size: 10px; padding: 3px 10px; border-radius: 20px; font-family: var(--mono); font-weight: 600; letter-spacing: .5px; }
    .tag-plain  { background: var(--bg3); color: var(--text3); border: 1px solid var(--border2); }
    .tag-entity { background: rgba(0,229,255,.08); color: var(--accent); border: 1px solid rgba(0,229,255,.2); }
    .loading { padding: 60px; text-align: center; color: var(--text3); }
  `]
})
export class FindingDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly findingsService = inject(FindingsService);
  readonly finding = signal<Finding | null>(null);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.findingsService.getFinding(id).subscribe(f => this.finding.set(f));
  }

  scoreDims(f: Finding) {
    return [
      { label: 'Relevance',     value: f.impactScore.relevance },
      { label: 'Novelty',       value: f.impactScore.novelty },
      { label: 'Credibility',   value: f.impactScore.credibility },
      { label: 'Actionability', value: f.impactScore.actionability },
    ];
  }
}
