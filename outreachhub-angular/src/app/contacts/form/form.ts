import { Component, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatChipInputEvent, MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';

const API_BASE = 'http://localhost:3000';

export interface Contact {
  _id?: string;
  name: string;
  phoneNumber: string;
  tags: string[];
}

@Component({
  selector: 'app-contacts-form',
  standalone: true,
  imports: [ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatChipsModule, MatIconModule, CommonModule],
  template: `
    <div class="form-container">
      <mat-card class="form-card">
        <mat-card-header>
          <mat-card-title>{{ isEdit ? 'Edit Contact' : 'Add New Contact' }}</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="contactForm" (ngSubmit)="onSubmit()" class="contact-form">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Name</mat-label>
              <input matInput formControlName="name" required>
              <mat-error *ngIf="contactForm.get('name')?.hasError('required')">Name is required</mat-error>
            </mat-form-field>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Phone Number</mat-label>
              <input matInput formControlName="phoneNumber" required>
              <mat-error *ngIf="contactForm.get('phoneNumber')?.hasError('required')">Phone number is required</mat-error>
            </mat-form-field>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Tags</mat-label>
              <mat-chip-grid #chipGrid>
                <mat-chip-row *ngFor="let tag of tags()" (removed)="removeTag(tag)">
                  {{tag}}
                  <button matChipRemove>
                    <mat-icon>cancel</mat-icon>
                  </button>
                </mat-chip-row>
              </mat-chip-grid>
              <input placeholder="New tag..."
                     [matChipInputFor]="chipGrid"
                     (matChipInputTokenEnd)="addTag($event)"/>
            </mat-form-field>
            <div class="form-actions">
              <button mat-raised-button color="primary" type="submit" [disabled]="contactForm.invalid">
                {{ isEdit ? 'Update' : 'Save' }}
              </button>
              <a mat-button routerLink="/contacts" class="cancel-btn">Cancel</a>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .form-container { padding: 20px; }
    .form-card { width: 100%; max-width: 600px; }
    .contact-form { display: flex; flex-direction: column; gap: 16px; }
    .full-width { width: 100%; }
    .form-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
    .cancel-btn { color: gray; }
  `]
})
export class ContactsFormComponent implements OnInit {
  http = inject(HttpClient);
  fb = inject(FormBuilder);
  route = inject(ActivatedRoute);
  router = inject(Router);
  authService = inject(AuthService);

  contactForm: FormGroup;
  tags = signal<string[]>([]);
  isEdit = false;
  contactId = '';

  constructor() {
    this.contactForm = this.fb.group({
      name: ['', Validators.required],
      phoneNumber: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.contactId = params['id'];
      if (this.contactId) {
        this.isEdit = true;
        this.loadContact(this.contactId);
      }
    });
  }

  loadContact(id: string) {
    const token = this.authService.getToken();
    this.http.get<Contact>(`${API_BASE}/contacts/${id}`, { headers: { Authorization: `Bearer ${token}` } }).subscribe({
      next: (contact) => {
        this.contactForm.patchValue({
          name: contact.name,
          phoneNumber: contact.phoneNumber
        });
        this.tags.set(contact.tags);
      },
      error: (err) => console.error('Load contact failed', err)
    });
  }

  addTag(event: MatChipInputEvent): void {
    const value = (event.value || '').trim();
    if (value) {
      this.tags.update(current => [...current, value]);
    }
    event.chipInput!.clear();
  }

  removeTag(tagToRemove: string) {
    this.tags.update(current => current.filter(tag => tag !== tagToRemove));
  }

  onSubmit() {
    if (this.contactForm.invalid) return;

    const formValue = this.contactForm.value;
    const contactData = {
      name: formValue.name,
      phoneNumber: formValue.phoneNumber,
      tags: this.tags()
    };

    const token = this.authService.getToken();
    const method = this.isEdit ? 'PUT' : 'POST';
    const url = this.isEdit ? `${API_BASE}/contacts/${this.contactId}` : `${API_BASE}/contacts`;

    this.http.request(method, url, {
      body: contactData,
      headers: { Authorization: `Bearer ${token}` }
    }).subscribe({
      next: () => {
        alert(this.isEdit ? 'Contact updated!' : 'Contact added!');
        this.router.navigate(['/contacts']);
      },
      error: (err) => {
        console.error('Save failed', err);
        alert('Failed to save contact');
      }
    });
  }
}