// src/app/core/models/dashboard.model.ts

export interface CategoryStat {
  label: string;
  category: string;
  count: number;
  color: string;
}

export interface DashboardStats {
  findingsToday: number;
  findingsDelta: number;
  activeSources: number;
  agentsHealthy: number;
  agentsTotal: number;
  avgImpactScore: number;
  impactScoreDelta: number;
}

export interface SparkPoint {
  date: string;
  count: number;
}

export interface DashboardData {
  stats: DashboardStats;
  categoryBreakdown: CategoryStat[];
  sparkline: SparkPoint[];
  lastRunId: string;
  lastRunAt: string;
}
