// src/app/shared/components/stat-card/stat-card.component.ts
import { Component, Input } from '@angular/core';

@Component({
  selector: 'air-stat-card',
  standalone: true,
  template: `
    <div class="stat-card" [style.--c]="accentColor">
      <div class="stat-label">{{ label }}</div>
      <div class="stat-value" [style.color]="accentColor">{{ value }}</div>
      @if (delta) {
        <div class="stat-delta" [class.neg]="isNegative">
          {{ delta }}
        </div>
      }
    </div>
  `,
  styles: [`
    .stat-card {
      background: var(--card); border: 1px solid var(--border); border-radius: 10px;
      padding: 18px 20px; position: relative; overflow: hidden; transition: all .2s;
    }
    .stat-card:hover { border-color: var(--border2); transform: translateY(-2px); }
    .stat-card::after {
      content: ''; position: absolute; bottom: 0; left: 0; right: 0; height: 2px;
      background: linear-gradient(90deg, transparent, var(--c), transparent); opacity: .6;
    }
    .stat-label { font-size: 11px; color: var(--text3); font-family: var(--mono); letter-spacing: 1px; text-transform: uppercase; margin-bottom: 8px; }
    .stat-value { font-size: 28px; font-family: var(--mono); font-weight: 700; letter-spacing: -1px; }
    .stat-delta { font-size: 11px; color: var(--accent3); margin-top: 4px; }
    .stat-delta.neg { color: var(--danger); }
  `]
})
export class StatCardComponent {
  @Input({ required: true }) label!: string;
  @Input({ required: true }) value!: string | number;
  @Input() delta?: string;
  @Input() accentColor = 'var(--accent)';
  @Input() isNegative = false;
}
