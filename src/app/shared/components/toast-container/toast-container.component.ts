// src/app/shared/components/toast-container/toast-container.component.ts
import { Component, inject } from '@angular/core';
import { ToastService } from '@core/services';

@Component({
  selector: 'air-toast-container',
  standalone: true,
  template: `
    @for (toast of toastService.toasts(); track toast.id) {
      <div class="toast show" [class]="'toast toast--' + toast.type">
        <span class="toast-icon">
          @switch (toast.type) {
            @case ('success') { ✓ }
            @case ('error')   { ✕ }
            @case ('warning') { ⚠ }
            @default          { ℹ }
          }
        </span>
        <span>{{ toast.message }}</span>
        <button class="toast-close" (click)="toastService.dismiss(toast.id)">✕</button>
      </div>
    }
  `,
  styles: [`
    :host { position: fixed; bottom: 24px; right: 24px; display: flex; flex-direction: column; gap: 8px; z-index: 200; }
    .toast {
      background: var(--bg2); border-radius: 8px; padding: 12px 18px;
      font-size: 13px; display: flex; align-items: center; gap: 10px;
      box-shadow: 0 8px 40px rgba(0,0,0,.4); min-width: 260px;
      animation: slideUp .3s ease;
    }
    .toast--success { border: 1px solid var(--accent3); }
    .toast--error   { border: 1px solid var(--danger); }
    .toast--warning { border: 1px solid var(--warn); }
    .toast--info    { border: 1px solid var(--accent); }
    .toast-icon { font-size: 16px; }
    .toast-close { margin-left: auto; background: none; border: none; color: var(--text3); cursor: pointer; font-size: 12px; }
    @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: none; } }
  `]
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
}
