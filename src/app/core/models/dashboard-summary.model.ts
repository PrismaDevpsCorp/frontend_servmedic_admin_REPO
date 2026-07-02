export interface DashboardStatusCount {
  status: string;
  total: number;
}

export interface DashboardSummary {
  totalPatients: number;
  totalSpecialists: number;
  activeSpecialists: number;
  pendingValidationSpecialists: number;
  pendingInterviewSpecialists: number;
  suspendedSpecialists: number;
  totalMedicalRequests: number;
  medicalRequestsByStatus: DashboardStatusCount[];
  totalPayments: number;
  grossAmount: number;
  platformCommissionAmount: number;
  specialistNetAmount: number;
  specialistAvailableWalletBalance: number;
  generatedAt: string;
}