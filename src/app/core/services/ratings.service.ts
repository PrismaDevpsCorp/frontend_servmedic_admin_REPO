import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AdminRating, AdminRatingSummary } from '../models/admin-rating.model';

@Injectable({
  providedIn: 'root'
})
export class RatingsService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private readonly http: HttpClient) {}

  list(ratingType?: string): Observable<AdminRating[]> {
    const query = ratingType ? `?ratingType=${ratingType}` : '';
    return this.http.get<AdminRating[]>(`${this.apiUrl}/api/admin/ratings${query}`);
  }

  summary(ratingType?: string): Observable<AdminRatingSummary> {
    const query = ratingType ? `?ratingType=${ratingType}` : '';
    return this.http.get<AdminRatingSummary>(`${this.apiUrl}/api/admin/ratings/summary${query}`);
  }

  dashboard(ratingType?: string): Observable<{
    ratings: AdminRating[];
    summary: AdminRatingSummary;
  }> {
    return forkJoin({
      ratings: this.list(ratingType),
      summary: this.summary(ratingType)
    });
  }
}