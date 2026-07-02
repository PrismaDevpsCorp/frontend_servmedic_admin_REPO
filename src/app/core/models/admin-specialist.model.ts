export interface AdminSpecialist {
  specialistProfileId: number;
  userId: number;
  fullName: string;
  email: string;
  dni: string;
  mobilePhone: string;
  professionCode: string;
  professionName: string;
  collegeNumber: string;
  status: string;
  available: boolean;
  ratingAverage: number;
  ratingCount: number;
}

export interface UpdateSpecialistStatusRequest {
  status: string;
}