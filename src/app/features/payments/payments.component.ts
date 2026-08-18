import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import {
  AdminPayment,
  AdminPaymentSummary
} from '../../core/models/admin-payment.model';

import {
  PaymentsService
} from '../../core/services/payments.service';

@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './payments.component.html',
  styleUrl: './payments.component.scss'
})
export class PaymentsComponent implements OnInit {
  payments: AdminPayment[] = [];
  summary: AdminPaymentSummary | null = null;

  loading = true;
  errorMessage = '';

  selectedStatus = '';
  searchText = '';
  paymentMethodFilter = '';
  dateFrom = '';
  dateTo = '';

  selectedPaymentId: number | null = null;

  readonly statuses = [
    {
      value: '',
      label: 'Todos'
    },
    {
      value: 'PAID',
      label: 'Confirmados'
    },
    {
      value: 'PENDING',
      label: 'Pendientes'
    },
    {
      value: 'REJECTED',
      label: 'Rechazados'
    }
  ];

  constructor(
    private readonly paymentsService: PaymentsService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadPayments();
  }

  get paymentMethods(): string[] {
    return [
      ...new Set(
        this.payments
          .map((payment) => payment.paymentMethod)
          .filter((method) => !!method)
      )
    ].sort((a, b) => a.localeCompare(b));
  }

  get filteredPayments(): AdminPayment[] {
    const search =
      this.searchText
        .trim()
        .toLowerCase();

    const fromTime =
      this.dateFrom
        ? new Date(
            `${this.dateFrom}T00:00:00`
          ).getTime()
        : null;

    const toTime =
      this.dateTo
        ? new Date(
            `${this.dateTo}T23:59:59`
          ).getTime()
        : null;

    return this.payments.filter((payment) => {
      if (
        this.paymentMethodFilter &&
        payment.paymentMethod !== this.paymentMethodFilter
      ) {
        return false;
      }

      if (search) {
        const haystack = [
          payment.requestCode,
          payment.patientFullName,
          payment.patientEmail,
          payment.patientMobilePhone,
          payment.specialistFullName,
          payment.specialistEmail,
          payment.specialistMobilePhone,
          payment.externalTransactionId,
          payment.paymentMethod,
          payment.status,
          payment.paymentId?.toString(),
          payment.medicalRequestId?.toString()
        ]
          .filter((value) => value !== null && value !== undefined)
          .join(' ')
          .toLowerCase();

        if (!haystack.includes(search)) {
          return false;
        }
      }

      const operationDate =
        payment.paidAt ??
        payment.createdAt;

      if (
        (fromTime !== null || toTime !== null) &&
        !operationDate
      ) {
        return false;
      }

      if (operationDate) {
        const operationTime =
          new Date(operationDate).getTime();

        if (
          fromTime !== null &&
          operationTime < fromTime
        ) {
          return false;
        }

        if (
          toTime !== null &&
          operationTime > toTime
        ) {
          return false;
        }
      }

      return true;
    });
  }

  loadPayments(
    status = this.selectedStatus
  ): void {
    this.loading = true;
    this.errorMessage = '';
    this.selectedStatus = status;
    this.selectedPaymentId = null;

    this.changeDetectorRef.detectChanges();

    this.paymentsService
      .dashboard(status)
      .subscribe({
        next: (response) => {
          this.payments = response.payments;
          this.summary = response.summary;
          this.loading = false;

          this.changeDetectorRef.detectChanges();
        },
        error: (error) => {
          console.error(
            'Error cargando finanzas Admin:',
            error
          );

          this.errorMessage =
            `No se pudo cargar la gestión financiera. Status: ${error.status}.`;

          this.loading = false;

          this.changeDetectorRef.detectChanges();
        }
      });
  }

  clearSecondaryFilters(): void {
    this.searchText = '';
    this.paymentMethodFilter = '';
    this.dateFrom = '';
    this.dateTo = '';
    this.selectedPaymentId = null;
  }

  toggleDetail(paymentId: number): void {
    this.selectedPaymentId =
      this.selectedPaymentId === paymentId
        ? null
        : paymentId;
  }

  exportCsv(): void {
    const rows =
      this.filteredPayments;

    if (rows.length === 0) {
      return;
    }

    const header = [
      'Pago ID',
      'Solicitud',
      'Estado pago',
      'Estado solicitud',
      'Paciente',
      'Correo paciente',
      'Especialista',
      'Correo especialista',
      'Consulta base',
      'Movilidad',
      'Adicionales',
      'Total',
      'Comision MedicDrive',
      'Neto especialista',
      'Metodo',
      'Referencia',
      'Fecha registro',
      'Fecha confirmacion'
    ];

    const dataRows =
      rows.map((payment) => [
        payment.paymentId,
        payment.requestCode,
        payment.status,
        payment.requestStatus,
        payment.patientFullName,
        payment.patientEmail,
        payment.specialistFullName,
        payment.specialistEmail,
        payment.serviceAmount,
        payment.mobilityAmount,
        payment.additionalAmount,
        payment.amount,
        this.isPaid(payment)
          ? payment.platformCommissionAmount
          : '',
        this.isPaid(payment)
          ? payment.specialistNetAmount
          : '',
        payment.paymentMethod,
        payment.externalTransactionId ?? '',
        payment.createdAt ?? '',
        payment.paidAt ?? ''
      ]);

    const csv =
      [header, ...dataRows]
        .map((row) =>
          row
            .map((value) => this.csvValue(value))
            .join(',')
        )
        .join('\r\n');

    const blob =
      new Blob(
        ['\uFEFF' + csv],
        {
          type: 'text/csv;charset=utf-8;'
        }
      );

    const url =
      URL.createObjectURL(blob);

    const link =
      document.createElement('a');

    const timestamp =
      new Date()
        .toISOString()
        .replaceAll(':', '-')
        .replaceAll('.', '-');

    link.href = url;
    link.download =
      `medicdrive-finanzas-${timestamp}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  money(
    value: number | null | undefined
  ): string {
    return `S/ ${(value ?? 0).toFixed(2)}`;
  }

  isPaid(
    payment: AdminPayment
  ): boolean {
    return payment.status === 'PAID';
  }

  statusLabel(
    status: string
  ): string {
    const labels: Record<string, string> = {
      PAID: 'Confirmado',
      PENDING: 'Pendiente',
      REJECTED: 'Rechazado'
    };

    return labels[status] ?? status;
  }

  statusClass(
    status: string
  ): string {
    return status
      .toLowerCase()
      .replaceAll('_', '-');
  }

  requestStatusLabel(
    status: string
  ): string {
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

  private csvValue(value: unknown): string {
    const text =
      value === null || value === undefined
        ? ''
        : String(value);

    return `"${text.replaceAll('"', '""')}"`;
  }
}