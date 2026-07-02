import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { AdminRating, AdminRatingSummary } from '../../core/models/admin-rating.model';
import { RatingsService } from '../../core/services/ratings.service';

@Component({
  selector: 'app-ratings',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ratings.component.html',
  styleUrl: './ratings.component.scss'
})
export class RatingsComponent implements OnInit {
  ratings: AdminRating[] = [];
  summary: AdminRatingSummary | null = null;
  loading = true;
  errorMessage = '';
  selectedRatingType = '';

  readonly ratingTypes = [
    { value: '', label: 'Todas' },
    { value: 'PATIENT_TO_SPECIALIST', label: 'Paciente a especialista' },
    { value: 'SPECIALIST_TO_PATIENT', label: 'Especialista a paciente' }
  ];

  constructor(
    private readonly ratingsService: RatingsService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadRatings();
  }

  loadRatings(ratingType = this.selectedRatingType): void {
    this.loading = true;
    this.errorMessage = '';
    this.selectedRatingType = ratingType;
    this.changeDetectorRef.detectChanges();

    this.ratingsService.dashboard(ratingType).subscribe({
      next: (response) => {
        this.ratings = response.ratings;
        this.summary = response.summary;
        this.loading = false;
        this.changeDetectorRef.detectChanges();
      },
      error: (error) => {
        console.error('Error cargando calificaciones:', error);
        this.errorMessage = `No se pudo cargar calificaciones. Status: ${error.status}.`;
        this.loading = false;
        this.changeDetectorRef.detectChanges();
      }
    });
  }

  ratingTypeLabel(ratingType: string): string {
    const labels: Record<string, string> = {
      PATIENT_TO_SPECIALIST: 'Paciente → Especialista',
      SPECIALIST_TO_PATIENT: 'Especialista → Paciente'
    };

    return labels[ratingType] ?? ratingType;
  }

  ratingTypeClass(ratingType: string): string {
    return ratingType.toLowerCase().replaceAll('_', '-');
  }

  scoreStars(score: number): string {
    return '★'.repeat(score) + '☆'.repeat(Math.max(0, 5 - score));
  }

  roundedScore(value: number | null | undefined): number {
    return Math.round(value ?? 0);
  }

  number(value: number | null | undefined): string {
    return (value ?? 0).toFixed(2);
  }
}