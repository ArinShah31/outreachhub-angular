import { Component, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';

const API_BASE = 'http://localhost:3000';

export interface Campaign {
  _id?: string;
  name: string;
  status: string;
  templateId: string;
  contactIds: string[];
}

export interface Template {
  _id: string;
  name: string;
}

export interface Contact {
  _id: string;
  name: string;
}

@Component({
  selector: 'app-campaigns-form',
  standalone: true,
  imports: [ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSelectModule, CommonModule],
  template: `
    <div class="form-container">
      <mat-card class="form-card">
        <mat-card-header>
          <mat-card-title>{{ isEdit ? 'Edit Campaign' : 'Add New Campaign' }}</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="campaignForm" (ngSubmit)="onSubmit()" class="campaign-form">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Name</mat-label>
              <input matInput formControlName="name" required>
              <mat-error *ngIf="campaignForm.get('name')?.hasError('required')">Name is required</mat-error>
            </mat-form-field>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Status</mat-label>
              <mat-select formControlName="status" required>
                <mat-option value="draft">Draft</mat-option>
                <mat-option value="sending">Sending</mat-option>
                <mat-option value="sent">Sent</mat-option>
                <mat-option value="paused">Paused</mat-option>
              </mat-select>
              <mat-error *ngIf="campaignForm.get('status')?.hasError('required')">Status is required</mat-error>
            </mat-form-field>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Template</mat-label>
              <mat-select formControlName="templateId" required>
                <mat-option *ngFor="let template of templates()" [value]="template._id">{{ template.name }}</mat-option>
              </mat-select>
              <mat-error *ngIf="campaignForm.get('templateId')?.hasError('required')">Template is required</mat-error>
            </mat-form-field>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Contacts</mat-label>
              <mat-select formControlName="contactIds" multiple required>
                <mat-option *ngFor="let contact of contacts()" [value]="contact._id">{{ contact.name }}</mat-option>
              </mat-select>
              <mat-error *ngIf="campaignForm.get('contactIds')?.hasError('required')">Select at least one contact</mat-error>
            </mat-form-field>
            <div class="form-actions">
              <button mat-raised-button color="primary" type="submit" [disabled]="campaignForm.invalid">
                {{ isEdit ? 'Update' : 'Save' }}
              </button>
              <a mat-button routerLink="/campaigns" class="cancel-btn">Cancel</a>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .form-container { padding: 20px; }
    .form-card { width: 100%; max-width: 600px; }
    .campaign-form { display: flex; flex-direction: column; gap: 16px; }
    .full-width { width: 100%; }
    .form-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
    .cancel-btn { color: gray; }
  `]
})
export class CampaignsFormComponent implements OnInit {
  http = inject(HttpClient);
  fb = inject(FormBuilder);
  route = inject(ActivatedRoute);
  router = inject(Router);
  authService = inject(AuthService);

  campaignForm: FormGroup;
  isEdit = false;
  campaignId = '';

  templates = signal<Template[]>([]);
  contacts = signal<Contact[]>([]);

  constructor() {
    this.campaignForm = this.fb.group({
      name: ['', Validators.required],
      status: ['', Validators.required],
      templateId: ['', Validators.required],
      contactIds: [[], Validators.required]
    });
  }

  ngOnInit() {
    this.loadTemplates();
    this.loadContacts();
    this.route.params.subscribe(params => {
      this.campaignId = params['id'];
      if (this.campaignId) {
        this.isEdit = true;
        this.loadCampaign(this.campaignId);
      }
    });
  }

  loadTemplates() {
    const token = this.authService.getToken();
    this.http.get<Template[]>(`${API_BASE}/message-templates`, { headers: { Authorization: `Bearer ${token}` } }).subscribe({
      next: (data) => this.templates.set(data),
      error: (err) => console.error('Load templates failed', err)
    });
  }

  loadContacts() {
    const token = this.authService.getToken();
    this.http.get<Contact[]>(`${API_BASE}/contacts`, { headers: { Authorization: `Bearer ${token}` } }).subscribe({
      next: (data) => this.contacts.set(data),
      error: (err) => console.error('Load contacts failed', err)
    });
  }

  loadCampaign(id: string) {
    const token = this.authService.getToken();
    this.http.get<Campaign>(`${API_BASE}/campaigns/${id}`, { headers: { Authorization: `Bearer ${token}` } }).subscribe({
      next: (campaign) => {
        this.campaignForm.patchValue({
          name: campaign.name,
          status: campaign.status,
          templateId: campaign.templateId,
          contactIds: campaign.contactIds
        });
      },
      error: (err) => console.error('Load campaign failed', err)
    });
  }

  onSubmit() {
    if (this.campaignForm.invalid) return;

    const formValue = this.campaignForm.value;
    const campaignData = {
      name: formValue.name,
      status: formValue.status,
      templateId: formValue.templateId,
      contactIds: formValue.contactIds
    };

    const token = this.authService.getToken();
    const method = this.isEdit ? 'PUT' : 'POST';
    const url = this.isEdit ? `${API_BASE}/campaigns/${this.campaignId}` : `${API_BASE}/campaigns`;

    this.http.request(method, url, {
      body: campaignData,
      headers: { Authorization: `Bearer ${token}` }
    }).subscribe({
      next: () => {
        alert(this.isEdit ? 'Campaign updated!' : 'Campaign added!');
        this.router.navigate(['/campaigns']);
      },
      error: (err) => {
        console.error('Save failed', err);
        alert('Failed to save campaign');
      }
    });
  }
}