// src/app/layout/sidebar/sidebar.component.ts
import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { RunsService } from '@core/services';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  badge?: number;
}

@Component({
  selector: 'air-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar">
      <div class="logo">
        <div class="logo-mark">◈ AI Radar</div>
        <div class="logo-name">Frontier AI Radar</div>
        <div class="logo-sub">Multi-Agent Intelligence</div>
      </div>

      <nav class="nav">
        <div class="nav-section">Monitor</div>
        @for (item of monitorItems; track item.route) {
          <a class="nav-item"
             [routerLink]="item.route"
             routerLinkActive="active"
             [routerLinkActiveOptions]="{ exact: item.route === '/dashboard' }">
            <span class="icon">{{ item.icon }}</span>
            <span>{{ item.label }}</span>
            @if (item.badge) {
              <span class="nav-badge">{{ item.badge }}</span>
            }
          </a>
        }

        <div class="nav-section">Configure</div>
        @for (item of configItems; track item.route) {
          <a class="nav-item"
             [routerLink]="item.route"
             routerLinkActive="active">
            <span class="icon">{{ item.icon }}</span>
            <span>{{ item.label }}</span>
          </a>
        }
      </nav>

      <div class="sidebar-footer">
        <span class="status-dot"></span>
        <span>System online</span>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 220px; flex-shrink: 0; background: var(--bg2);
      border-right: 1px solid var(--border); display: flex;
      flex-direction: column; position: sticky; top: 0; height: 100vh;
    }
    .logo { padding: 24px 20px 20px; border-bottom: 1px solid var(--border); }
    .logo-mark { font-family: var(--mono); font-size: 11px; color: var(--accent); letter-spacing: 3px; text-transform: uppercase; margin-bottom: 4px; }
    .logo-name { font-size: 15px; font-weight: 600; color: var(--text); letter-spacing: -.3px; }
    .logo-sub { font-size: 11px; color: var(--text3); margin-top: 2px; }
    .nav { padding: 16px 0; flex: 1; }
    .nav-section { font-family: var(--mono); font-size: 9px; color: var(--text3); letter-spacing: 2px; padding: 8px 20px 6px; text-transform: uppercase; }
    .nav-item {
      display: flex; align-items: center; gap: 10px; padding: 9px 20px;
      cursor: pointer; color: var(--text2); font-size: 13px; font-weight: 500;
      transition: all .15s; border-left: 2px solid transparent;
      text-decoration: none;
    }
    .nav-item:hover { color: var(--text); background: rgba(255,255,255,.03); }
    .nav-item.active { color: var(--accent); border-left-color: var(--accent); background: rgba(0,229,255,.05); }
    .icon { width: 16px; text-align: center; font-size: 14px; }
    .nav-badge { margin-left: auto; background: var(--accent2); color: #fff; font-size: 9px; font-family: var(--mono); padding: 2px 6px; border-radius: 20px; }
    .sidebar-footer { padding: 16px 20px; border-top: 1px solid var(--border); font-size: 11px; color: var(--text3); font-family: var(--mono); }
    .status-dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: var(--accent3); margin-right: 6px; animation: pulse 2s infinite; }
    @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.3} }
  `]
})
export class SidebarComponent {
  readonly runsService = inject(RunsService);

  readonly monitorItems: NavItem[] = [
    { label: 'Dashboard', icon: '◈', route: '/dashboard' },
    { label: 'Findings',  icon: '◉', route: '/findings', badge: 47 },
    { label: 'Digests',   icon: '◎', route: '/digests' },
  ];

  readonly configItems: NavItem[] = [
    { label: 'Sources', icon: '⊞', route: '/sources' },
    { label: 'Runs',    icon: '⊙', route: '/runs' },
  ];
}
