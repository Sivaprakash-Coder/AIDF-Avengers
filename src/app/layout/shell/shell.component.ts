// src/app/layout/shell/shell.component.ts
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { TopbarComponent } from '../topbar/topbar.component';
import { ToastContainerComponent } from '../../shared/components/toast-container/toast-container.component';

@Component({
  selector: 'air-shell',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, TopbarComponent, ToastContainerComponent],
  template: `
    <div class="shell">
      <air-sidebar />
      <div class="main">
        <air-topbar />
        <div class="content">
          <router-outlet />
        </div>
      </div>
    </div>
    <air-toast-container />
  `,
  styles: [`
    .shell { display: flex; min-height: 100vh; }
    .main  { flex: 1; display: flex; flex-direction: column; min-width: 0; }
    .content { padding: 28px; flex: 1; }
  `]
})
export class ShellComponent {}
