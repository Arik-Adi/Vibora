import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: 'profile-setup',
        loadComponent: () => import('./features/auth/profile-setup/profile-setup.component').then(m => m.ProfileSetupComponent)
    },
    {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
    },
    { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
];
