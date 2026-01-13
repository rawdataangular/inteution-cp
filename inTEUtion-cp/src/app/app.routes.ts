import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/container-tracking/container-tracking.component').then(m => m.ContainerTrackingComponent)
  },
  {
    path: 'track',
    loadComponent: () => import('./pages/container-tracking/container-tracking.component').then(m => m.ContainerTrackingComponent)
  }
];
