export interface AdminRating {
  ratingId: number;
  medicalRequestId: number;
  requestCode: string;
  requestStatus: string;

  raterRole: string;
  ratingType: string;

  patientProfileId: number;
  patientFullName: string;
  patientEmail: string;
  patientMobilePhone: string;

  specialistProfileId: number;
  specialistFullName: string;
  specialistEmail: string;
  specialistMobilePhone: string;

  score: number;
  comment: string;
  createdAt: string | null;
}

export interface AdminRatingSummary {
  totalRatings: number;
  averageScore: number;
  patientToSpecialistRatings: number;
  specialistToPatientRatings: number;
  averagePatientToSpecialistScore: number;
  averageSpecialistToPatientScore: number;
}