// src/app/features/dashboard/dashboard.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { DashboardService, FindingsService, RunsService, ToastService } from '@core/services';
import { FindingCardComponent } from '@shared/components/finding-card/finding-card.component';
import { StatCardComponent } from '@shared/components/stat-card/stat-card.component';
import { AgentStatusCardComponent } from '@shared/components/agent-status-card/agent-status-card.component';
import { SparklineComponent } from '@shared/components/sparkline/sparkline.component';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';

@Component({
  selector: 'air-dashboard',
  standalone: true,
  imports: [
    FindingCardComponent, StatCardComponent,
    AgentStatusCardComponent, SparklineComponent, StatusBadgeComponent,
  ],
  template: `
    <!-- STATS ROW -->
    <div class="stats-grid">
      @if (dashService.dashboardData(); as data) {
        <air-stat-card
          label="Findings Today"
          [value]="data.stats.findingsToday"
          [delta]="'↑ ' + data.stats.findingsDelta + ' vs yesterday'"
          accentColor="var(--accent)" />
        <air-stat-card
          label="Active Sources"
          [value]="data.stats.activeSources"
          delta="3 added this week"
          accentColor="#a78bfa" />
        <air-stat-card
          label="Agents OK"
          [value]="data.stats.agentsHealthy + '/' + data.stats.agentsTotal"
          delta="1 warning"
          accentColor="var(--accent3)"
          [isNegative]="data.stats.agentsHealthy < data.stats.agentsTotal" />
        <air-stat-card
          label="Avg Impact Score"
          [value]="data.stats.avgImpactScore.toFixed(2)"
          [delta]="'↑ ' + data.stats.impactScoreDelta.toFixed(2) + ' vs avg'"
          accentColor="var(--warn)" />
      }
    </div>

    <!-- AGENTS + CATEGORIES -->
    <div class="grid-2 mb-16">

      <!-- AGENT STATUS -->
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Agent Status</div>
            <div class="card-sub">Current run pipeline</div>
          </div>
          @if (runsService.activeRun(); as run) {
            <air-status-badge [category]="run.status" />
          }
        </div>
        <div class="card-body">
          <div class="agent-grid">
            @for (agent of runsService.activeRun()?.agents ?? []; track agent.agentId) {
              <air-agent-status-card [agent]="agent" />
            }
          </div>
        </div>
      </div>

      <!-- CATEGORY CHART -->
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Findings by Category</div>
            <div class="card-sub">Today's distribution</div>
          </div>
        </div>
        <div class="card-body">
          @if (dashService.dashboardData(); as data) {
            @for (cat of data.categoryBreakdown; track cat.category) {
              <div class="cat-row">
                <div class="cat-label">{{ cat.label }}</div>
                <div class="cat-bar-track">
                  <div class="cat-bar-fill"
                       [style.width.%]="cat.count / totalFindings * 100"
                       [style.background]="cat.color">
                  </div>
                </div>
                <div class="cat-count">{{ cat.count }}</div>
              </div>
            }
          }
        </div>
      </div>
    </div>

    <!-- TOP FINDINGS -->
    <div class="card mb-16">
      <div class="card-header">
        <div>
          <div class="card-title">Top Findings — Today</div>
          <div class="card-sub">Ranked by impact score</div>
        </div>
        <a class="btn btn-ghost btn-sm" routerLink="/findings">View all →</a>
      </div>
      @for (finding of findingsService.topFindings(); track finding.id) {
        <air-finding-card [finding]="finding" />
      }
    </div>

    <!-- TIMELINE + TREND -->
    <div class="grid-2">
      <div class="card">
        <div class="card-header"><div class="card-title">Run Timeline</div></div>
        <div class="card-body">
          <div class="timeline">
            @for (event of timelineEvents; track event.time) {
              <div class="tl-item">
                <div class="tl-dot" [class]="event.dot"></div>
                <div class="tl-time">{{ event.time }}</div>
                <div class="tl-title">{{ event.title }}</div>
                <div class="tl-body">{{ event.body }}</div>
              </div>
            }
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><div class="card-title">7-Day Findings Trend</div></div>
        <div class="card-body">
          @if (dashService.dashboardData(); as data) {
            <air-sparkline [points]="data.sparkline" />
            <div class="trend-summary">
              <div class="trend-stat">
                <div class="trend-label">AVG/DAY</div>
                <div class="trend-value">{{ avgFindings }}</div>
              </div>
              <div class="trend-stat">
                <div class="trend-label">PEAK</div>
                <div class="trend-value accent">{{ peakFindings }}</div>
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .stats-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 16px; margin-bottom: 24px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .mb-16 { margin-bottom: 16px; }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 10px; overflow: hidden; }
    .card-header { padding: 16px 20px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; }
    .card-title { font-size: 13px; font-weight: 600; }
    .card-sub { font-size: 11px; color: var(--text3); margin-top: 2px; }
    .card-body { padding: 20px; }
    .agent-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .cat-row { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
    .cat-label { width: 80px; font-size: 11px; color: var(--text2); font-weight: 500; }
    .cat-bar-track { flex: 1; background: var(--border); border-radius: 3px; height: 6px; overflow: hidden; }
    .cat-bar-fill { height: 100%; border-radius: 3px; transition: width .5s; }
    .cat-count { width: 24px; font-size: 11px; font-family: var(--mono); color: var(--text2); text-align: right; }
    .timeline { position: relative; padding-left: 20px; }
    .timeline::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 1px; background: var(--border); }
    .tl-item { position: relative; padding-bottom: 20px; padding-left: 16px; }
    .tl-dot { position: absolute; left: -24px; top: 3px; width: 8px; height: 8px; border-radius: 50%; background: var(--accent); border: 2px solid var(--bg); box-shadow: 0 0 0 2px var(--accent); }
    .tl-dot.ok   { background: var(--accent3); box-shadow: 0 0 0 2px var(--accent3); }
    .tl-dot.warn { background: var(--warn);    box-shadow: 0 0 0 2px var(--warn); }
    .tl-dot.err  { background: var(--danger);  box-shadow: 0 0 0 2px var(--danger); }
    .tl-time { font-size: 10px; font-family: var(--mono); color: var(--text3); margin-bottom: 3px; }
    .tl-title { font-size: 12px; font-weight: 600; margin-bottom: 2px; }
    .tl-body { font-size: 11px; color: var(--text2); }
    .trend-summary { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 16px; }
    .trend-stat { background: var(--bg3); border-radius: 7px; padding: 10px; }
    .trend-label { font-size: 10px; color: var(--text3); font-family: var(--mono); }
    .trend-value { font-size: 20px; font-family: var(--mono); font-weight: 700; color: var(--text); }
    .trend-value.accent { color: var(--accent); }
    .btn { font-size: 12px; font-weight: 600; padding: 7px 16px; border-radius: 6px; border: none; cursor: pointer; font-family: var(--sans); text-decoration: none; display: inline-flex; align-items: center; }
    .btn-ghost { background: transparent; color: var(--text2); border: 1px solid var(--border2); }
    .btn-ghost:hover { color: var(--text); }
    .btn-sm { padding: 5px 12px; font-size: 11px; }
  `]
})
export class DashboardComponent implements OnInit {
  readonly dashService     = inject(DashboardService);
  readonly findingsService = inject(FindingsService);
  readonly runsService     = inject(RunsService);

  readonly timelineEvents = [
    { dot: 'ok',   time: '06:31:02 PT', title: 'Digest email sent',    body: '47 findings compiled · PDF attached · 3 recipients' },
    { dot: '',     time: '06:29:44 PT', title: 'Digest compiled',       body: 'Dedup removed 6 duplicates · Impact ranking applied' },
    { dot: 'ok',   time: '06:27:10 PT', title: 'Agent #2 complete',     body: '12 findings from model provider sources' },
    { dot: 'ok',   time: '06:23:55 PT', title: 'Agent #1 complete',     body: '18 findings from competitor sources' },
    { dot: '',     time: '06:30:01 PT', title: 'Run initiated',         body: 'Run ID: run_20250305_001 · All 5 agents spawned' },
  ];

  get totalFindings(): number {
    return this.dashService.dashboardData()?.categoryBreakdown.reduce((a, c) => a + c.count, 0) ?? 1;
  }
  get avgFindings(): number {
    const s = this.dashService.dashboardData()?.sparkline ?? [];
    return s.length ? Math.round(s.reduce((a, p) => a + p.count, 0) / s.length) : 0;
  }
  get peakFindings(): number {
    return Math.max(...(this.dashService.dashboardData()?.sparkline.map(p => p.count) ?? [0]));
  }

  ngOnInit(): void {
    this.dashService.loadDashboard();
    this.findingsService.loadFindings();
    this.runsService.loadRuns();
  }
}
