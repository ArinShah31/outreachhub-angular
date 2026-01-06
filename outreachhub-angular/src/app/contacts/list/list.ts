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

export interface Contact {
  _id: string;
  name: string;
  phoneNumber: string;
  tags: string[];
}

@Component({
  selector: 'app-contacts-list',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule, MatIconModule, MatPaginatorModule, RouterLink],
  template: `
    <div class="contacts-container">
      <div class="header">
        <h2>Contacts ({{ contacts().length }})</h2>
        <button mat-raised-button color="primary" routerLink="/contacts/form">
          <mat-icon>add</mat-icon>
          Add Contact
        </button>
      </div>
      <table mat-table [dataSource]="contacts()" class="mat-elevation-z8">
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef>Name</th>
          <td mat-cell *matCellDef="let contact">{{ contact.name }}</td>
        </ng-container>
        <ng-container matColumnDef="phoneNumber">
          <th mat-header-cell *matHeaderCellDef>Phone</th>
          <td mat-cell *matCellDef="let contact">{{ contact.phoneNumber }}</td>
        </ng-container>
        <ng-container matColumnDef="tags">
          <th mat-header-cell *matHeaderCellDef>Tags</th>
          <td mat-cell *matCellDef="let contact">{{ contact.tags.join(', ') }}</td>
        </ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Actions</th>
          <td mat-cell *matCellDef="let contact">
            <button mat-icon-button color="primary" routerLink="/contacts/form/{{contact._id}}">
              <mat-icon>edit</mat-icon>
            </button>
            <button mat-icon-button color="warn" (click)="deleteContact(contact)">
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
    .contacts-container { padding: 20px; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    table { width: 100%; margin-bottom: 20px; }
    button { margin-right: 8px; }
  `]
})
export class ContactsListComponent implements OnInit {
  http = inject(HttpClient);
  auth = inject(AuthService);
  router = inject(Router);

  contacts = signal<Contact[]>([]);
  displayedColumns = ['name', 'phoneNumber', 'tags', 'actions'];

  ngOnInit() {
    this.loadContacts();
  }

  loadContacts() {
    const token = this.auth.getToken();
    if (!token) {
      this.router.navigate(['/login']);
      return;
    }
    this.http.get<Contact[]>(`${API_BASE}/contacts`, { headers: { Authorization: `Bearer ${token}` } }).subscribe({
      next: (data) => this.contacts.set(data),
      error: (err) => console.error('Failed to load contacts', err)
    });
  }

  deleteContact(contact: Contact) {
    if (!contact._id || !confirm('Are you sure?')) return;
    const token = this.auth.getToken();
    this.http.delete(`${API_BASE}/contacts/${contact._id}`, { headers: { Authorization: `Bearer ${token}` } }).subscribe({
      next: () => {
        this.loadContacts();  // Refresh list after delete
        alert('Contact deleted successfully!');
      },
      error: (err) => {
        console.error('Delete failed', err);
        alert('Failed to delete contact');
      }
    });
  }
}