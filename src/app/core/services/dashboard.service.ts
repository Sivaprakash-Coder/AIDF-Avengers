// src/app/core/services/dashboard.service.ts
import { Injectable, inject, signal } from '@angular/core';
import { ApiService } from './api.service';
import { DashboardData } from '@core/models';

const MOCK_DASHBOARD: DashboardData = {
  stats: {
    findingsToday: 47, findingsDelta: 12,
    activeSources: 24,
    agentsHealthy: 4, agentsTotal: 5,
    avgImpactScore: 0.82, impactScoreDelta: 0.06,
  },
  categoryBreakdown: [
    { label: 'Models',     category: 'model',     count: 14, color: '#a78bfa' },
    { label: 'APIs',       category: 'api',       count: 11, color: '#00e5ff' },
    { label: 'Benchmarks', category: 'benchmark', count:  9, color: '#10b981' },
    { label: 'Research',   category: 'research',  count:  8, color: '#f59e0b' },
    { label: 'Pricing',    category: 'pricing',   count:  5, color: '#f87171' },
  ],
  sparkline: [
    { date: '2025-02-27', count: 31 },
    { date: '2025-02-28', count: 38 },
    { date: '2025-03-01', count: 29 },
    { date: '2025-03-02', count: 41 },
    { date: '2025-03-03', count: 35 },
    { date: '2025-03-04', count: 38 },
    { date: '2025-03-05', count: 47 },
  ],
  lastRunId: 'run_20250305_001',
  lastRunAt: '2025-03-05T14:31:02Z',
};

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly api = inject(ApiService);

  readonly dashboardData = signal<DashboardData | null>(null);
  readonly loading = signal(false);

  loadDashboard(): void {
    this.loading.set(true);
    // Production: this.api.get<DashboardData>('/dashboard').subscribe(...)
    setTimeout(() => {
      this.dashboardData.set(MOCK_DASHBOARD);
      this.loading.set(false);
    }, 200);
  }
}
