import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';

const API_BASE = 'http://localhost:3000';  // Your NestJS backend

export interface User {
  username: string;
  role: 'editor' | 'viewer';
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private userSubject = new BehaviorSubject<User | null>(null);
  public user$ = this.userSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        this.userSubject.next({ username: payload.username, role: payload.role });
      } catch {
        this.userSubject.next(null);
      }
    }
  }

  login(username: string, password: string): Observable<any> {
    return this.http.post(`${API_BASE}/auth/login`, { username, password }).pipe(
      tap((response: any) => {
        const token = response?.access_token || response?.accessToken || response?.token || response?.access;
        if (token) {
          localStorage.setItem('token', token);
          // try to set user from response.user or token payload
          const userFromResp = response?.user;
          if (userFromResp && userFromResp.username) {
            this.userSubject.next({ username: userFromResp.username, role: userFromResp.role });
          } else {
            try {
              const payload = JSON.parse(atob(token.split('.')[1]));
              this.userSubject.next({ username: payload.username, role: payload.role });
            } catch {
              this.userSubject.next(null);
            }
          }
        }
      })
    );
  }

  logout(): void {
    localStorage.removeItem('token');
    this.userSubject.next(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }

  isEditor(): boolean {
    return this.userSubject.value?.role === 'editor';
  }
}