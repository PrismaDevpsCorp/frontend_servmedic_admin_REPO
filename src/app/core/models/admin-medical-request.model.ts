export interface AdminMedicalRequest {
  requestId: number;
  requestCode: string;
  status: string;

  patientProfileId: number;
  patientFullName: string;
  patientMobilePhone: string;
  patientEmail: string;

  serviceCode: string;
  serviceName: string;

  specialistProfileId: number | null;
  specialistFullName: string | null;
  specialistMobilePhone: string | null;

  estimatedAmount: number;
  addressText: string;
  addressReference: string | null;
  latitude: number | null;
  longitude: number | null;

  paymentStatus: string | null;
  paidAmount: number | null;
  platformCommissionAmount: number | null;
  specialistNetAmount: number | null;
  paymentMethod: string | null;

  createdAt: string | null;
  acceptedAt: string | null;
  startedRouteAt: string | null;
  startedAttentionAt: string | null;
  finishedAt: string | null;
  cancelledAt: string | null;
}