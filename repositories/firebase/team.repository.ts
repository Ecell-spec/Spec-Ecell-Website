import { FirestoreBaseRepository } from './base.repository';
import { TeamMember, CreateTeamMemberDTO, UpdateTeamMemberDTO, ReorderTeamDTO } from '@/types/team.types';
import { ITeamRepository } from '../team.repository';
import { FindAllOptions, PaginatedResult } from '../base.repository';
import { db } from '@/lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';

export class FirestoreTeamRepository
  extends FirestoreBaseRepository<TeamMember, CreateTeamMemberDTO, UpdateTeamMemberDTO>
  implements ITeamRepository
{
  constructor() {
    super('team', 'tm');
  }

  override async findAll(options: FindAllOptions = {}): Promise<PaginatedResult<TeamMember>> {
    let items = await this.getAllRaw();

    // Sort by displayOrder ascending
    items.sort((a, b) => a.displayOrder - b.displayOrder);

    const search = options.search?.toLowerCase();
    if (search) {
      items = items.filter(
        (m) =>
          m.name.toLowerCase().includes(search) ||
          m.position.toLowerCase().includes(search) ||
          m.department.toLowerCase().includes(search) ||
          (m.email && m.email.toLowerCase().includes(search))
      );
    }

    if (options.filter?.department) {
      items = items.filter((m) => m.department === options.filter?.department);
    }

    if (options.filter?.active !== undefined) {
      items = items.filter((m) => m.active === options.filter?.active);
    }

    const page = options.page || 1;
    const limit = options.limit || 10;
    const total = items.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const paginatedItems = items.slice(startIndex, startIndex + limit);

    return { items: paginatedItems, total, page, limit, totalPages };
  }

  override async create(data: CreateTeamMemberDTO): Promise<TeamMember> {
    const raw = await this.getAllRaw();
    const maxOrder = raw.length > 0 ? Math.max(...raw.map((m) => m.displayOrder)) : 0;

    const newItem = {
      ...data,
      photoUrl: data.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
      displayOrder: data.displayOrder ?? maxOrder + 1,
      active: data.active ?? true,
    };

    return super.create(newItem as any);
  }

  async reorder(dto: ReorderTeamDTO): Promise<boolean> {
    try {
      const promises = dto.items.map((item) => {
        const docRef = doc(db, 'team', item.id);
        return updateDoc(docRef, {
          displayOrder: item.displayOrder,
          updatedAt: new Date().toISOString(),
        });
      });
      await Promise.all(promises);
      return true;
    } catch (e) {
      console.error('Error reordering team in Firestore', e);
      return false;
    }
  }
}
