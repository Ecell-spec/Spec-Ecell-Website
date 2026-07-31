import { ITeamRepository } from '@/repositories/team.repository';
import { CreateTeamMemberDTO, UpdateTeamMemberDTO, ReorderTeamDTO, TeamMember } from '@/types/team.types';
import { FindAllOptions, PaginatedResult } from '@/repositories/base.repository';
import { NotFoundError } from '@/lib/error-handler';

export class TeamService {
  constructor(private teamRepo: ITeamRepository) {}

  async getAllMembers(options?: FindAllOptions): Promise<PaginatedResult<TeamMember>> {
    return this.teamRepo.findAll(options);
  }

  async getMemberById(id: string): Promise<TeamMember> {
    const member = await this.teamRepo.findById(id);
    if (!member) {
      throw new NotFoundError(`Team member '${id}' not found`);
    }
    return member;
  }

  async createMember(data: CreateTeamMemberDTO): Promise<TeamMember> {
    return this.teamRepo.create(data);
  }

  async updateMember(id: string, data: UpdateTeamMemberDTO): Promise<TeamMember> {
    await this.getMemberById(id);
    const updated = await this.teamRepo.update(id, data);
    if (!updated) {
      throw new NotFoundError(`Failed to update team member '${id}'`);
    }
    return updated;
  }

  async deleteMember(id: string): Promise<boolean> {
    await this.getMemberById(id);
    return this.teamRepo.delete(id);
  }

  async reorderMembers(dto: ReorderTeamDTO): Promise<boolean> {
    return this.teamRepo.reorder(dto);
  }
}
