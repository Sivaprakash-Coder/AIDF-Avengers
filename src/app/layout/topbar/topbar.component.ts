// src/app/layout/topbar/topbar.component.ts
import { Component, inject } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter, map } from 'rxjs/operators';
import { AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RunsService, FindingsService, ToastService } from '@core/services';

interface PageMeta { title: string; sub: string; }

const PAGE_META: Record<string, PageMeta> = {
  '/dashboard': { title: 'Dashboard',         sub: 'Last run: today 06:31 PT · 47 findings' },
  '/findings':  { title: 'Findings Explorer', sub: '47 items ranked by impact score' },
  '/digests':   { title: 'Digest Archive',    sub: 'Past daily PDF reports' },
  '/sources':   { title: 'Source Manager',    sub: '24 active sources across 4 agents' },
  '/runs':      { title: 'Run History',       sub: 'Scheduler + agent logs' },
};

@Component({
  selector: 'air-topbar',
  standalone: true,
  imports: [AsyncPipe, FormsModule],
  template: `
    <div class="topbar">
      <div class="topbar-left">
        <div>
          <div class="page-title">{{ meta.title }}</div>
          <div class="page-sub">{{ meta.sub }}</div>
        </div>
      </div>
      <div class="topbar-right">
        <input
          type="text"
          class="search-bar"
          placeholder="Search findings…"
          [(ngModel)]="searchQuery"
          (ngModelChange)="onSearch($event)"
        />
        <button class="btn btn-ghost btn-sm" (click)="downloadPdf()">↓ PDF</button>
        <button class="btn btn-primary btn-sm" (click)="triggerRun()">▶ Run Now</button>
      </div>
    </div>
  `,
  styles: [`
    .topbar {
      background: var(--bg2); border-bottom: 1px solid var(--border);
      padding: 14px 28px; display: flex; align-items: center;
      justify-content: space-between; position: sticky; top: 0; z-index: 10;
    }
    .topbar-left { display: flex; align-items: center; gap: 12px; }
    .page-title { font-size: 16px; font-weight: 600; letter-spacing: -.3px; }
    .page-sub { font-size: 12px; color: var(--text3); }
    .topbar-right { display: flex; align-items: center; gap: 10px; }
    .search-bar {
      background: var(--bg3); border: 1px solid var(--border2); border-radius: 7px;
      padding: 8px 14px; font-size: 13px; color: var(--text); width: 240px;
      outline: none; transition: border .15s; font-family: var(--sans);
    }
    .search-bar:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(0,229,255,.1); }
    .search-bar::placeholder { color: var(--text3); }
    .btn { font-size: 12px; font-weight: 600; padding: 7px 16px; border-radius: 6px; border: none; cursor: pointer; transition: all .15s; display: inline-flex; align-items: center; gap: 6px; font-family: var(--sans); }
    .btn-primary { background: var(--accent); color: #000; }
    .btn-primary:hover { background: #00cfea; transform: translateY(-1px); box-shadow: 0 4px 20px rgba(0,229,255,.3); }
    .btn-ghost { background: transparent; color: var(--text2); border: 1px solid var(--border2); }
    .btn-ghost:hover { color: var(--text); border-color: var(--text3); }
    .btn-sm { padding: 5px 12px; font-size: 11px; }
  `]
})
export class TopbarComponent {
  private readonly router = inject(Router);
  private readonly runsService = inject(RunsService);
  private readonly findingsService = inject(FindingsService);
  private readonly toast = inject(ToastService);

  searchQuery = '';
  meta: PageMeta = PAGE_META['/dashboard'];

  constructor() {
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      map((e: any) => {
        const base = '/' + (e.urlAfterRedirects.split('/')[1] || 'dashboard');
        return PAGE_META[base] ?? { title: 'Frontier AI Radar', sub: '' };
      })
    ).subscribe(m => this.meta = m);
  }

  onSearch(query: string): void {
    this.findingsService.setFilter({ search: query || undefined });
  }

  triggerRun(): void {
    this.runsService.triggerRun().subscribe(() => {
      this.toast.success('▶ Run triggered — agents spawning…');
    });
  }

  downloadPdf(): void {
    this.toast.info('↓ Preparing PDF digest…');
  }
}
