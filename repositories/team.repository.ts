import { TeamMember, CreateTeamMemberDTO, UpdateTeamMemberDTO, ReorderTeamDTO } from '@/types/team.types';
import { IBaseRepository, FindAllOptions, PaginatedResult } from './base.repository';

export interface ITeamRepository extends IBaseRepository<TeamMember, CreateTeamMemberDTO, UpdateTeamMemberDTO> {
  reorder(dto: ReorderTeamDTO): Promise<boolean>;
}

const MOCK_TEAM_MEMBERS: TeamMember[] = [];


export class MockTeamRepository implements ITeamRepository {
  private members: TeamMember[] = [...MOCK_TEAM_MEMBERS];

  async findAll(options: FindAllOptions = {}): Promise<PaginatedResult<TeamMember>> {
    const page = options.page || 1;
    const limit = options.limit || 10;
    const search = options.search?.toLowerCase();

    let filtered = [...this.members].sort((a, b) => a.displayOrder - b.displayOrder);

    if (search) {
      filtered = filtered.filter(
        (m) =>
          m.name.toLowerCase().includes(search) ||
          m.position.toLowerCase().includes(search) ||
          m.department.toLowerCase().includes(search) ||
          (m.email && m.email.toLowerCase().includes(search))
      );
    }

    if (options.filter?.department) {
      filtered = filtered.filter((m) => m.department === options.filter?.department);
    }

    if (options.filter?.active !== undefined) {
      filtered = filtered.filter((m) => m.active === options.filter?.active);
    }

    const total = filtered.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const items = filtered.slice(startIndex, startIndex + limit);

    return { items, total, page, limit, totalPages };
  }

  async findById(id: string): Promise<TeamMember | null> {
    const member = this.members.find((m) => m.id === id);
    return member ? { ...member } : null;
  }

  async create(data: CreateTeamMemberDTO): Promise<TeamMember> {
    const maxOrder = this.members.length > 0 ? Math.max(...this.members.map((m) => m.displayOrder)) : 0;
    const newMember: TeamMember = {
      id: `tm_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: data.name,
      position: data.position,
      department: data.department,
      photoUrl: data.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
      linkedin: data.linkedin,
      email: data.email,
      displayOrder: data.displayOrder ?? maxOrder + 1,
      active: data.active ?? true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.members.push(newMember);
    return { ...newMember };
  }

  async update(id: string, data: UpdateTeamMemberDTO): Promise<TeamMember | null> {
    const index = this.members.findIndex((m) => m.id === id);
    if (index === -1) return null;

    const existing = this.members[index];
    const updated: TeamMember = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
    };

    this.members[index] = updated;
    return { ...updated };
  }

  async delete(id: string): Promise<boolean> {
    const initialLength = this.members.length;
    this.members = this.members.filter((m) => m.id !== id);
    return this.members.length < initialLength;
  }

  async reorder(dto: ReorderTeamDTO): Promise<boolean> {
    for (const item of dto.items) {
      const target = this.members.find((m) => m.id === item.id);
      if (target) {
        target.displayOrder = item.displayOrder;
        target.updatedAt = new Date().toISOString();
      }
    }
    return true;
  }
}
