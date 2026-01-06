import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login';
import { DashboardComponent } from './dashboard/dashboard';
import { ContactsListComponent } from './contacts/list/list';
import { ContactsFormComponent } from './contacts/form/form';
import { TemplatesListComponent } from './templates/list/list';
import { TemplatesFormComponent } from './templates/form/form';
import { CampaignsListComponent } from './campaigns/list/list';
import { CampaignsFormComponent } from './campaigns/form/form';
import { AuthGuard } from './auth/auth.guard';
import { EditorGuard } from './editor/editor.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] },
  { path: 'contacts', component: ContactsListComponent, canActivate: [AuthGuard] },
  { path: 'contacts/form', component: ContactsFormComponent, canActivate: [AuthGuard, EditorGuard] },
  { path: 'contacts/form/:id', component: ContactsFormComponent, canActivate: [AuthGuard, EditorGuard] },
  { path: 'templates', component: TemplatesListComponent, canActivate: [AuthGuard] },
  { path: 'templates/form', component: TemplatesFormComponent, canActivate: [AuthGuard, EditorGuard] },
  { path: 'templates/form/:id', component: TemplatesFormComponent, canActivate: [AuthGuard, EditorGuard] },
  { path: 'campaigns', component: CampaignsListComponent, canActivate: [AuthGuard] },
  { path: 'campaigns/form', component: CampaignsFormComponent, canActivate: [AuthGuard, EditorGuard] },
  { path: 'campaigns/form/:id', component: CampaignsFormComponent, canActivate: [AuthGuard, EditorGuard] },
  { path: '**', redirectTo: '/login' }
];