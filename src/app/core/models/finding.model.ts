// src/app/core/models/finding.model.ts

export type FindingCategory =
  | 'model'
  | 'api'
  | 'benchmark'
  | 'research'
  | 'pricing'
  | 'safety'
  | 'tooling';

export type ConfidenceLevel = 'high' | 'medium' | 'low';

export interface Evidence {
  snippet: string;
  sourceUrl: string;
  publishedDate?: string;
}

export interface Finding {
  id: string;
  title: string;
  dateDetected: string;
  sourceUrl: string;
  publisher: string;
  category: FindingCategory;
  summaryShort: string;   // ≤ 60 words
  summaryLong: string;    // bullets + detail
  whyItMatters: string;
  evidence: Evidence[];
  confidence: number;     // 0–1
  tags: string[];
  entities: string[];     // company/model/dataset names
  diffHash: string;
  impactScore: ImpactScore;
  runId: string;
  agentId: string;
}

export interface ImpactScore {
  total: number;          // 0–1  weighted composite
  relevance: number;
  novelty: number;
  credibility: number;
  actionability: number;
}
