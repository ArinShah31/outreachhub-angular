import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule } from '@angular/material/paginator';
import { AuthService } from '../../services/auth.service';

const API_BASE = 'http://localhost:3000';

export interface Campaign {
  _id: string;
  name: string;
  status: string;
  templateId: string;
  contactIds: string[];
}

@Component({
  selector: 'app-campaigns-list',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule, MatIconModule, MatPaginatorModule, RouterLink],
  template: `
    <div class="campaigns-container">
      <div class="header">
        <h2>Campaigns ({{ campaigns().length }})</h2>
        <button mat-raised-button color="primary" routerLink="/campaigns/form">
          <mat-icon>add</mat-icon>
          Add Campaign
        </button>
      </div>
      <table mat-table [dataSource]="campaigns()" class="mat-elevation-z8">
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef>Name</th>
          <td mat-cell *matCellDef="let campaign">{{ campaign.name }}</td>
        </ng-container>
        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef>Status</th>
          <td mat-cell *matCellDef="let campaign">{{ campaign.status }}</td>
        </ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Actions</th>
          <td mat-cell *matCellDef="let campaign">
            <button mat-icon-button color="primary" routerLink="/campaigns/form/{{campaign._id}}">
              <mat-icon>edit</mat-icon>
            </button>
            <button mat-icon-button color="warn" (click)="delete(campaign)">
              <mat-icon>delete</mat-icon>
            </button>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
      </table>
      <mat-paginator [pageSizeOptions]="[5, 10, 20]" showFirstLastButtons></mat-paginator>
    </div>
  `,
  styles: [`
    .campaigns-container { padding: 20px; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    table { width: 100%; margin-bottom: 20px; }
    button { margin-right: 8px; }
  `]
})
export class CampaignsListComponent implements OnInit {
  http = inject(HttpClient);
  auth = inject(AuthService);
  router = inject(Router);

  campaigns = signal<Campaign[]>([]);
  displayedColumns = ['name', 'status', 'actions'];

  ngOnInit() {
    this.loadCampaigns();
  }

  loadCampaigns() {
    const token = this.auth.getToken();
    this.http.get<Campaign[]>(`${API_BASE}/campaigns`, { headers: { Authorization: `Bearer ${token}` } }).subscribe({
      next: (data) => this.campaigns.set(data),
      error: (err) => console.error('Failed to load campaigns', err)
    });
  }

  delete(campaign: Campaign) {
    if (!campaign._id || !confirm('Are you sure?')) return;
    const token = this.auth.getToken();
    this.http.delete(`${API_BASE}/campaigns/${campaign._id}`, { headers: { Authorization: `Bearer ${token}` } }).subscribe({
      next: () => {
        this.loadCampaigns();
        alert('Campaign deleted!');
      },
      error: (err) => console.error('Delete failed', err)
    });
  }
}