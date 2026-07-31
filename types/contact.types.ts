export type ContactStatus = 'UNREAD' | 'READ' | 'RESOLVED';

export interface ContactMessage {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  message: string;
  status: ContactStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateContactDTO {
  firstName: string;
  lastName: string;
  email: string;
  message: string;
}

export interface UpdateContactDTO {
  status?: ContactStatus;
}
