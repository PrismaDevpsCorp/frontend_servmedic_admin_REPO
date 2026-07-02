import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AdminPatient } from '../models/admin-patient.model';

@Injectable({
  providedIn: 'root'
})
export class PatientsService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private readonly http: HttpClient) {}

  list(search?: string): Observable<AdminPatient[]> {
    const query = search && search.trim()
      ? `?search=${encodeURIComponent(search.trim())}`
      : '';

    return this.http.get<AdminPatient[]>(`${this.apiUrl}/api/admin/patients${query}`);
  }
}