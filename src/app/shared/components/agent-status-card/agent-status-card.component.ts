// src/app/shared/components/agent-status-card/agent-status-card.component.ts
import { Component, Input } from '@angular/core';
import { AgentRun } from '@core/models';
import { StatusBadgeComponent } from '../status-badge/status-badge.component';

@Component({
  selector: 'air-agent-status-card',
  standalone: true,
  imports: [StatusBadgeComponent],
  template: `
    <div class="agent-card">
      <div class="agent-header">
        <div class="agent-name">{{ agent.agentName }}</div>
        <air-status-badge [category]="agent.status" />
      </div>
      <div class="agent-progress">
        <div class="agent-bar"
             [style.width.%]="agent.progressPercent"
             [class.bar-warn]="agent.status === 'warning'"
             [class.bar-err]="agent.status === 'failed'">
        </div>
      </div>
      <div class="agent-stats">
        <div class="agent-stat"><b>{{ agent.findingsCount }}</b> findings</div>
        <div class="agent-stat"><b>{{ agent.sourcesProcessed }}/{{ agent.sourcesTotal }}</b> sources</div>
        @if (agent.errorCount > 0) {
          <div class="agent-stat warn"><b>{{ agent.errorCount }}</b> errors</div>
        }
      </div>
    </div>
  `,
  styles: [`
    .agent-card { background: var(--bg3); border: 1px solid var(--border); border-radius: 8px; padding: 14px 16px; }
    .agent-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
    .agent-name { font-size: 12px; font-weight: 600; }
    .agent-progress { background: var(--border); border-radius: 3px; height: 4px; overflow: hidden; margin-bottom: 8px; }
    .agent-bar { height: 100%; border-radius: 3px; background: var(--accent); transition: width .4s; }
    .agent-bar.bar-warn { background: var(--warn); }
    .agent-bar.bar-err  { background: var(--danger); }
    .agent-stats { display: flex; gap: 12px; }
    .agent-stat { font-size: 11px; color: var(--text3); }
    .agent-stat b { color: var(--text2); font-weight: 600; }
    .agent-stat.warn b { color: var(--warn); }
  `]
})
export class AgentStatusCardComponent {
  @Input({ required: true }) agent!: AgentRun;
}
