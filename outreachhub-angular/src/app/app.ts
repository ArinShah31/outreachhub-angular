import { Component } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, CommonModule, MatToolbarModule, MatButtonModule],
  template: `
    <mat-toolbar color="primary">
      <span>OutreachHub</span>
      <span class="spacer"></span>
      <ng-container *ngIf="authService.isAuthenticated(); else showLogin">
        <a mat-button routerLink="/dashboard">Home</a>
        <a mat-button routerLink="/contacts">Contacts</a>
        <a mat-button routerLink="/templates">Templates</a>
        <a mat-button routerLink="/campaigns">Campaigns</a>
        <button mat-button (click)="logout()">Logout</button>
      </ng-container>
      <ng-template #showLogin>
        <a mat-button routerLink="/login">Login</a>
      </ng-template>
    </mat-toolbar>
    <router-outlet></router-outlet>
  `,
  styles: [`
    .spacer { flex: 1 1 auto; }
  `]
})
export class AppComponent {
  constructor(public authService: AuthService) {}

  logout() {
    this.authService.logout();
  }
}