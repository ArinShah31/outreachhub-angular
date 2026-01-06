import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';

const API_BASE = 'http://localhost:3000';

export interface Template {
  _id?: string;
  name: string;
  subject: string;
  body: string;
}

@Component({
  selector: 'app-templates-form',
  standalone: true,
  imports: [ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, CommonModule],
  template: `
    <div class="form-container">
      <mat-card class="form-card">
        <mat-card-header>
          <mat-card-title>{{ isEdit ? 'Edit Template' : 'Add New Template' }}</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="templateForm" (ngSubmit)="onSubmit()" class="template-form">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Name</mat-label>
              <input matInput formControlName="name" required>
              <mat-error *ngIf="templateForm.get('name')?.hasError('required')">Name is required</mat-error>
            </mat-form-field>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Subject</mat-label>
              <input matInput formControlName="subject" required>
              <mat-error *ngIf="templateForm.get('subject')?.hasError('required')">Subject is required</mat-error>
            </mat-form-field>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Body</mat-label>
              <textarea matInput formControlName="body" rows="10" required></textarea>
              <mat-error *ngIf="templateForm.get('body')?.hasError('required')">Body is required</mat-error>
            </mat-form-field>
            <div class="form-actions">
              <button mat-raised-button color="primary" type="submit" [disabled]="templateForm.invalid">
                {{ isEdit ? 'Update' : 'Save' }}
              </button>
              <a mat-button routerLink="/templates" class="cancel-btn">Cancel</a>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .form-container { padding: 20px; }
    .form-card { width: 100%; max-width: 600px; }
    .template-form { display: flex; flex-direction: column; gap: 16px; }
    .full-width { width: 100%; }
    .form-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
    .cancel-btn { color: gray; }
  `]
})
export class TemplatesFormComponent implements OnInit {
  http = inject(HttpClient);
  fb = inject(FormBuilder);
  route = inject(ActivatedRoute);
  router = inject(Router);
  authService = inject(AuthService);

  templateForm: FormGroup;
  isEdit = false;
  templateId = '';

  constructor() {
    this.templateForm = this.fb.group({
      name: ['', Validators.required],
      subject: ['', Validators.required],
      body: ['', Validators.required],
    });
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.templateId = params['id'];
      if (this.templateId) {
        this.isEdit = true;
        this.loadTemplate(this.templateId);
      }
    });
  }

  loadTemplate(id: string) {
    const token = this.authService.getToken();
    this.http.get<Template>(`${API_BASE}/message-templates/${id}`, { headers: { Authorization: `Bearer ${token}` } }).subscribe({
      next: (template) => {
        this.templateForm.patchValue({
          name: template.name,
          subject: template.subject,
          body: template.body
        });
      },
      error: (err) => console.error('Load template failed', err)
    });
  }

  onSubmit() {
    if (this.templateForm.invalid) return;

    const formValue = this.templateForm.value;
    const templateData = {
      name: formValue.name,
      subject: formValue.subject,
      body: formValue.body
    };

    const token = this.authService.getToken();
    const method = this.isEdit ? 'PUT' : 'POST';
    const url = this.isEdit ? `${API_BASE}/message-templates/${this.templateId}` : `${API_BASE}/message-templates`;

    this.http.request(method, url, {
      body: templateData,
      headers: { Authorization: `Bearer ${token}` }
    }).subscribe({
      next: () => {
        alert(this.isEdit ? 'Template updated!' : 'Template added!');
        this.router.navigate(['/templates']);
      },
      error: (err) => {
        console.error('Save failed', err);
        alert('Failed to save template');
      }
    });
  }
}