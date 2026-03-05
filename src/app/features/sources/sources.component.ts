// src/app/features/sources/sources.component.ts
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SourcesService, ToastService } from '@core/services';
import { CreateSourceDto, AgentId, SourceType } from '@core/models';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { RelativeTimePipe } from 'src/app/shared/pipes/relative-time.pipe';

@Component({
  selector: 'air-sources',
  standalone: true,
  imports: [ReactiveFormsModule, StatusBadgeComponent,RelativeTimePipe],
  template: `
    <!-- HEADER -->
    <div class="page-header">
      <div class="page-info">
        <span class="info-text">{{ sourcesService.sources().length }} active sources across 4 agents</span>
      </div>
      <button class="btn btn-primary btn-sm" (click)="openModal()">+ Add Source</button>
    </div>

    <!-- TABLE -->
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th><th>Agent</th><th>URL</th><th>Type</th>
              <th>Rate Limit</th><th>Last Crawl</th><th>Findings</th><th>Status</th><th></th>
            </tr>
          </thead>
          <tbody>
            @for (source of sourcesService.sources(); track source.id) {
              <tr>
                <td class="name-cell">{{ source.name }}</td>
                <td><span class="agent-pill">{{ agentLabel(source.agentId) }}</span></td>
                <td class="url-cell">{{ source.url }}</td>
                <td class="mono">{{ source.type }}</td>
                <td class="mono">{{ source.rateLimit }}/min</td>
                <td class="muted">{{ source.lastCrawledAt | relativeTime }}</td>
                <td class="mono bold">{{ source.totalFindings }}</td>
                <td><air-status-badge [category]="source.status" /></td>
                <td>
                  <div class="action-btns">
                    <button class="btn btn-ghost btn-sm" (click)="editSource(source.id)">Edit</button>
                    <button class="btn btn-ghost btn-sm danger" (click)="deleteSource(source.id)">Delete</button>
                  </div>
                </td>
              </tr>
              @if (source.errorMessage) {
                <tr class="error-row">
                  <td colspan="9">
                    <span class="error-msg">⚠ {{ source.errorMessage }}</span>
                  </td>
                </tr>
              }
            }
          </tbody>
        </table>
      </div>
    </div>

    <!-- ADD SOURCE MODAL -->
    @if (modalOpen()) {
      <div class="modal-overlay" (click)="closeModal()">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <div class="modal-title">Add Source</div>
            <button class="modal-close" (click)="closeModal()">✕</button>
          </div>
          <div class="modal-body">
            <form [formGroup]="sourceForm">
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Source Name *</label>
                  <input class="input-field" formControlName="name" placeholder="e.g. OpenAI Blog" />
                </div>
                <div class="form-group">
                  <label class="form-label">Agent *</label>
                  <select class="input-field" formControlName="agentId">
                    @for (opt of agentOptions; track opt.value) {
                      <option [value]="opt.value">{{ opt.label }}</option>
                    }
                  </select>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">URL *</label>
                <input class="input-field" formControlName="url" placeholder="https://example.com/blog" />
              </div>
              <div class="form-group">
                <label class="form-label">RSS Feed (optional)</label>
                <input class="input-field" formControlName="rssFeed" placeholder="https://example.com/rss.xml" />
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Type *</label>
                  <select class="input-field" formControlName="type">
                    @for (t of typeOptions; track t) {
                      <option [value]="t">{{ t }}</option>
                    }
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Rate Limit (req/min)</label>
                  <input class="input-field" type="number" formControlName="rateLimit" />
                </div>
                <div class="form-group">
                  <label class="form-label">Crawl Depth</label>
                  <input class="input-field" type="number" formControlName="crawlDepth" />
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Keywords (comma-separated)</label>
                <input class="input-field" formControlName="keywordsRaw" placeholder="release, changelog, GA, beta" />
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button class="btn btn-ghost btn-sm" (click)="closeModal()">Cancel</button>
            <button class="btn btn-primary btn-sm"
                    [disabled]="sourceForm.invalid"
                    (click)="saveSource()">
              Save Source
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .info-text { font-size: 13px; color: var(--text2); }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 10px; overflow: hidden; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    th { font-size: 10px; font-family: var(--mono); color: var(--text3); letter-spacing: 1px; text-transform: uppercase; padding: 10px 14px; text-align: left; border-bottom: 1px solid var(--border); white-space: nowrap; }
    td { font-size: 12px; padding: 11px 14px; border-bottom: 1px solid var(--border); vertical-align: middle; }
    tr:last-child td { border-bottom: none; }
    tr:hover td { background: rgba(255,255,255,.015); }
    .name-cell { font-weight: 600; white-space: nowrap; }
    .url-cell { font-family: var(--mono); font-size: 11px; color: var(--text3); max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .mono { font-family: var(--mono); font-size: 11px; }
    .bold { font-weight: 700; }
    .muted { color: var(--text3); font-size: 11px; }
    .agent-pill { font-size: 10px; padding: 2px 8px; border-radius: 20px; background: var(--bg3); color: var(--text3); border: 1px solid var(--border2); font-family: var(--mono); font-weight: 600; }
    .action-btns { display: flex; gap: 6px; }
    .btn { font-size: 12px; font-weight: 600; padding: 7px 16px; border-radius: 6px; border: none; cursor: pointer; transition: all .15s; font-family: var(--sans); }
    .btn-primary { background: var(--accent); color: #000; }
    .btn-primary:hover { background: #00cfea; }
    .btn-primary:disabled { opacity: .5; cursor: not-allowed; }
    .btn-ghost { background: transparent; color: var(--text2); border: 1px solid var(--border2); }
    .btn-ghost:hover { color: var(--text); border-color: var(--text3); }
    .btn-ghost.danger:hover { color: var(--danger); border-color: var(--danger); }
    .btn-sm { padding: 5px 12px; font-size: 11px; }
    .error-row td { padding: 0 14px 8px; }
    .error-msg { font-size: 11px; color: var(--warn); font-family: var(--mono); }
    /* MODAL */
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.7); backdrop-filter: blur(4px); z-index: 100; display: flex; align-items: center; justify-content: center; }
    .modal { background: var(--bg2); border: 1px solid var(--border2); border-radius: 14px; width: 560px; max-width: 90vw; max-height: 80vh; overflow-y: auto; }
    .modal-header { padding: 20px 24px 16px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; }
    .modal-title { font-size: 15px; font-weight: 600; }
    .modal-close { background: none; border: none; color: var(--text3); font-size: 18px; cursor: pointer; }
    .modal-close:hover { color: var(--text); }
    .modal-body { padding: 24px; }
    .modal-footer { padding: 16px 24px; border-top: 1px solid var(--border); display: flex; justify-content: flex-end; gap: 8px; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; }
    .form-row:first-child { grid-template-columns: 1fr 1fr; }
    .form-group { margin-bottom: 16px; }
    .form-label { font-size: 11px; color: var(--text3); font-family: var(--mono); letter-spacing: 1px; text-transform: uppercase; margin-bottom: 6px; display: block; }
    .input-field { background: var(--bg3); border: 1px solid var(--border2); border-radius: 7px; padding: 9px 14px; font-family: var(--sans); font-size: 13px; color: var(--text); outline: none; transition: border .15s; width: 100%; }
    .input-field:focus { border-color: var(--accent); }
  `]
})
export class SourcesComponent implements OnInit {
  readonly sourcesService = inject(SourcesService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly modalOpen = signal(false);

  readonly agentOptions: { value: AgentId; label: string }[] = [
    { value: 'competitor-watcher', label: 'Competitor Watcher' },
    { value: 'model-provider',     label: 'Model Provider' },
    { value: 'research-scout',     label: 'Research Scout' },
    { value: 'hf-benchmarks',      label: 'HF Benchmarks' },
  ];

  readonly typeOptions: SourceType[] = ['html', 'rss', 'api', 'changelog', 'pdf'];

  readonly sourceForm = this.fb.group({
    name:        ['', Validators.required],
    agentId:     ['competitor-watcher' as AgentId, Validators.required],
    url:         ['', [Validators.required, Validators.pattern('https?://.+')]],
    rssFeed:     [''],
    type:        ['html' as SourceType, Validators.required],
    rateLimit:   [10, [Validators.required, Validators.min(1), Validators.max(100)]],
    crawlDepth:  [2, [Validators.required, Validators.min(1), Validators.max(10)]],
    keywordsRaw: ['release, changelog, update'],
  });

  agentLabel(agentId: AgentId): string {
    return this.agentOptions.find(o => o.value === agentId)?.label ?? agentId;
  }

  ngOnInit(): void { this.sourcesService.loadSources(); }

  openModal(): void  { this.modalOpen.set(true); this.sourceForm.reset({ agentId: 'competitor-watcher', type: 'html', rateLimit: 10, crawlDepth: 2, keywordsRaw: 'release, changelog, update' }); }
  closeModal(): void { this.modalOpen.set(false); }

  saveSource(): void {
    if (this.sourceForm.invalid) return;
    const raw = this.sourceForm.value;
    const dto: CreateSourceDto = {
      name:       raw.name!,
      agentId:    raw.agentId as AgentId,
      url:        raw.url!,
      rssFeed:    raw.rssFeed || undefined,
      type:       raw.type as SourceType,
      keywords:   (raw.keywordsRaw ?? '').split(',').map(s => s.trim()).filter(Boolean),
      rateLimit:  raw.rateLimit!,
      crawlDepth: raw.crawlDepth!,
    };
    this.sourcesService.createSource(dto).subscribe(() => {
      this.toast.success(`✓ Source "${dto.name}" added`);
      this.closeModal();
    });
  }

  editSource(id: string): void {
    this.toast.info(`Edit source ${id} — open modal with pre-filled form`);
  }

  deleteSource(id: string): void {
    this.sourcesService.deleteSource(id).subscribe(() => this.toast.success('Source deleted'));
  }

  relativeTime(dateStr?: string): string {
    if (!dateStr) return '—';
    const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000);
    if (diff < 60)  return `${diff}m ago`;
    return `${Math.floor(diff / 60)}h ago`;
  }
}
