import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminPatient } from '../../core/models/admin-patient.model';
import { PatientsService } from '../../core/services/patients.service';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './patients.component.html',
  styleUrl: './patients.component.scss'
})
export class PatientsComponent implements OnInit {
  patients: AdminPatient[] = [];
  private allPatients: AdminPatient[] = [];

  loading = true;
  errorMessage = '';
  searchText = '';

  constructor(
    private readonly patientsService: PatientsService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadPatients();
  }

  loadPatients(): void {
    this.loading = true;
    this.errorMessage = '';
    this.changeDetectorRef.detectChanges();

    this.patientsService.list().subscribe({
      next: (patients) => {
        this.allPatients = patients;
        this.applySearch();
        this.loading = false;
        this.changeDetectorRef.detectChanges();
      },
      error: (error) => {
        console.error('Error cargando pacientes:', error);
        this.errorMessage = `No se pudo cargar pacientes. Status: ${error.status}.`;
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
      this.patients =
        [...this.allPatients];

      return;
    }

    this.patients =
      this.allPatients.filter(
        (patient) => {

          const searchable =
            [
              patient.patientProfileId,
              patient.userId,
              patient.fullName,
              patient.email,
              patient.dni,
              patient.mobilePhone,
              patient.totalMedicalRequests,
              patient.lastRequestCode,
              patient.lastRequestStatus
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

  statusLabel(status: string | null): string {
    if (!status) {
      return 'Sin solicitudes';
    }

    const labels: Record<string, string> = {
      PENDING: 'Pendiente',
      ACCEPTED: 'Aceptada',
      EN_CAMINO: 'En camino',
      EN_ATENCION: 'En atención',
      FINALIZADO: 'Finalizada',
      CANCELADO_PACIENTE: 'Cancelada paciente',
      CANCELADO_ESPECIALISTA: 'Cancelada especialista',
      EXPIRED: 'Expirada'
    };

    return labels[status] ?? status;
  }

  statusClass(status: string | null): string {
    if (!status) {
      return 'empty-status';
    }

    return status.toLowerCase().replaceAll('_', '-');
  }
}