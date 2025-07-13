import { Component } from "@angular/core"
import { RouterOutlet } from "@angular/router"
import { MatToolbarModule } from "@angular/material/toolbar"
import { MatButtonModule } from "@angular/material/button"
import { MatIconModule } from "@angular/material/icon"
import { MatSidenavModule } from "@angular/material/sidenav"
import { MatListModule } from "@angular/material/list"
import { CommonModule } from "@angular/common"

@Component({
  selector: "app-root",
  standalone: true,
  imports: [
    RouterOutlet,
    CommonModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatSidenavModule,
    MatListModule,
  ],
  template: `
    <mat-sidenav-container class="sidenav-container">
      <mat-sidenav #drawer class="sidenav" fixedInViewport="true">
        <mat-toolbar>Menu</mat-toolbar>
        <mat-nav-list>
          <a mat-list-item routerLink="/dashboard">
            <mat-icon>dashboard</mat-icon>
            <span>Dashboard</span>
          </a>
          <a mat-list-item routerLink="/salons">
            <mat-icon>store</mat-icon>
            <span>Salons</span>
          </a>
          <a mat-list-item routerLink="/appointments">
            <mat-icon>event</mat-icon>
            <span>Rendez-vous</span>
          </a>
          <a mat-list-item routerLink="/users">
            <mat-icon>people</mat-icon>
            <span>Utilisateurs</span>
          </a>
          <a mat-list-item routerLink="/availability">
            <mat-icon>schedule</mat-icon>
            <span>Disponibilités</span>
          </a>
        </mat-nav-list>
      </mat-sidenav>
      
      <mat-sidenav-content>
        <mat-toolbar color="primary">
          <button
            type="button"
            aria-label="Toggle sidenav"
            mat-icon-button
            (click)="drawer.toggle()">
            <mat-icon aria-label="Side nav toggle icon">menu</mat-icon>
          </button>
          <span>Salon Management System</span>
        </mat-toolbar>
        
        <div class="content">
          <router-outlet></router-outlet>
        </div>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [
    `
    .sidenav-container {
      height: 100vh;
    }
    
    .sidenav {
      width: 250px;
    }
    
    .content {
      padding: 20px;
    }
    
    mat-toolbar {
      position: sticky;
      top: 0;
      z-index: 1;
    }
  `,
  ],
})
export class AppComponent {
  title = "salon-frontend"
}
