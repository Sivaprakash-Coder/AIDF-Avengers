// src/app/core/services/sources.service.ts
import { Injectable, inject, signal } from '@angular/core';
import { Observable, of, tap } from 'rxjs';
import { ApiService } from './api.service';
import { Source, CreateSourceDto } from '@core/models';

const MOCK_SOURCES: Source[] = [
  { id: 's001', name: 'OpenAI Blog', agentId: 'competitor-watcher', url: 'https://openai.com/blog', rssFeed: 'https://openai.com/blog/rss.xml', type: 'html', keywords: ['release', 'changelog', 'GA'], selectors: {}, rateLimit: 10, crawlDepth: 2, includePatterns: [], excludePatterns: [], status: 'active', lastCrawledAt: '2025-03-05T06:28:00Z', lastFindingAt: '2025-03-05T06:28:01Z', totalFindings: 142 },
  { id: 's002', name: 'Anthropic Docs Changelog', agentId: 'model-provider', url: 'https://docs.anthropic.com/changelog', type: 'html', keywords: ['release', 'update', 'model'], rateLimit: 5, crawlDepth: 1, includePatterns: ['/changelog'], excludePatterns: [], status: 'active', lastCrawledAt: '2025-03-05T06:27:00Z', totalFindings: 89 },
  { id: 's003', name: 'Mistral Blog', agentId: 'competitor-watcher', url: 'https://mistral.ai/news', type: 'html', keywords: ['release', 'model', 'beta'], rateLimit: 8, crawlDepth: 2, includePatterns: [], excludePatterns: [], status: 'active', lastCrawledAt: '2025-03-05T06:26:00Z', totalFindings: 67 },
  { id: 's004', name: 'arXiv CS.CL', agentId: 'research-scout', url: 'https://arxiv.org/list/cs.CL/recent', rssFeed: 'https://arxiv.org/rss/cs.CL', type: 'rss', keywords: ['LLM', 'language model', 'agents', 'eval'], rateLimit: 20, crawlDepth: 1, includePatterns: [], excludePatterns: [], status: 'active', lastCrawledAt: '2025-03-05T06:25:00Z', totalFindings: 312 },
  { id: 's005', name: 'HF Open LLM Leaderboard', agentId: 'hf-benchmarks', url: 'https://huggingface.co/spaces/HuggingFaceH4/open_llm_leaderboard', type: 'api', keywords: ['SOTA', 'leaderboard', 'benchmark'], rateLimit: 5, crawlDepth: 1, includePatterns: [], excludePatterns: [], status: 'warning', lastCrawledAt: '2025-03-05T06:20:00Z', errorMessage: 'Rate limit hit — retry scheduled', totalFindings: 45 },
  { id: 's006', name: 'Google DeepMind Blog', agentId: 'competitor-watcher', url: 'https://deepmind.google/discover/blog', type: 'html', keywords: ['release', 'model', 'research'], rateLimit: 8, crawlDepth: 2, includePatterns: [], excludePatterns: [], status: 'active', lastCrawledAt: '2025-03-05T06:24:00Z', totalFindings: 98 },
  { id: 's007', name: 'Semantic Scholar API', agentId: 'research-scout', url: 'https://api.semanticscholar.org/graph/v1/paper/search', type: 'api', keywords: ['transformer', 'foundation model', 'alignment'], rateLimit: 15, crawlDepth: 1, includePatterns: [], excludePatterns: [], status: 'active', lastCrawledAt: '2025-03-05T06:23:00Z', totalFindings: 201 },
  { id: 's008', name: 'Cohere Changelog', agentId: 'model-provider', url: 'https://docs.cohere.com/changelog', type: 'changelog', keywords: ['update', 'new', 'model', 'api'], rateLimit: 10, crawlDepth: 1, includePatterns: [], excludePatterns: [], status: 'active', lastCrawledAt: '2025-03-05T06:22:00Z', totalFindings: 34 },
];

@Injectable({ providedIn: 'root' })
export class SourcesService {
  private readonly api = inject(ApiService);

  readonly sources = signal<Source[]>([]);
  readonly loading = signal(false);

  loadSources(): void {
    this.loading.set(true);
    // Production: this.api.get<Source[]>('/sources').pipe(tap(s => this.sources.set(s))).subscribe(() => this.loading.set(false));
    setTimeout(() => {
      this.sources.set(MOCK_SOURCES);
      this.loading.set(false);
    }, 200);
  }

  getSources(): Observable<Source[]> {
    return of(MOCK_SOURCES);
  }

  createSource(dto: CreateSourceDto): Observable<Source> {
    const newSource: Source = {
      ...dto,
      id: `s${Date.now()}`,
      includePatterns: [],
      excludePatterns: [],
      status: 'active',
      totalFindings: 0,
    };
    // Production: return this.api.post<Source>('/sources', dto).pipe(...)
    this.sources.update(s => [...s, newSource]);
    return of(newSource);
  }

  updateSource(id: string, dto: Partial<CreateSourceDto>): Observable<Source> {
    // Production: return this.api.patch<Source>(`/sources/${id}`, dto)
    const updated = this.sources().find(s => s.id === id)!;
    const result = { ...updated, ...dto };
    this.sources.update(s => s.map(x => x.id === id ? result : x));
    return of(result);
  }

  deleteSource(id: string): Observable<void> {
    // Production: return this.api.delete<void>(`/sources/${id}`)
    this.sources.update(s => s.filter(x => x.id !== id));
    return of(undefined);
  }

  pauseSource(id: string): Observable<Source> {
    return this.updateSource(id, {} as Partial<CreateSourceDto>);
  }
}
