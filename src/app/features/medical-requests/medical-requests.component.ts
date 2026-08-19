import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminMedicalRequest } from '../../core/models/admin-medical-request.model';
import { MedicalRequestsService } from '../../core/services/medical-requests.service';

@Component({
  selector: 'app-medical-requests',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './medical-requests.component.html',
  styleUrl: './medical-requests.component.scss'
})
export class MedicalRequestsComponent implements OnInit {
  requests: AdminMedicalRequest[] = [];
  private allRequests: AdminMedicalRequest[] = [];

  loading = true;
  errorMessage = '';
  selectedStatus = '';
  searchText = '';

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
        this.allRequests = requests;
        this.applySearch();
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

  applySearch(): void {
    const terms =
      this.searchTerms(
        this.searchText
      );

    if (terms.length === 0) {
      this.requests =
        [...this.allRequests];

      return;
    }

    this.requests =
      this.allRequests.filter(
        (request) => {

          const searchable =
            [
              request.requestId,
              request.requestCode,
              request.status,

              request.patientProfileId,
              request.patientFullName,
              request.patientMobilePhone,
              request.patientEmail,

              request.serviceCode,
              request.serviceName,

              request.specialistProfileId,
              request.specialistFullName,
              request.specialistMobilePhone,

              request.estimatedAmount,
              request.addressText,
              request.addressReference,

              request.paymentStatus,
              request.paymentMethod,
              request.paidAmount,

              request.createdAt,
              request.acceptedAt,
              request.startedRouteAt,
              request.startedAttentionAt,
              request.finishedAt,
              request.cancelledAt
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