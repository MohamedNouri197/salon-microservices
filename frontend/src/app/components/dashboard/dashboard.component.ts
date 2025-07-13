import { Component, type OnInit } from "@angular/core"
import { CommonModule } from "@angular/common"
import { MatCardModule } from "@angular/material/card"
import { MatIconModule } from "@angular/material/icon"
import { MatButtonModule } from "@angular/material/button"
import type { UserService } from "../../services/user.service"

@Component({
  selector: "app-dashboard",
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule],
  template: `
    <div class="dashboard">
      <h1>Dashboard</h1>
      
      <div class="stats-grid">
        <mat-card class="stat-card">
          <mat-card-header>
            <mat-icon>people</mat-icon>
            <mat-card-title>Total Utilisateurs</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="stat-number">{{totalUsers}}</div>
          </mat-card-content>
        </mat-card>
        
        <mat-card class="stat-card">
          <mat-card-header>
            <mat-icon>event</mat-icon>
            <mat-card-title>Rendez-vous Aujourd'hui</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="stat-number">{{todayAppointments}}</div>
          </mat-card-content>
        </mat-card>
        
        <mat-card class="stat-card">
          <mat-card-header>
            <mat-icon>store</mat-icon>
            <mat-card-title>Salons Actifs</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="stat-number">{{activeSalons}}</div>
          </mat-card-content>
        </mat-card>
        
        <mat-card class="stat-card">
          <mat-card-header>
            <mat-icon>work</mat-icon>
            <mat-card-title>Employés</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="stat-number">{{totalEmployees}}</div>
          </mat-card-content>
        </mat-card>
      </div>
      
      <div class="recent-activities">
        <mat-card>
          <mat-card-header>
            <mat-card-title>Activités Récentes</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="activity-list">
              <div class="activity-item" *ngFor="let activity of recentActivities">
                <mat-icon>{{activity.icon}}</mat-icon>
                <span>{{activity.message}}</span>
                <span class="activity-time">{{activity.time}}</span>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [
    `
    .dashboard {
      padding: 20px;
    }
    
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }
    
    .stat-card {
      text-align: center;
    }
    
    .stat-card mat-card-header {
      justify-content: center;
      align-items: center;
      gap: 10px;
    }
    
    .stat-number {
      font-size: 2.5em;
      font-weight: bold;
      color: #3f51b5;
    }
    
    .activity-list {
      max-height: 300px;
      overflow-y: auto;
    }
    
    .activity-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 0;
      border-bottom: 1px solid #eee;
    }
    
    .activity-time {
      margin-left: auto;
      color: #666;
      font-size: 0.9em;
    }
  `,
  ],
})
export class DashboardComponent implements OnInit {
  totalUsers = 0
  todayAppointments = 12
  activeSalons = 3
  totalEmployees = 0

  recentActivities = [
    { icon: "person_add", message: "Nouvel utilisateur inscrit", time: "Il y a 2h" },
    { icon: "event", message: "Rendez-vous confirmé", time: "Il y a 3h" },
    { icon: "store", message: "Nouveau salon ajouté", time: "Il y a 5h" },
    { icon: "schedule", message: "Disponibilité mise à jour", time: "Il y a 1j" },
  ]

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadStats()
  }

  loadStats(): void {
    this.userService.getAllUsers().subscribe((users) => {
      this.totalUsers = users.length
      this.totalEmployees = users.filter((u) => u.role === "EMPLOYEE").length
    })
  }
}
