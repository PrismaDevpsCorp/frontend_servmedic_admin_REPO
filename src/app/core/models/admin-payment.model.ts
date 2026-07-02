export interface AdminPayment {
  paymentId: number;
  medicalRequestId: number;
  requestCode: string;
  requestStatus: string;

  patientProfileId: number;
  patientFullName: string;
  patientEmail: string;
  patientMobilePhone: string;

  specialistProfileId: number;
  specialistFullName: string;
  specialistEmail: string;
  specialistMobilePhone: string;

  amount: number;
  platformCommissionPercent: number;
  platformCommissionAmount: number;
  specialistNetAmount: number;
  currency: string;
  paymentMethod: string;
  status: string;
  externalTransactionId: string | null;

  paidAt: string | null;
  createdAt: string | null;
}

export interface AdminPaymentSummary {
  totalPayments: number;
  totalAmount: number;
  totalPlatformCommission: number;
  totalSpecialistNetAmount: number;
}