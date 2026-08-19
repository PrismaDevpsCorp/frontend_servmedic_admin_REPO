import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminSpecialist } from '../../core/models/admin-specialist.model';
import { SpecialistsService } from '../../core/services/specialists.service';

@Component({
  selector: 'app-specialists',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './specialists.component.html',
  styleUrl: './specialists.component.scss'
})
export class SpecialistsComponent implements OnInit {
  specialists: AdminSpecialist[] = [];
  private allSpecialists: AdminSpecialist[] = [];

  loading = true;
  errorMessage = '';
  selectedStatus = '';
  searchText = '';

  readonly statuses = [
    { value: '', label: 'Todos' },
    { value: 'PENDING_VALIDATION', label: 'Pendiente validación' },
    { value: 'PENDING_INTERVIEW', label: 'Pendiente entrevista' },
    { value: 'ACTIVE', label: 'Activos' },
    { value: 'SUSPENDED', label: 'Suspendidos' },
    { value: 'REJECTED_INHABILITATION', label: 'Rechazado por inhabilitación' },
    { value: 'REJECTED_EVALUATION', label: 'Rechazado por evaluación' }
  ];

  constructor(
    private readonly specialistsService: SpecialistsService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadSpecialists();
  }

  loadSpecialists(status = this.selectedStatus): void {
    this.loading = true;
    this.errorMessage = '';
    this.selectedStatus = status;
    this.changeDetectorRef.detectChanges();

    this.specialistsService.list(status).subscribe({
      next: (specialists) => {
        this.allSpecialists = specialists;
        this.applySearch();
        this.loading = false;
        this.changeDetectorRef.detectChanges();
      },
      error: (error) => {
        console.error('Error cargando especialistas:', error);
        this.errorMessage = `No se pudo cargar especialistas. Status: ${error.status}.`;
        this.loading = false;
        this.changeDetectorRef.detectChanges();
      }
    });
  }

  applySearch(): void {
    const terms =
      this.searchTerms(
        this.searchText
      );

    if (terms.length === 0) {
      this.specialists =
        [...this.allSpecialists];

      return;
    }

    this.specialists =
      this.allSpecialists.filter(
        (specialist) => {

          const searchable =
            [
              specialist.specialistProfileId,
              specialist.userId,
              specialist.fullName,
              specialist.email,
              specialist.dni,
              specialist.mobilePhone,
              specialist.professionCode,
              specialist.professionName,
              specialist.collegeNumber,
              specialist.status,
              specialist.available
                ? 'disponible'
                : 'no disponible',
              specialist.ratingAverage,
              specialist.ratingCount
            ]
            .map(
              (value) =>
                this.normalizeSearch(
                  value
                )
            )
            .join(' ');

          return terms.every(
            (term) =>
              searchable.includes(
                term
              )
          );
        }
      );
  }

  clearSearch(): void {
    this.searchText = '';
    this.applySearch();
  }

  private searchTerms(
    value: unknown
  ): string[] {

    return this.normalizeSearch(
      value
    )
    .split(/\s+/)
    .filter(
      (term) =>
        Boolean(term)
    );
  }

  private normalizeSearch(
    value: unknown
  ): string {

    return String(
      value ?? ''
    )
    .normalize('NFD')
    .replace(
      /[\u0300-\u036f]/g,
      ''
    )
    .toLowerCase()
    .trim();
  }

  changeStatus(specialist: AdminSpecialist, status: string): void {
    this.specialistsService.updateStatus(specialist.specialistProfileId, status).subscribe({
      next: () => {
        this.loadSpecialists(this.selectedStatus);
      },
      error: (error) => {
        console.error('Error actualizando especialista:', error);
        this.errorMessage = `No se pudo actualizar el estado. Status: ${error.status}.`;
        this.changeDetectorRef.detectChanges();
      }
    });
  }

  statusLabel(status: string): string {
    const labels: Record<string, string> = {
      PENDING_VALIDATION: 'Pendiente validación',
      PENDING_INTERVIEW: 'Pendiente entrevista',
      ACTIVE: 'Activo',
      SUSPENDED: 'Suspendido',
      REJECTED_INHABILITATION: 'Rechazado inhabilitación',
      REJECTED_EVALUATION: 'Rechazado evaluación'
    };

    return labels[status] ?? status;
  }

  statusClass(status: string): string {
    return status.toLowerCase().replaceAll('_', '-');
  }
}