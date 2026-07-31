export type TeamDepartment = 'Leadership' | 'Core' | 'Creative' | 'Support' | 'Outreach';

export interface TeamMember {
  id: string;
  name: string;
  position: string;
  department: TeamDepartment;
  photoUrl?: string;
  linkedin?: string;
  email?: string;
  displayOrder: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTeamMemberDTO {
  name: string;
  position: string;
  department: TeamDepartment;
  photoUrl?: string;
  linkedin?: string;
  email?: string;
  displayOrder?: number;
  active?: boolean;
}

export interface UpdateTeamMemberDTO {
  name?: string;
  position?: string;
  department?: TeamDepartment;
  photoUrl?: string;
  linkedin?: string;
  email?: string;
  displayOrder?: number;
  active?: boolean;
}

export interface ReorderTeamDTO {
  items: { id: string; displayOrder: number }[];
}
