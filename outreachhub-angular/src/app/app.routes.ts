import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login';
import { DashboardComponent } from './dashboard/dashboard';
import { List as ContactsList } from './contacts/list/list';
import { List as TemplatesList } from './templates/list/list';
import { List as CampaignsList } from './campaigns/list/list';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'contacts', component: ContactsList },
  { path: 'templates', component: TemplatesList },
  { path: 'campaigns', component: CampaignsList },
  { path: '**', redirectTo: '/login' }
];