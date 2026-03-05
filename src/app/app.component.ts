// src/app/app.component.ts
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ShellComponent } from './layout/shell/shell.component';

@Component({
  selector: 'air-root',
  standalone: true,
  imports: [RouterOutlet, ShellComponent],
  template: `<air-shell />`,
})
export class AppComponent {}
