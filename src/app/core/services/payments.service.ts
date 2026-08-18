import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AdminPayment,
  AdminPaymentSummary
} from '../models/admin-payment.model';

@Injectable({
  providedIn: 'root'
})
export class PaymentsService {
  private readonly apiUrl = environment.apiUrl;

  constructor(
    private readonly http: HttpClient
  ) {}

  list(
    status?: string
  ): Observable<AdminPayment[]> {
    const query =
      status
        ? `?status=${encodeURIComponent(status)}`
        : '';

    return this.http.get<AdminPayment[]>(
      `${this.apiUrl}/api/admin/payments${query}`
    );
  }

  summary(): Observable<AdminPaymentSummary> {
    return this.http.get<AdminPaymentSummary>(
      `${this.apiUrl}/api/admin/payments/summary`
    );
  }

  dashboard(
    status?: string
  ): Observable<{
    payments: AdminPayment[];
    summary: AdminPaymentSummary;
  }> {
    return forkJoin({
      payments: this.list(status),
      summary: this.summary()
    });
  }
}