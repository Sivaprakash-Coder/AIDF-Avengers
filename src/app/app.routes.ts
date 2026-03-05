// src/app/app.routes.ts
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
    title: 'Dashboard — Frontier AI Radar'
  },
  {
    path: 'findings',
    loadComponent: () =>
      import('./features/findings/findings.component').then(m => m.FindingsComponent),
    title: 'Findings — Frontier AI Radar'
  },
  {
    path: 'findings/:id',
    loadComponent: () =>
      import('./features/findings/finding-detail/finding-detail.component').then(m => m.FindingDetailComponent),
    title: 'Finding Detail — Frontier AI Radar'
  },
  {
    path: 'digests',
    loadComponent: () =>
      import('./features/digests/digests.component').then(m => m.DigestsComponent),
    title: 'Digests — Frontier AI Radar'
  },
  {
    path: 'sources',
    loadComponent: () =>
      import('./features/sources/sources.component').then(m => m.SourcesComponent),
    title: 'Sources — Frontier AI Radar'
  },
  {
    path: 'runs',
    loadComponent: () =>
      import('./features/runs/runs.component').then(m => m.RunsComponent),
    title: 'Runs — Frontier AI Radar'
  },
  {
    path: 'runs/:id',
    loadComponent: () =>
      import('./features/runs/run-detail/run-detail.component').then(m => m.RunDetailComponent),
    title: 'Run Detail — Frontier AI Radar'
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
