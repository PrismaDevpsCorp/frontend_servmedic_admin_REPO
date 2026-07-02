import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AdminSession {
  userId: number;
  email: string;
  fullName: string;
  role: string;
  sessionToken: string;
  startedAt: string;
}

export interface AdminLoginRequest {
  username: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly sessionKey = 'servmedic_admin_session';
  private readonly apiUrl = environment.apiUrl;

  constructor(private readonly http: HttpClient) {}

  login(username: string, password: string): Observable<AdminSession> {
    const payload: AdminLoginRequest = {
      username: username.trim(),
      password
    };

    return this.http
      .post<AdminSession>(`${this.apiUrl}/api/public/auth/admin/login`, payload)
      .pipe(
        tap((session) => {
          localStorage.setItem(this.sessionKey, JSON.stringify(session));
        })
      );
  }

  logout(): void {
    localStorage.removeItem(this.sessionKey);
  }

  isLoggedIn(): boolean {
    return this.getSession() !== null;
  }

  getSession(): AdminSession | null {
    const rawSession = localStorage.getItem(this.sessionKey);

    if (!rawSession) {
      return null;
    }

    try {
      const session = JSON.parse(rawSession) as AdminSession;

      if (!session.sessionToken || session.role !== 'ADMIN') {
        localStorage.removeItem(this.sessionKey);
        return null;
      }

      return session;
    } catch {
      localStorage.removeItem(this.sessionKey);
      return null;
    }
  }
}