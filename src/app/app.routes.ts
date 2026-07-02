import { Routes } from '@angular/router';
import { AdminLayoutComponent } from './layout/admin-layout/admin-layout.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { SpecialistsComponent } from './features/specialists/specialists.component';
import { MedicalRequestsComponent } from './features/medical-requests/medical-requests.component';
import { PatientsComponent } from './features/patients/patients.component';
import { PaymentsComponent } from './features/payments/payments.component';
import { RatingsComponent } from './features/ratings/ratings.component';
import { LoginComponent } from './features/login/login.component';
import { adminAuthGuard } from './core/auth/admin-auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [adminAuthGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard'
      },
      {
        path: 'dashboard',
        component: DashboardComponent
      },
      {
        path: 'pacientes',
        component: PatientsComponent
      },
      {
        path: 'especialistas',
        component: SpecialistsComponent
      },
      {
        path: 'solicitudes',
        component: MedicalRequestsComponent
      },
      {
        path: 'pagos',
        component: PaymentsComponent
      },
      {
        path: 'calificaciones',
        component: RatingsComponent
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];