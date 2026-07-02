import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AdminSpecialist, UpdateSpecialistStatusRequest } from '../models/admin-specialist.model';

@Injectable({
  providedIn: 'root'
})
export class SpecialistsService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private readonly http: HttpClient) {}

  list(status?: string): Observable<AdminSpecialist[]> {
    const query = status ? `?status=${status}` : '';
    return this.http.get<AdminSpecialist[]>(`${this.apiUrl}/api/admin/specialists${query}`);
  }

  updateStatus(specialistProfileId: number, status: string): Observable<AdminSpecialist> {
    const body: UpdateSpecialistStatusRequest = { status };

    return this.http.patch<AdminSpecialist>(
      `${this.apiUrl}/api/admin/specialists/${specialistProfileId}/status`,
      body
    );
  }
}