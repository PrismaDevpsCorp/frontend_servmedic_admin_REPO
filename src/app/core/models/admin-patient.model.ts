export interface AdminPatient {
  patientProfileId: number;
  userId: number;
  fullName: string;
  email: string;
  dni: string;
  mobilePhone: string;
  totalMedicalRequests: number;
  lastRequestCode: string | null;
  lastRequestStatus: string | null;
  lastRequestCreatedAt: string | null;
}