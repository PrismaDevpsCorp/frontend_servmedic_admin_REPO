import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { AdminSpecialist } from '../../core/models/admin-specialist.model';
import { SpecialistsService } from '../../core/services/specialists.service';

@Component({
  selector: 'app-specialists',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './specialists.component.html',
  styleUrl: './specialists.component.scss'
})
export class SpecialistsComponent implements OnInit {
  specialists: AdminSpecialist[] = [];
  loading = true;
  errorMessage = '';
  selectedStatus = '';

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
        this.specialists = specialists;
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