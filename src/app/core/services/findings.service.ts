// src/app/core/services/findings.service.ts
import { Injectable, inject, signal, computed } from '@angular/core';
import { Observable, tap, of } from 'rxjs';
import { ApiService, PaginatedResponse } from './api.service';
import { Finding, FindingCategory } from '@core/models';

export interface FindingsFilter {
  category?: FindingCategory;
  search?: string;
  runId?: string;
  minScore?: number;
  page?: number;
  pageSize?: number;
}

// ── Mock data (replace API calls with real backend) ──────────────────────────
const MOCK_FINDINGS: Finding[] = [
  {
    id: 'f001', title: 'GPT-5 API launches with 1M token context and tool-use by default',
    dateDetected: new Date().toISOString(), sourceUrl: 'https://openai.com/blog/gpt-5',
    publisher: 'OpenAI', category: 'model', runId: 'run_20250305_001', agentId: 'model-provider',
    summaryShort: 'GPT-5 is GA with 1M context, native tool use, multimodal input. $15/M input tokens.',
    summaryLong: '- 1M token context window\n- Native tool use enabled by default\n- Multimodal: text, image, audio\n- Pricing: $15/M input, $60/M output',
    whyItMatters: 'Directly competitive with Gemini 1.5 Pro on context length. Pricing above Claude 3.5 Sonnet.',
    evidence: [{ snippet: 'GPT-5 is now generally available...', sourceUrl: 'https://openai.com/blog/gpt-5' }],
    confidence: 0.97, tags: ['gpt-5', 'openai', 'ga', 'context-window'],
    entities: ['OpenAI', 'GPT-5'], diffHash: 'abc123',
    impactScore: { total: 0.97, relevance: 0.98, novelty: 0.99, credibility: 0.95, actionability: 0.96 }
  },
  {
    id: 'f002', title: 'Gemini 2.0 Flash matches GPT-4o on MMLU while cutting inference cost 40%',
    dateDetected: new Date().toISOString(), sourceUrl: 'https://deepmind.google/research',
    publisher: 'Google DeepMind', category: 'benchmark', runId: 'run_20250305_001', agentId: 'competitor-watcher',
    summaryShort: 'Flash 2.0 achieves 89.1% MMLU. Cost cut 40% vs Flash 1.5. Announced at Google Cloud Next.',
    summaryLong: '- MMLU: 89.1% (matches GPT-4o)\n- 40% cost reduction vs predecessor\n- Available via Vertex AI\n- Latency: 200ms avg first token',
    whyItMatters: 'Price-performance improvement means Gemini Flash becomes a viable default for high-volume tasks.',
    evidence: [{ snippet: 'Flash 2.0 achieves 89.1 on MMLU benchmark...', sourceUrl: 'https://deepmind.google' }],
    confidence: 0.94, tags: ['gemini', 'flash', 'mmlu', 'cost'],
    entities: ['Google', 'Gemini 2.0 Flash'], diffHash: 'def456',
    impactScore: { total: 0.94, relevance: 0.95, novelty: 0.92, credibility: 0.94, actionability: 0.93 }
  },
  {
    id: 'f003', title: 'Anthropic raises API rate limits for Claude 3.7 Sonnet — Tier 3 users 3× throughput',
    dateDetected: new Date().toISOString(), sourceUrl: 'https://docs.anthropic.com/changelog',
    publisher: 'Anthropic', category: 'api', runId: 'run_20250305_001', agentId: 'model-provider',
    summaryShort: 'Tier 3 raised to 150k TPM. Extended thinking now available in streaming mode.',
    summaryLong: '- Tier 3: 150k TPM (was 50k)\n- Extended thinking: streaming support added\n- Batch API: 75% discount maintained\n- No pricing changes',
    whyItMatters: 'Removes throughput bottleneck for high-volume production workloads on Claude 3.7.',
    evidence: [{ snippet: 'Rate limits for Tier 3 API users...', sourceUrl: 'https://docs.anthropic.com' }],
    confidence: 0.91, tags: ['anthropic', 'rate-limit', 'streaming', 'claude-3.7'],
    entities: ['Anthropic', 'Claude 3.7 Sonnet'], diffHash: 'ghi789',
    impactScore: { total: 0.91, relevance: 0.93, novelty: 0.88, credibility: 0.95, actionability: 0.90 }
  },
  {
    id: 'f004', title: '"Scaling Laws Revisited" — Meta FAIR paper challenges linear compute assumptions',
    dateDetected: new Date().toISOString(), sourceUrl: 'https://arxiv.org/abs/2503.0088',
    publisher: 'Meta FAIR', category: 'research', runId: 'run_20250305_001', agentId: 'research-scout',
    summaryShort: 'Diminishing returns begin earlier than Chinchilla predicts. Revised power-law fits on 120 runs.',
    summaryLong: '- 120 training runs analyzed\n- Revised Chinchilla scaling coefficients\n- Recommends earlier data mixing strategies\n- Open-source: checkpoints released',
    whyItMatters: 'If correct, reframes compute budget allocation decisions — more data-efficient training possible.',
    evidence: [{ snippet: 'Our results suggest that the optimal compute...', sourceUrl: 'https://arxiv.org/abs/2503.0088' }],
    confidence: 0.88, tags: ['scaling-laws', 'chinchilla', 'meta', 'training'],
    entities: ['Meta FAIR', 'Chinchilla'], diffHash: 'jkl012',
    impactScore: { total: 0.88, relevance: 0.90, novelty: 0.91, credibility: 0.85, actionability: 0.84 }
  },
  {
    id: 'f005', title: 'Mistral releases Codestral 2.0 — 32B code model with FIM and repo-level context',
    dateDetected: new Date().toISOString(), sourceUrl: 'https://mistral.ai/news/codestral-2',
    publisher: 'Mistral AI', category: 'model', runId: 'run_20250305_001', agentId: 'competitor-watcher',
    summaryShort: 'Codestral 2.0 supports FIM and repo-level instructions. +4.2pts over DeepSeek-Coder-V2 on HumanEval+.',
    summaryLong: '- Fill-in-middle (FIM) support\n- Repo-level context instructions\n- HumanEval+: 84.2% (+4.2 vs DeepSeek-Coder-V2)\n- Apache 2.0 license',
    whyItMatters: 'Strong open-weight coding model that could displace DeepSeek-Coder in enterprise pipelines.',
    evidence: [{ snippet: 'Codestral 2.0 outperforms prior SOTA...', sourceUrl: 'https://mistral.ai/news' }],
    confidence: 0.85, tags: ['codestral', 'mistral', 'code', 'fim'],
    entities: ['Mistral AI', 'Codestral 2.0'], diffHash: 'mno345',
    impactScore: { total: 0.85, relevance: 0.87, novelty: 0.86, credibility: 0.83, actionability: 0.84 }
  },
  {
    id: 'f006', title: 'OpenAI cuts embedding pricing by 50% — text-embedding-3-large now $0.06/M',
    dateDetected: new Date().toISOString(), sourceUrl: 'https://openai.com/pricing',
    publisher: 'OpenAI', category: 'pricing', runId: 'run_20250305_001', agentId: 'model-provider',
    summaryShort: 'Embedding costs halved across all tiers. Batch API discount now 75% off standard.',
    summaryLong: '- text-embedding-3-large: $0.06/M tokens\n- text-embedding-3-small: $0.008/M\n- Retroactive for existing customers\n- Batch: additional 75% discount',
    whyItMatters: 'Dramatically improves economics for RAG pipelines and large-scale semantic search.',
    evidence: [{ snippet: 'New embedding pricing effective immediately...', sourceUrl: 'https://openai.com/pricing' }],
    confidence: 0.82, tags: ['openai', 'embedding', 'pricing', 'cost-reduction'],
    entities: ['OpenAI', 'text-embedding-3-large'], diffHash: 'pqr678',
    impactScore: { total: 0.82, relevance: 0.84, novelty: 0.80, credibility: 0.88, actionability: 0.78 }
  },
  {
    id: 'f007', title: 'HF Open LLM Leaderboard: Qwen3-72B tops reasoning benchmark, displaces Llama 3.3',
    dateDetected: new Date().toISOString(), sourceUrl: 'https://huggingface.co/spaces/HuggingFaceH4/open_llm_leaderboard',
    publisher: 'HuggingFace', category: 'benchmark', runId: 'run_20250305_001', agentId: 'hf-benchmarks',
    summaryShort: 'Qwen3-72B achieves 84.2 MATH, 79.6 GPQA Diamond. New #1 open-weight reasoning.',
    summaryLong: '- MATH: 84.2 (new SOTA open-weight)\n- GPQA Diamond: 79.6\n- Displaces Llama 3.3 70B\n- License: Apache 2.0',
    whyItMatters: 'Qwen3-72B now top open-weight option for reasoning tasks. Relevant for eval pipeline updates.',
    evidence: [{ snippet: 'Qwen3-72B achieves top position on...', sourceUrl: 'https://huggingface.co/spaces' }],
    confidence: 0.79, tags: ['qwen3', 'leaderboard', 'reasoning', 'open-weight'],
    entities: ['Alibaba', 'Qwen3-72B', 'HuggingFace'], diffHash: 'stu901',
    impactScore: { total: 0.79, relevance: 0.81, novelty: 0.80, credibility: 0.77, actionability: 0.77 }
  },
  {
    id: 'f008', title: '"Agent Memory Survey" — comprehensive taxonomy of memory architectures for LLM agents',
    dateDetected: new Date().toISOString(), sourceUrl: 'https://arxiv.org/abs/2503.0091',
    publisher: 'Stanford NLP', category: 'research', runId: 'run_20250305_001', agentId: 'research-scout',
    summaryShort: '140-paper survey. 4-tier memory taxonomy: in-context, parametric, external, hybrid. Includes AgentMem benchmark.',
    summaryLong: '- Reviews 140 papers on agent memory\n- Taxonomy: in-context / parametric / external / hybrid\n- AgentMem benchmark (open-source)\n- Best practices for memory selection',
    whyItMatters: 'Definitive reference for agent memory design. AgentMem benchmark provides standardized evaluation.',
    evidence: [{ snippet: 'We present a comprehensive survey of memory...', sourceUrl: 'https://arxiv.org/abs/2503.0091' }],
    confidence: 0.76, tags: ['agents', 'memory', 'survey', 'benchmark'],
    entities: ['Stanford NLP'], diffHash: 'vwx234',
    impactScore: { total: 0.76, relevance: 0.78, novelty: 0.74, credibility: 0.79, actionability: 0.73 }
  },
];

@Injectable({ providedIn: 'root' })
export class FindingsService {
  private readonly api = inject(ApiService);

  // ── Signals for reactive state ─────────────────────────────────────────────
  readonly findings = signal<Finding[]>([]);
  readonly loading = signal(false);
  readonly filter = signal<FindingsFilter>({});

  readonly filteredFindings = computed(() => {
    const f = this.filter();
    return this.findings().filter(finding => {
      if (f.category && finding.category !== f.category) return false;
      if (f.search) {
        const q = f.search.toLowerCase();
        if (!finding.title.toLowerCase().includes(q) &&
            !finding.summaryShort.toLowerCase().includes(q) &&
            !finding.publisher.toLowerCase().includes(q)) return false;
      }
      if (f.minScore && finding.impactScore.total < f.minScore) return false;
      return true;
    });
  });

  readonly topFindings = computed(() =>
    [...this.findings()].sort((a, b) => b.impactScore.total - a.impactScore.total).slice(0, 5)
  );

  // ── Methods ────────────────────────────────────────────────────────────────
  loadFindings(filter: FindingsFilter = {}): void {
    this.loading.set(true);
    this.filter.set(filter);
    // In production, call: this.api.get<PaginatedResponse<Finding>>('/findings', {...filter})
    // Using mock data:
    setTimeout(() => {
      this.findings.set(MOCK_FINDINGS);
      this.loading.set(false);
    }, 300);
  }

  loadFindingsByRun(runId: string): Observable<Finding[]> {
    // return this.api.get<Finding[]>(`/runs/${runId}/findings`);
    return of(MOCK_FINDINGS.filter(f => f.runId === runId));
  }

  getFinding(id: string): Observable<Finding> {
    // return this.api.get<Finding>(`/findings/${id}`);
    return of(MOCK_FINDINGS.find(f => f.id === id)!);
  }

  setFilter(filter: FindingsFilter): void {
    this.filter.update(prev => ({ ...prev, ...filter }));
  }

  clearFilter(): void {
    this.filter.set({});
  }
}
