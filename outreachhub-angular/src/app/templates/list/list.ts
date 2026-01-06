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

export interface Template {
  _id: string;
  name: string;
  subject: string;
  body: string;
}

@Component({
  selector: 'app-templates-list',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule, MatIconModule, MatPaginatorModule, RouterLink],
  template: `
    <div class="templates-container">
      <div class="header">
        <h2>Templates ({{ templates().length }})</h2>
        <button mat-raised-button color="primary" routerLink="/templates/form">
          <mat-icon>add</mat-icon>
          Add Template
        </button>
      </div>
      <table mat-table [dataSource]="templates()" class="mat-elevation-z8">
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef>Name</th>
          <td mat-cell *matCellDef="let template">{{ template.name }}</td>
        </ng-container>
        <ng-container matColumnDef="subject">
          <th mat-header-cell *matHeaderCellDef>Subject</th>
          <td mat-cell *matCellDef="let template">{{ template.subject }}</td>
        </ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Actions</th>
          <td mat-cell *matCellDef="let template">
            <button mat-icon-button color="primary" routerLink="/templates/form/{{template._id}}">
              <mat-icon>edit</mat-icon>
            </button>
            <button mat-icon-button color="warn" (click)="delete(template)">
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
    .templates-container { padding: 20px; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    table { width: 100%; margin-bottom: 20px; }
    button { margin-right: 8px; }
  `]
})
export class TemplatesListComponent implements OnInit {
  http = inject(HttpClient);
  auth = inject(AuthService);
  router = inject(Router);

  templates = signal<Template[]>([]);
  displayedColumns = ['name', 'subject', 'actions'];

  ngOnInit() {
    this.loadTemplates();
  }

  loadTemplates() {
    const token = this.auth.getToken();
    this.http.get<Template[]>(`${API_BASE}/message-templates`, { headers: { Authorization: `Bearer ${token}` } }).subscribe({
      next: (data) => this.templates.set(data),
      error: (err) => console.error('Failed to load templates', err)
    });
  }

  delete(template: Template) {
    if (!template._id || !confirm('Are you sure?')) return;
    const token = this.auth.getToken();
    this.http.delete(`${API_BASE}/message-templates/${template._id}`, { headers: { Authorization: `Bearer ${token}` } }).subscribe({
      next: () => {
        this.loadTemplates();  // Refresh list after delete
        alert('Template deleted!');
      },
      error: (err) => console.error('Delete failed', err)
    });
  }
}