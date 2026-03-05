// src/app/features/digests/digests.component.ts
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { DigestsService, ToastService } from '@core/services';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';

@Component({
  selector: 'air-digests',
  standalone: true,
  imports: [StatusBadgeComponent, CommonModule],
  template: `
    <div class="card">
      <div class="card-header">
        <div class="card-title">Digest Archive</div>
        <div class="card-sub">All past daily PDF reports</div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Date</th><th>Run ID</th><th>Findings</th><th>Top Story</th><th>Recipients</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            @for (digest of digestsService.digests(); track digest.id) {
              <tr>
                <td class="date-cell">{{ digest.date | date:'MMM d, yyyy' }}</td>
                <td class="mono run-id">{{ digest.runId }}</td>
                <td class="bold mono">{{ digest.totalFindings }}</td>
                <td class="story-cell">{{ digest.executiveSummary }}</td>
                <td class="mono">{{ digest.recipients.length }}</td>
                <td><air-status-badge [category]="digest.status" /></td>
                <td>
                  <div class="action-btns">
                    <button class="btn btn-ghost btn-sm" (click)="downloadPdf(digest.id)">↓ PDF</button>
                    <button class="btn btn-ghost btn-sm" (click)="resend(digest.id)">Re-send</button>
                  </div>
                </td>
              </tr>
              <!-- RECIPIENTS DETAIL -->
              <tr class="recipients-row">
                <td colspan="7">
                  <div class="recipients-list">
                    @for (r of digest.recipients; track r.email) {
                      <span class="recipient" [class]="'r-' + r.status">
                        {{ r.name ?? r.email }} <air-status-badge [category]="r.status" />
                      </span>
                    }
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 10px; overflow: hidden; }
    .card-header { padding: 16px 20px; border-bottom: 1px solid var(--border); }
    .card-title { font-size: 13px; font-weight: 600; }
    .card-sub { font-size: 11px; color: var(--text3); margin-top: 2px; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    th { font-size: 10px; font-family: var(--mono); color: var(--text3); letter-spacing: 1px; text-transform: uppercase; padding: 10px 14px; text-align: left; border-bottom: 1px solid var(--border); }
    td { font-size: 12px; padding: 11px 14px; border-bottom: 1px solid var(--border); vertical-align: middle; }
    tr:hover td { background: rgba(255,255,255,.015); }
    .date-cell { font-weight: 600; white-space: nowrap; }
    .run-id { font-size: 10px; color: var(--text3); }
    .mono { font-family: var(--mono); font-size: 11px; }
    .bold { font-weight: 700; }
    .story-cell { max-width: 280px; font-size: 12px; color: var(--text2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .action-btns { display: flex; gap: 6px; }
    .recipients-row td { padding: 0 14px 10px; background: var(--bg3); border-bottom: 1px solid var(--border); }
    .recipients-list { display: flex; gap: 12px; flex-wrap: wrap; padding: 4px 0; }
    .recipient { display: flex; align-items: center; gap: 6px; font-size: 11px; color: var(--text2); }
    .btn { font-size: 12px; font-weight: 600; padding: 7px 16px; border-radius: 6px; border: none; cursor: pointer; font-family: var(--sans); }
    .btn-ghost { background: transparent; color: var(--text2); border: 1px solid var(--border2); }
    .btn-ghost:hover { color: var(--text); border-color: var(--text3); }
    .btn-sm { padding: 5px 12px; font-size: 11px; }
  `]
})
export class DigestsComponent implements OnInit {
  readonly digestsService = inject(DigestsService);
  private readonly toast = inject(ToastService);

  ngOnInit(): void { this.digestsService.loadDigests(); }

  downloadPdf(id: string): void {
    this.digestsService.downloadPdf(id);
    this.toast.info('↓ PDF preparing for download…');
  }

  resend(id: string): void {
    this.digestsService.resendDigest(id).subscribe(() => this.toast.success('✓ Digest re-sent to all recipients'));
  }
}
