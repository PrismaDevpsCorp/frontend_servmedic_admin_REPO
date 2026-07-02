import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { AdminPayment, AdminPaymentSummary } from '../../core/models/admin-payment.model';
import { PaymentsService } from '../../core/services/payments.service';

@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './payments.component.html',
  styleUrl: './payments.component.scss'
})
export class PaymentsComponent implements OnInit {
  payments: AdminPayment[] = [];
  summary: AdminPaymentSummary | null = null;
  loading = true;
  errorMessage = '';
  selectedStatus = '';

  readonly statuses = [
    { value: '', label: 'Todos' },
    { value: 'PAID', label: 'Pagados' },
    { value: 'PENDING', label: 'Pendientes' },
    { value: 'FAILED', label: 'Fallidos' },
    { value: 'REFUNDED', label: 'Reembolsados' }
  ];

  constructor(
    private readonly paymentsService: PaymentsService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadPayments();
  }

  loadPayments(status = this.selectedStatus): void {
    this.loading = true;
    this.errorMessage = '';
    this.selectedStatus = status;
    this.changeDetectorRef.detectChanges();

    this.paymentsService.dashboard(status).subscribe({
      next: (response) => {
        this.payments = response.payments;
        this.summary = response.summary;
        this.loading = false;
        this.changeDetectorRef.detectChanges();
      },
      error: (error) => {
        console.error('Error cargando pagos:', error);
        this.errorMessage = `No se pudo cargar pagos. Status: ${error.status}.`;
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
      PAID: 'Pagado',
      PENDING: 'Pendiente',
      FAILED: 'Fallido',
      REFUNDED: 'Reembolsado'
    };

    return labels[status] ?? status;
  }

  statusClass(status: string): string {
    return status.toLowerCase().replaceAll('_', '-');
  }

  requestStatusLabel(status: string): string {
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
}