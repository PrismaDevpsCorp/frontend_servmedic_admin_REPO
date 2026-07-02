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

    this.patientsService.list(this.searchText).subscribe({
      next: (patients) => {
        this.patients = patients;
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

  clearSearch(): void {
    this.searchText = '';
    this.loadPatients();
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