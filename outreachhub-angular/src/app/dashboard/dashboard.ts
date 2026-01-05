import { Component, inject, signal } from '@angular/core';
import { AuthService, User } from '../services/auth.service';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatToolbarModule, MatButtonModule, MatCardModule, MatGridListModule, MatTableModule, RouterLink],
  template: `
    <mat-toolbar color="primary">
      <span>OutreachHub</span>
      <span class="spacer"></span>
      <a mat-button routerLink="/dashboard">Home</a>
      <a mat-button routerLink="/contacts">Contacts</a>
      <a mat-button routerLink="/templates">Templates</a>
      <a mat-button routerLink="/campaigns">Campaigns</a>
      <button mat-button (click)="logout()">Logout</button>
    </mat-toolbar>
    <div class="dashboard-container">
      <h1>Welcome to OutreachHub</h1>
      <p>Multi-tenant workspace portal prototype.</p>
      <mat-grid-list cols="3" rowHeight="200px">
        <mat-grid-tile>
          <mat-card>
            <mat-card-title>Campaigns per day</mat-card-title>
            <mat-card-content><canvas #campaignChart></canvas></mat-card-content>
          </mat-card>
        </mat-grid-tile>
        <mat-grid-tile>
          <mat-card>
            <mat-card-title>Messages per type per day</mat-card-title>
            <mat-card-content>Placeholder chart</mat-card-content>
          </mat-card>
        </mat-grid-tile>
        <mat-grid-tile>
          <mat-card>
            <mat-card-title>Contacts reached per day</mat-card-title>
            <mat-card-content>Placeholder chart</mat-card-content>
          </mat-card>
        </mat-grid-tile>
      </mat-grid-list>
      <mat-card>
        <mat-card-title>Recent 5 campaigns</mat-card-title>
        <mat-card-content>
          <table mat-table [dataSource]="recentCampaigns()">
            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef>Name</th>
              <td mat-cell *matCellDef="let element">{{element.name}}</td>
            </ng-container>
            <ng-container matColumnDef="targetTags">
              <th mat-header-cell *matHeaderCellDef>Target tags</th>
              <td mat-cell *matCellDef="let element">{{element.targetTags}}</td>
            </ng-container>
            <ng-container matColumnDef="date">
              <th mat-header-cell *matHeaderCellDef>Date</th>
              <td mat-cell *matCellDef="let element">{{element.date}}</td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="['name', 'targetTags', 'date']"></tr>
            <tr mat-row *matRowDef="let row; columns: ['name', 'targetTags', 'date']"></tr>
          </table>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .dashboard-container { padding: 20px; }
    .spacer { flex: 1 1 auto; }
    table { width: 100%; }
  `]
})
export class DashboardComponent {
  authService = inject(AuthService);
  user = this.authService.user$;

  recentCampaigns = signal([
    { name: 'Welcome Blast', targetTags: 'prospect, lead', date: '2025-09-05' },
    { name: 'Feature Update', targetTags: 'beta', date: '2025-09-03' }
  ]);

  logout() {
    this.authService.logout();
  }
}