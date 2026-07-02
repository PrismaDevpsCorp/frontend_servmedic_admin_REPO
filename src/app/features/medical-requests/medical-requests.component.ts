import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { AdminMedicalRequest } from '../../core/models/admin-medical-request.model';
import { MedicalRequestsService } from '../../core/services/medical-requests.service';

@Component({
  selector: 'app-medical-requests',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './medical-requests.component.html',
  styleUrl: './medical-requests.component.scss'
})
export class MedicalRequestsComponent implements OnInit {
  requests: AdminMedicalRequest[] = [];
  loading = true;
  errorMessage = '';
  selectedStatus = '';

  readonly statuses = [
    { value: '', label: 'Todas' },
    { value: 'PENDING', label: 'Pendientes' },
    { value: 'ACCEPTED', label: 'Aceptadas' },
    { value: 'EN_CAMINO', label: 'En camino' },
    { value: 'EN_ATENCION', label: 'En atención' },
    { value: 'FINALIZADO', label: 'Finalizadas' },
    { value: 'CANCELADO_PACIENTE', label: 'Canceladas paciente' },
    { value: 'CANCELADO_ESPECIALISTA', label: 'Canceladas especialista' },
    { value: 'EXPIRED', label: 'Expiradas' }
  ];

  constructor(
    private readonly medicalRequestsService: MedicalRequestsService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadRequests();
  }

  loadRequests(status = this.selectedStatus): void {
    this.loading = true;
    this.errorMessage = '';
    this.selectedStatus = status;
    this.changeDetectorRef.detectChanges();

    this.medicalRequestsService.list(status).subscribe({
      next: (requests) => {
        this.requests = requests;
        this.loading = false;
        this.changeDetectorRef.detectChanges();
      },
      error: (error) => {
        console.error('Error cargando solicitudes:', error);
        this.errorMessage = `No se pudo cargar solicitudes. Status: ${error.status}.`;
        this.loading = false;
        this.changeDetectorRef.detectChanges();
      }
    });
  }

  money(value: number | null | undefined): string {
    return `S/ ${(value ?? 0).toFixed(2)}`;
  }

  statusLabel(status: string): string {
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

  statusClass(status: string): string {
    return status.toLowerCase().replaceAll('_', '-');
  }

  paymentLabel(request: AdminMedicalRequest): string {
    if (!request.paymentStatus) {
      return 'Sin pago registrado';
    }

    return `${request.paymentStatus} · ${this.money(request.paidAmount)}`;
  }

  specialistLabel(request: AdminMedicalRequest): string {
    return request.specialistFullName ?? 'Sin especialista asignado';
  }

  openMap(request: AdminMedicalRequest): void {
    if (request.latitude === null || request.longitude === null) {
      return;
    }

    const url = `https://www.google.com/maps?q=${request.latitude},${request.longitude}`;
    window.open(url, '_blank');
  }
}