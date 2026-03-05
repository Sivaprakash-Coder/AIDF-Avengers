// src/app/core/services/digests.service.ts
import { Injectable, inject, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { ApiService } from './api.service';
import { Digest } from '@core/models';

const MOCK_DIGESTS: Digest[] = [
  { id: 'digest_20250305', runId: 'run_20250305_001', date: '2025-03-05', status: 'sent', subject: 'Frontier AI Radar — Mar 5, 2025', executiveSummary: 'GPT-5 launches with 1M context window. Gemini Flash 2.0 cuts costs 40%. Qwen3-72B takes top HF open-weight reasoning slot.', topItems: ['f001', 'f002', 'f003', 'f004', 'f005', 'f006', 'f007'], sections: [{ title: 'Model Releases', category: 'model', findingIds: ['f001', 'f005'], narrative: 'Two major model releases today...' }, { title: 'Benchmark News', category: 'benchmark', findingIds: ['f002', 'f007'], narrative: 'Significant leaderboard movement...' }], pdfUrl: '/digests/digest_20250305.pdf', recipients: [{ email: 'you@company.com', name: 'You', status: 'sent', deliveredAt: '2025-03-05T06:31:05Z' }, { email: 'researcher@company.com', name: 'Research Team', status: 'sent', deliveredAt: '2025-03-05T06:31:06Z' }, { email: 'lead@company.com', name: 'Tech Lead', status: 'sent', deliveredAt: '2025-03-05T06:31:07Z' }], totalFindings: 47, generatedAt: '2025-03-05T06:29:44Z', sentAt: '2025-03-05T06:31:02Z' },
  { id: 'digest_20250304', runId: 'run_20250304_001', date: '2025-03-04', status: 'sent', subject: 'Frontier AI Radar — Mar 4, 2025', executiveSummary: 'Gemini 2.0 Flash pricing update. Claude 3.7 Sonnet extended context beta.', topItems: ['f001'], sections: [], pdfUrl: '/digests/digest_20250304.pdf', recipients: [{ email: 'you@company.com', status: 'sent' }, { email: 'researcher@company.com', status: 'sent' }, { email: 'lead@company.com', status: 'sent' }], totalFindings: 35, generatedAt: '2025-03-04T06:29:00Z', sentAt: '2025-03-04T06:30:50Z' },
  { id: 'digest_20250303', runId: 'run_20250303_001', date: '2025-03-03', status: 'sent', subject: 'Frontier AI Radar — Mar 3, 2025', executiveSummary: 'Llama 4 Scout drops on HuggingFace. Major arXiv day for agent reasoning papers.', topItems: [], sections: [], pdfUrl: '/digests/digest_20250303.pdf', recipients: [{ email: 'you@company.com', status: 'sent' }, { email: 'researcher@company.com', status: 'sent' }, { email: 'lead@company.com', status: 'sent' }], totalFindings: 41, generatedAt: '2025-03-03T06:29:00Z', sentAt: '2025-03-03T06:30:40Z' },
  { id: 'digest_20250302', runId: 'run_20250302_001', date: '2025-03-02', status: 'partial', subject: 'Frontier AI Radar — Mar 2, 2025', executiveSummary: 'Claude 3.7 extended thinking GA. HF rate limit caused partial digest.', topItems: [], sections: [], pdfUrl: '/digests/digest_20250302.pdf', recipients: [{ email: 'you@company.com', status: 'sent' }, { email: 'researcher@company.com', status: 'bounced' }, { email: 'lead@company.com', status: 'sent' }], totalFindings: 29, generatedAt: '2025-03-02T06:29:00Z', sentAt: '2025-03-02T06:31:00Z' },
];

@Injectable({ providedIn: 'root' })
export class DigestsService {
  private readonly api = inject(ApiService);

  readonly digests = signal<Digest[]>([]);
  readonly loading = signal(false);

  loadDigests(): void {
    this.loading.set(true);
    setTimeout(() => {
      this.digests.set(MOCK_DIGESTS);
      this.loading.set(false);
    }, 200);
  }

  getDigest(id: string): Observable<Digest> {
    return of(MOCK_DIGESTS.find(d => d.id === id)!);
  }

  downloadPdf(digestId: string): void {
    // Production: window.open(`${environment.apiUrl}/digests/${digestId}/pdf`)
    console.log(`Download PDF for ${digestId}`);
  }

  resendDigest(digestId: string): Observable<{ success: boolean }> {
    // Production: return this.api.post<{success:boolean}>(`/digests/${digestId}/resend`, {})
    return of({ success: true });
  }
}
