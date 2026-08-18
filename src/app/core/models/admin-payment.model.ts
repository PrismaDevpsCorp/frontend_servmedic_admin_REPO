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

  serviceAmount: number;
  mobilityAmount: number;
  additionalAmount: number;
  amount: number;

  platformCommissionPercent: number;
  platformCommissionAmount: number;
  specialistNetAmount: number;

  currency: string;
  paymentFlow: string;
  paymentMethod: string;
  status: string;
  externalTransactionId: string | null;

  paidAt: string | null;
  createdAt: string | null;
}

export interface AdminPaymentSummary {
  totalOperations: number;
  paidOperations: number;
  pendingOperations: number;
  rejectedOperations: number;

  paidServiceAmount: number;
  paidMobilityAmount: number;
  paidAdditionalAmount: number;
  paidTotalAmount: number;

  platformCommissionAmount: number;
  specialistNetAmount: number;
}