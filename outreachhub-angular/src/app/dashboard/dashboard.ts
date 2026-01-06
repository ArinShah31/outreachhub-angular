import { Component, inject, signal, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { AuthService } from '../services/auth.service';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

const API_BASE = 'http://localhost:3000';

interface Campaign {
  _id: string;
  name: string;
  status: string;
  templateId: string;
  contactIds: string[];
  createdAt: string;
  targetTags?: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatTableModule],
  template: `
    <div class="dashboard-container">
      <h1>Welcome to OutreachHub</h1>
      <p>Multi-tenant workspace portal prototype.</p>

      <mat-card class="stats-card">
        <mat-card-header>
          <mat-card-title>Platform Overview</mat-card-title>
        </mat-card-header>
        <mat-card-content class="chart-content">
          <canvas id="overviewChart" class="chart-canvas"></canvas>
        </mat-card-content>
      </mat-card>

      <mat-card>
        <mat-card-title>Recent 5 Campaigns</mat-card-title>
        <mat-card-content>
          <table mat-table [dataSource]="recentCampaigns()" class="mat-elevation-z8">
            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef>Name</th>
              <td mat-cell *matCellDef="let element">{{element.name}}</td>
            </ng-container>
            <ng-container matColumnDef="targetTags">
              <th mat-header-cell *matHeaderCellDef>Target tags</th>
              <td mat-cell *matCellDef="let element">{{element.targetTags || 'N/A'}}</td>
            </ng-container>
            <ng-container matColumnDef="date">
              <th mat-header-cell *matHeaderCellDef>Date</th>
              <td mat-cell *matCellDef="let element">{{element.createdAt | date: 'yyyy-MM-dd'}}</td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
          </table>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 20px;
      max-width: 1000px;
      margin: 0 auto;
      text-align: center;
    }
    .stats-card {
      margin-bottom: 30px;
    }
    .chart-content {
      display: flex;
      justify-content: center;
      padding: 20px 0;
    }
    .chart-canvas {
      max-width: 600px !important;
      max-height: 300px !important;
      width: 100% !important;
      height: auto !important;
    }
    table {
      width: 100%;
      margin-top: 20px;
    }
    h1, p {
      margin-bottom: 20px;
    }
  `]
})
export class DashboardComponent implements OnInit, AfterViewInit {
  http = inject(HttpClient);
  authService = inject(AuthService);

  recentCampaigns = signal<Campaign[]>([]);
  displayedColumns = ['name', 'targetTags', 'date'];

  totalCounts = signal({ contacts: 0, templates: 0, campaigns: 0 });
  private chart: Chart | null = null;

  ngOnInit() {
    this.loadData();
  }

  ngAfterViewInit() {
    this.initOrUpdateChart();
  }

  loadData() {
    const token = this.authService.getToken();
    if (!token) return;

    const headers = { headers: { Authorization: `Bearer ${token}` } };

    let loaded = 0;
    const totalRequests = 3;

    const tryInitChart = () => {
      loaded++;
      if (loaded === totalRequests) {
        this.initOrUpdateChart();
      }
    };

    this.http.get<any[]>(`${API_BASE}/contacts`, headers).subscribe({
      next: (data) => {
        this.totalCounts.update(c => ({ ...c, contacts: data.length }));
        tryInitChart();
      },
      error: () => tryInitChart()
    });

    this.http.get<any[]>(`${API_BASE}/message-templates`, headers).subscribe({
      next: (data) => {
        this.totalCounts.update(c => ({ ...c, templates: data.length }));
        tryInitChart();
      },
      error: () => tryInitChart()
    });

    this.http.get<Campaign[]>(`${API_BASE}/campaigns`, headers).subscribe({
      next: (campaigns) => {
        this.totalCounts.update(c => ({ ...c, campaigns: campaigns.length }));

        const sorted = campaigns.sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        const recent = sorted.slice(0, 5);

        this.http.get<any[]>(`${API_BASE}/contacts`, headers).subscribe({
          next: (contacts) => {
            const contactMap = new Map(contacts.map(c => [c._id, c.tags]));
            recent.forEach(campaign => {
              const allTags = new Set<string>();
              campaign.contactIds.forEach(id => {
                const tags = contactMap.get(id) || [];
                tags.forEach((tag: string) => allTags.add(tag));
              });
              campaign.targetTags = allTags.size > 0 ? Array.from(allTags).join(', ') : 'N/A';
            });
            this.recentCampaigns.set(recent);
            tryInitChart();
          }
        });
      },
      error: () => tryInitChart()
    });
  }

  initOrUpdateChart() {
    const ctx = document.getElementById('overviewChart') as HTMLCanvasElement;
    if (this.chart) {
      this.chart.destroy();
    }

    this.chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Contacts', 'Templates', 'Campaigns'],
        datasets: [{
          label: 'Total Count',
          data: [
            this.totalCounts().contacts,
            this.totalCounts().templates,
            this.totalCounts().campaigns
          ],
          backgroundColor: ['#42A5F5', '#66BB6A', '#FFA726'],
          borderColor: ['#1E88E5', '#43A047', '#FB8C00'],
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,  // Important for fixed size
        plugins: {
          legend: { display: false },
          title: { display: true, text: 'Platform Overview', font: { size: 18 } }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1 }
          }
        }
      }
    });
  }
}