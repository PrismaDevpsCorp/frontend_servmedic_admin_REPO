import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DashboardService } from '../../core/services/dashboard.service';
import { DashboardSummary } from '../../core/models/dashboard-summary.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  summary: DashboardSummary | null = null;
  loading = true;
  errorMessage = '';

  constructor(
    private readonly dashboardService: DashboardService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadSummary();
  }

  loadSummary(): void {
    this.loading = true;
    this.errorMessage = '';
    this.summary = null;
    this.changeDetectorRef.detectChanges();

    this.dashboardService.getSummary().subscribe({
      next: (summary) => {
        console.log('Dashboard summary recibido:', summary);
        this.summary = summary;
        this.loading = false;
        this.errorMessage = '';
        this.changeDetectorRef.detectChanges();
      },
      error: (error) => {
        console.error('Error cargando dashboard:', error);
        this.summary = null;
        this.loading = false;
        this.errorMessage = `No se pudo conectar con el backend. Status: ${error.status}. Mensaje: ${error.message}`;
        this.changeDetectorRef.detectChanges();
      }
    });
  }

  money(value: number | null | undefined): string {
    return `S/ ${(value ?? 0).toFixed(2)}`;
  }

  statusLabel(status: string): string {
    const labels: Record<string, string> = {
      PENDING: 'Pendientes',
      ACCEPTED: 'Aceptadas',
      EN_CAMINO: 'En camino',
      EN_ATENCION: 'En atención',
      FINALIZADO: 'Finalizadas',
      CANCELADO_PACIENTE: 'Canceladas paciente',
      CANCELADO_ESPECIALISTA: 'Canceladas especialista',
      EXPIRED: 'Expiradas'
    };

    return labels[status] ?? status;
  }
}