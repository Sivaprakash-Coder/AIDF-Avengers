// src/app/core/models/source.model.ts

export type AgentId =
  | 'competitor-watcher'
  | 'model-provider'
  | 'research-scout'
  | 'hf-benchmarks';

export type SourceType = 'html' | 'rss' | 'api' | 'changelog' | 'pdf';
export type SourceStatus = 'active' | 'paused' | 'error' | 'warning';

export interface CrawlSelectors {
  mainContent?: string;   // CSS selector
  title?: string;
  date?: string;
  pagination?: string;
}

export interface Source {
  id: string;
  name: string;
  agentId: AgentId;
  url: string;
  rssFeed?: string;
  type: SourceType;
  keywords: string[];
  selectors?: CrawlSelectors;
  rateLimit: number;      // requests per minute
  crawlDepth: number;
  includePatterns: string[];
  excludePatterns: string[];
  status: SourceStatus;
  lastCrawledAt?: string;
  lastFindingAt?: string;
  totalFindings: number;
  errorMessage?: string;
}

export interface CreateSourceDto {
  name: string;
  agentId: AgentId;
  url: string;
  rssFeed?: string;
  type: SourceType;
  keywords: string[];
  rateLimit: number;
  crawlDepth: number;
}
