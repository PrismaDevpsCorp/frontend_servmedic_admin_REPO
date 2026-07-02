import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AdminSession, AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.scss'
})
export class AdminLayoutComponent {
  session: AdminSession | null = null;

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router
  ) {
    this.session = this.authService.getSession();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigateByUrl('/login');
  }
}