// src/app/shared/components/status-badge/status-badge.component.ts
import { Component, Input } from '@angular/core';

type BadgeCategory = string;

const BADGE_MAP: Record<string, { cls: string; label: string }> = {
  model:     { cls: 'tag-model',     label: 'Model' },
  api:       { cls: 'tag-api',       label: 'API' },
  benchmark: { cls: 'tag-benchmark', label: 'Benchmark' },
  research:  { cls: 'tag-research',  label: 'Research' },
  pricing:   { cls: 'tag-pricing',   label: 'Pricing' },
  safety:    { cls: 'tag-safety',    label: 'Safety' },
  tooling:   { cls: 'tag-tooling',   label: 'Tooling' },
  // run statuses
  completed: { cls: 'st-ok',   label: 'Completed' },
  running:   { cls: 'st-run',  label: 'Running' },
  pending:   { cls: 'st-run',  label: 'Pending' },
  warning:   { cls: 'st-warn', label: 'Warning' },
  failed:    { cls: 'st-err',  label: 'Failed' },
  partial:   { cls: 'st-warn', label: 'Partial' },
  active:    { cls: 'st-ok',   label: 'Active' },
  paused:    { cls: 'st-warn', label: 'Paused' },
  error:     { cls: 'st-err',  label: 'Error' },
  sent:      { cls: 'st-ok',   label: 'Sent' },
  bounced:   { cls: 'st-err',  label: 'Bounced' },
};

@Component({
  selector: 'air-status-badge',
  standalone: true,
  template: `<span class="tag" [class]="badgeClass">{{ badgeLabel }}</span>`,
  styles: [`
    .tag { font-size: 10px; padding: 2px 8px; border-radius: 20px; font-family: var(--mono); font-weight: 700; letter-spacing: .5px; text-transform: uppercase; }
    .tag-model     { background: rgba(124,58,237,.2);  color: #a78bfa; border: 1px solid rgba(124,58,237,.3); }
    .tag-api       { background: rgba(0,229,255,.1);   color: var(--accent); border: 1px solid rgba(0,229,255,.2); }
    .tag-benchmark { background: rgba(16,185,129,.1);  color: var(--accent3); border: 1px solid rgba(16,185,129,.2); }
    .tag-research  { background: rgba(245,158,11,.1);  color: var(--warn); border: 1px solid rgba(245,158,11,.2); }
    .tag-pricing   { background: rgba(239,68,68,.1);   color: #f87171; border: 1px solid rgba(239,68,68,.2); }
    .tag-safety    { background: rgba(99,102,241,.1);  color: #818cf8; border: 1px solid rgba(99,102,241,.2); }
    .tag-tooling   { background: rgba(20,184,166,.1);  color: #2dd4bf; border: 1px solid rgba(20,184,166,.2); }
    .st-ok   { background: rgba(16,185,129,.15); color: var(--accent3); border: 1px solid rgba(16,185,129,.25); }
    .st-run  { background: rgba(0,229,255,.1);   color: var(--accent);  border: 1px solid rgba(0,229,255,.2); }
    .st-warn { background: rgba(245,158,11,.1);  color: var(--warn);    border: 1px solid rgba(245,158,11,.2); }
    .st-err  { background: rgba(239,68,68,.1);   color: #f87171;        border: 1px solid rgba(239,68,68,.2); }
  `]
})
export class StatusBadgeComponent {
  @Input({ required: true }) category!: BadgeCategory;

  get badgeClass(): string  { return BADGE_MAP[this.category]?.cls   ?? 'tag-api'; }
  get badgeLabel(): string  { return BADGE_MAP[this.category]?.label ?? this.category; }
}
