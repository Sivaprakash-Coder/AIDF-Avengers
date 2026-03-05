// src/app/features/runs/run-detail/run-detail.component.ts
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { RunsService } from '@core/services';
import { Run } from '@core/models';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { AgentStatusCardComponent } from '@shared/components/agent-status-card/agent-status-card.component';

@Component({
  selector: 'air-run-detail',
  standalone: true,
  imports: [RouterLink, StatusBadgeComponent, AgentStatusCardComponent],
  template: `
    <a class="back-link" routerLink="/runs">← Back to Runs</a>
    @if (run(); as r) {
      <div class="run-header">
        <div>
          <div class="run-id">{{ r.id }}</div>
          <div class="run-meta">{{ r.triggeredBy === 'manual' ? 'Manually triggered' : 'Scheduled' }} · Started {{ r.startedAt }}</div>
        </div>
        <air-status-badge [category]="r.status" />
      </div>

      <div class="summary-row">
        <div class="summary-stat"><div class="sl">Findings</div><div class="sv">{{ r.findingsTotal }}</div></div>
        <div class="summary-stat"><div class="sl">Duplicates Removed</div><div class="sv">{{ r.duplicatesRemoved }}</div></div>
        <div class="summary-stat"><div class="sl">Duration</div><div class="sv">{{ formatDuration(r.durationMs) }}</div></div>
        <div class="summary-stat"><div class="sl">Agents</div><div class="sv">{{ r.agents.length }}</div></div>
      </div>

      <div class="agent-grid mb-16">
        @for (agent of r.agents; track agent.agentId) {
          <air-agent-status-card [agent]="agent" />
        }
      </div>

      <!-- PER-AGENT LOGS -->
      @for (agent of r.agents; track agent.agentId) {
        @if (agent.logs.length > 0) {
          <div class="card mb-16">
            <div class="card-header">
              <div class="card-title">{{ agent.agentName }} — Logs</div>
              <air-status-badge [category]="agent.status" />
            </div>
            <div class="card-body">
              @for (log of agent.logs; track log.timestamp) {
                <div class="log-line" [class]="'log-' + log.level">
                  <span class="log-time">{{ log.timestamp }}</span>
                  <span class="log-level">{{ log.level.toUpperCase() }}</span>
                  <span class="log-msg">{{ log.message }}</span>
                  @if (log.url) { <span class="log-url">{{ log.url }}</span> }
                </div>
              }
            </div>
          </div>
        }
      }
    }
  `,
  styles: [`
    .back-link { display: inline-block; color: var(--text3); font-size: 12px; text-decoration: none; margin-bottom: 20px; }
    .run-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 20px; }
    .run-id { font-family: var(--mono); font-size: 15px; font-weight: 700; margin-bottom: 4px; }
    .run-meta { font-size: 12px; color: var(--text3); }
    .summary-row { display: grid; grid-template-columns: repeat(4,1fr); gap: 12px; margin-bottom: 20px; }
    .summary-stat { background: var(--card); border: 1px solid var(--border); border-radius: 8px; padding: 14px 16px; }
    .sl { font-size: 10px; color: var(--text3); font-family: var(--mono); letter-spacing: 1px; text-transform: uppercase; margin-bottom: 6px; }
    .sv { font-size: 22px; font-family: var(--mono); font-weight: 700; }
    .agent-grid { display: grid; grid-template-columns: repeat(2,1fr); gap: 12px; }
    .mb-16 { margin-bottom: 16px; }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 10px; overflow: hidden; }
    .card-header { padding: 14px 20px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; }
    .card-title { font-size: 13px; font-weight: 600; }
    .card-body { padding: 16px 20px; }
    .log-line { display: flex; gap: 12px; padding: 6px 0; border-bottom: 1px solid var(--border); font-family: var(--mono); font-size: 11px; align-items: baseline; }
    .log-line:last-child { border-bottom: none; }
    .log-time { color: var(--text3); white-space: nowrap; }
    .log-level { width: 40px; font-weight: 700; }
    .log-info  .log-level { color: var(--accent); }
    .log-warn  .log-level { color: var(--warn); }
    .log-error .log-level { color: var(--danger); }
    .log-msg { color: var(--text2); flex: 1; }
    .log-url { color: var(--text3); font-size: 10px; }
  `]
})
export class RunDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly runsService = inject(RunsService);
  readonly run = signal<Run | null>(null);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.runsService.getRun(id).subscribe(r => this.run.set(r));
  }

  formatDuration(ms?: number): string {
    if (!ms) return '—';
    const s = Math.floor(ms / 1000);
    return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`;
  }
}
