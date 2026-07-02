import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AdminMedicalRequest } from '../models/admin-medical-request.model';

@Injectable({
  providedIn: 'root'
})
export class MedicalRequestsService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private readonly http: HttpClient) {}

  list(status?: string): Observable<AdminMedicalRequest[]> {
    const query = status ? `?status=${status}` : '';
    return this.http.get<AdminMedicalRequest[]>(`${this.apiUrl}/api/admin/medical-requests${query}`);
  }
}