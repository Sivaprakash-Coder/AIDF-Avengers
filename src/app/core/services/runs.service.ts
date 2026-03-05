// src/app/core/services/runs.service.ts
import { Injectable, inject, signal } from '@angular/core';
import { Observable, of, interval, map, takeWhile, tap, switchMap } from 'rxjs';
import { ApiService } from './api.service';
import { Run, RunStatus } from '@core/models';

const MOCK_RUNS: Run[] = [
  {
    id: 'run_20250305_001', status: 'running', triggeredBy: 'scheduler',
    startedAt: '2025-03-05T14:30:01Z', findingsTotal: 47, duplicatesRemoved: 6,
    agents: [
      { agentId: 'competitor-watcher', agentName: 'Competitor Watcher', status: 'completed', startedAt: '2025-03-05T14:30:02Z', completedAt: '2025-03-05T14:31:14Z', durationMs: 72000, findingsCount: 18, sourcesProcessed: 9, sourcesTotal: 9, errorCount: 0, progressPercent: 100, logs: [{ timestamp: '2025-03-05T14:31:14Z', level: 'info', message: 'Completed: 18 findings from 9 sources' }] },
      { agentId: 'model-provider', agentName: 'Model Provider', status: 'completed', startedAt: '2025-03-05T14:30:02Z', completedAt: '2025-03-05T14:30:56Z', durationMs: 54000, findingsCount: 12, sourcesProcessed: 7, sourcesTotal: 7, errorCount: 0, progressPercent: 100, logs: [{ timestamp: '2025-03-05T14:30:56Z', level: 'info', message: 'Completed: 12 findings' }] },
      { agentId: 'research-scout', agentName: 'Research Scout', status: 'running', startedAt: '2025-03-05T14:30:02Z', findingsCount: 11, sourcesProcessed: 3, sourcesTotal: 4, errorCount: 1, progressPercent: 65, logs: [{ timestamp: '2025-03-05T14:31:00Z', level: 'warn', message: 'arXiv timeout on 1 URL — retrying' }] },
      { agentId: 'hf-benchmarks', agentName: 'HF Benchmarks', status: 'warning', startedAt: '2025-03-05T14:30:02Z', findingsCount: 6, sourcesProcessed: 1, sourcesTotal: 3, errorCount: 1, progressPercent: 40, logs: [{ timestamp: '2025-03-05T14:30:50Z', level: 'warn', message: 'Rate limit hit — backoff 30s' }] },
    ]
  },
  {
    id: 'run_20250304_001', status: 'completed', triggeredBy: 'scheduler',
    startedAt: '2025-03-04T14:30:00Z', completedAt: '2025-03-04T14:31:22Z', durationMs: 82000,
    findingsTotal: 35, duplicatesRemoved: 4, digestId: 'digest_20250304',
    agents: [
      { agentId: 'competitor-watcher', agentName: 'Competitor Watcher', status: 'completed', findingsCount: 14, sourcesProcessed: 9, sourcesTotal: 9, errorCount: 0, progressPercent: 100, logs: [] },
      { agentId: 'model-provider', agentName: 'Model Provider', status: 'completed', findingsCount: 10, sourcesProcessed: 7, sourcesTotal: 7, errorCount: 0, progressPercent: 100, logs: [] },
      { agentId: 'research-scout', agentName: 'Research Scout', status: 'completed', findingsCount: 8, sourcesProcessed: 4, sourcesTotal: 4, errorCount: 0, progressPercent: 100, logs: [] },
      { agentId: 'hf-benchmarks', agentName: 'HF Benchmarks', status: 'completed', findingsCount: 7, sourcesProcessed: 3, sourcesTotal: 3, errorCount: 0, progressPercent: 100, logs: [] },
    ]
  },
  {
    id: 'run_20250303_001', status: 'completed', triggeredBy: 'scheduler',
    startedAt: '2025-03-03T14:30:02Z', completedAt: '2025-03-03T14:31:50Z', durationMs: 108000,
    findingsTotal: 41, duplicatesRemoved: 7, digestId: 'digest_20250303',
    agents: [
      { agentId: 'competitor-watcher', agentName: 'Competitor Watcher', status: 'completed', findingsCount: 16, sourcesProcessed: 9, sourcesTotal: 9, errorCount: 0, progressPercent: 100, logs: [] },
      { agentId: 'model-provider', agentName: 'Model Provider', status: 'completed', findingsCount: 11, sourcesProcessed: 7, sourcesTotal: 7, errorCount: 0, progressPercent: 100, logs: [] },
      { agentId: 'research-scout', agentName: 'Research Scout', status: 'completed', findingsCount: 9, sourcesProcessed: 4, sourcesTotal: 4, errorCount: 0, progressPercent: 100, logs: [] },
      { agentId: 'hf-benchmarks', agentName: 'HF Benchmarks', status: 'completed', findingsCount: 5, sourcesProcessed: 3, sourcesTotal: 3, errorCount: 0, progressPercent: 100, logs: [] },
    ]
  },
];

@Injectable({ providedIn: 'root' })
export class RunsService {
  private readonly api = inject(ApiService);

  readonly runs = signal<Run[]>([]);
  readonly activeRun = signal<Run | null>(null);
  readonly loading = signal(false);

  loadRuns(): void {
    this.loading.set(true);
    setTimeout(() => {
      this.runs.set(MOCK_RUNS);
      this.activeRun.set(MOCK_RUNS[0]);
      this.loading.set(false);
    }, 200);
  }

  getRun(id: string): Observable<Run> {
    return of(MOCK_RUNS.find(r => r.id === id)!);
  }

  triggerRun(): Observable<Run> {
    const newRun: Run = {
      id: `run_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}_manual`,
      status: 'pending',
      triggeredBy: 'manual',
      startedAt: new Date().toISOString(),
      findingsTotal: 0,
      duplicatesRemoved: 0,
      agents: [
        { agentId: 'competitor-watcher', agentName: 'Competitor Watcher', status: 'pending', findingsCount: 0, sourcesProcessed: 0, sourcesTotal: 9, errorCount: 0, progressPercent: 0, logs: [] },
        { agentId: 'model-provider', agentName: 'Model Provider', status: 'pending', findingsCount: 0, sourcesProcessed: 0, sourcesTotal: 7, errorCount: 0, progressPercent: 0, logs: [] },
        { agentId: 'research-scout', agentName: 'Research Scout', status: 'pending', findingsCount: 0, sourcesProcessed: 0, sourcesTotal: 4, errorCount: 0, progressPercent: 0, logs: [] },
        { agentId: 'hf-benchmarks', agentName: 'HF Benchmarks', status: 'pending', findingsCount: 0, sourcesProcessed: 0, sourcesTotal: 3, errorCount: 0, progressPercent: 0, logs: [] },
      ]
    };
    // Production: return this.api.post<Run>('/runs/trigger', {})
    this.runs.update(r => [newRun, ...r]);
    this.activeRun.set(newRun);
    return of(newRun);
  }

  pollRunStatus(runId: string): Observable<Run> {
    // Production: poll GET /runs/:id every 5s until completed
    return interval(5000).pipe(
      switchMap(() => this.api.get<Run>(`/runs/${runId}`)),
      tap(run => this.activeRun.set(run)),
      takeWhile(run => run.status === 'running' || run.status === 'pending', true)
    );
  }
}
