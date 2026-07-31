export type RegistrationStatus = 'PENDING' | 'CONFIRMED' | 'ATTENDED' | 'CANCELLED';

export interface Registration {
  id: string;
  eventId: string;
  eventTitle: string;
  name: string;
  email: string;
  studentId: string;
  phone: string;
  department: string;
  year: string;
  timestamp: string;
  status: RegistrationStatus;
  confirmationCode: string;
}

export interface CreateRegistrationDTO {
  eventId: string;
  eventTitle?: string;
  name: string;
  email: string;
  studentId: string;
  phone: string;
  department: string;
  year: string;
}

export interface UpdateRegistrationDTO {
  status?: RegistrationStatus;
  name?: string;
  email?: string;
  phone?: string;
  department?: string;
  year?: string;
}
