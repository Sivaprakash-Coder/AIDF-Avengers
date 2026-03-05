// src/app/features/runs/runs.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RunsService, ToastService } from '@core/services';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { AgentStatusCardComponent } from '@shared/components/agent-status-card/agent-status-card.component';

@Component({
  selector: 'air-runs',
  standalone: true,
  imports: [RouterLink, StatusBadgeComponent, AgentStatusCardComponent],
  template: `
    <div class="grid-2">

      <!-- RUN HISTORY TABLE -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">Run History</div>
          <button class="btn btn-primary btn-sm" (click)="triggerRun()">▶ Run Now</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Run ID</th><th>Started</th><th>Duration</th><th>Findings</th><th>Dupes</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              @for (run of runsService.runs(); track run.id) {
                <tr [class.selected-row]="selectedRunId === run.id" (click)="selectRun(run.id)">
                  <td class="mono run-id">{{ run.id }}</td>
                  <td class="mono">{{ formatTime(run.startedAt) }}</td>
                  <td class="mono">{{ formatDuration(run.durationMs) }}</td>
                  <td class="bold">{{ run.findingsTotal }}</td>
                  <td class="muted">{{ run.duplicatesRemoved }}</td>
                  <td><air-status-badge [category]="run.status" /></td>
                  <td>
                    <a class="btn btn-ghost btn-sm" [routerLink]="['/runs', run.id]">Detail</a>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <!-- ACTIVE RUN AGENTS + ERROR LOG -->
      <div>
        @if (runsService.activeRun(); as run) {
          <div class="card mb-16">
            <div class="card-header">
              <div>
                <div class="card-title">Active Run — {{ run.id }}</div>
                <div class="card-sub">{{ run.triggeredBy === 'manual' ? 'Manual trigger' : 'Scheduled' }}</div>
              </div>
              <air-status-badge [category]="run.status" />
            </div>
            <div class="card-body">
              <div class="agent-grid">
                @for (agent of run.agents; track agent.agentId) {
                  <air-agent-status-card [agent]="agent" />
                }
              </div>
            </div>
          </div>
        }

        <div class="card">
          <div class="card-header"><div class="card-title">Error Log</div></div>
          <div class="card-body">
            <div class="timeline">
              @for (log of errorLogs; track log.time) {
                <div class="tl-item">
                  <div class="tl-dot" [class]="log.dot"></div>
                  <div class="tl-time">{{ log.time }}</div>
                  <div class="tl-title">{{ log.title }}</div>
                  <div class="tl-body">{{ log.body }}</div>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: start; }
    .mb-16 { margin-bottom: 16px; }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 10px; overflow: hidden; }
    .card-header { padding: 16px 20px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; }
    .card-title { font-size: 13px; font-weight: 600; }
    .card-sub { font-size: 11px; color: var(--text3); margin-top: 2px; }
    .card-body { padding: 20px; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    th { font-size: 10px; font-family: var(--mono); color: var(--text3); letter-spacing: 1px; text-transform: uppercase; padding: 10px 14px; text-align: left; border-bottom: 1px solid var(--border); }
    td { font-size: 12px; padding: 11px 14px; border-bottom: 1px solid var(--border); vertical-align: middle; }
    tr:last-child td { border-bottom: none; }
    tr:hover td { background: rgba(255,255,255,.015); cursor: pointer; }
    .selected-row td { background: rgba(0,229,255,.04); }
    .run-id { font-size: 10px; color: var(--text3); }
    .mono { font-family: var(--mono); font-size: 11px; }
    .bold { font-weight: 700; }
    .muted { color: var(--text3); font-size: 11px; font-family: var(--mono); }
    .agent-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .timeline { position: relative; padding-left: 20px; }
    .timeline::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 1px; background: var(--border); }
    .tl-item { position: relative; padding-bottom: 18px; padding-left: 16px; }
    .tl-dot { position: absolute; left: -24px; top: 3px; width: 8px; height: 8px; border-radius: 50%; background: var(--accent); border: 2px solid var(--bg); box-shadow: 0 0 0 2px var(--accent); }
    .tl-dot.ok   { background: var(--accent3); box-shadow: 0 0 0 2px var(--accent3); }
    .tl-dot.warn { background: var(--warn);    box-shadow: 0 0 0 2px var(--warn); }
    .tl-dot.err  { background: var(--danger);  box-shadow: 0 0 0 2px var(--danger); }
    .tl-time { font-size: 10px; font-family: var(--mono); color: var(--text3); margin-bottom: 3px; }
    .tl-title { font-size: 12px; font-weight: 600; margin-bottom: 2px; }
    .tl-body { font-size: 11px; color: var(--text2); }
    .btn { font-size: 12px; font-weight: 600; padding: 7px 16px; border-radius: 6px; border: none; cursor: pointer; font-family: var(--sans); text-decoration: none; display: inline-flex; align-items: center; }
    .btn-primary { background: var(--accent); color: #000; }
    .btn-ghost { background: transparent; color: var(--text2); border: 1px solid var(--border2); }
    .btn-sm { padding: 5px 12px; font-size: 11px; }
  `]
})
export class RunsComponent implements OnInit {
  readonly runsService = inject(RunsService);
  private readonly toast = inject(ToastService);

  selectedRunId: string | null = null;

  readonly errorLogs = [
    { dot: 'warn', time: '06:28:01', title: 'HF rate limit hit',      body: 'huggingface.co · Retry queued (backoff 30s)' },
    { dot: 'ok',   time: '06:27:10', title: 'Agent #2 recovered',     body: 'PDF parsing fallback used for 2 URLs' },
    { dot: 'err',  time: '06:23:00', title: 'arXiv timeout (1 URL)',   body: 'cs.LG/2503.0077 · 504 · Skipped after 3 retries' },
  ];

  ngOnInit(): void { this.runsService.loadRuns(); }

  selectRun(id: string): void { this.selectedRunId = id; }

  triggerRun(): void {
    this.runsService.triggerRun().subscribe(() => this.toast.success('▶ Run triggered!'));
  }

  formatTime(iso: string): string {
    return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  formatDuration(ms?: number): string {
    if (!ms) return '—';
    const s = Math.floor(ms / 1000);
    return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`;
  }
}
