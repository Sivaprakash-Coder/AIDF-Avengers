// src/app/core/models/run.model.ts

import { AgentId } from './source.model';

export type RunStatus = 'pending' | 'running' | 'completed' | 'failed' | 'partial';
export type AgentStatus = 'pending' | 'running' | 'completed' | 'failed' | 'warning';

export interface AgentRun {
  agentId: AgentId;
  agentName: string;
  status: AgentStatus;
  startedAt?: string;
  completedAt?: string;
  durationMs?: number;
  findingsCount: number;
  sourcesProcessed: number;
  sourcesTotal: number;
  errorCount: number;
  progressPercent: number;  // 0–100
  logs: RunLog[];
}

export interface RunLog {
  timestamp: string;
  level: 'info' | 'warn' | 'error';
  message: string;
  url?: string;
}

export interface Run {
  id: string;
  status: RunStatus;
  triggeredBy: 'scheduler' | 'manual';
  startedAt: string;
  completedAt?: string;
  durationMs?: number;
  agents: AgentRun[];
  findingsTotal: number;
  duplicatesRemoved: number;
  digestId?: string;
  errorSummary?: string;
}
