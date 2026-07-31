import { IHomepageRepository } from '@/repositories/homepage.repository';
import { HomepageData, UpdateHomepageDTO } from '@/types/homepage.types';

export class HomepageService {
  constructor(private homepageRepo: IHomepageRepository) {}

  async getHomepageContent(): Promise<HomepageData> {
    return this.homepageRepo.getHomepageData();
  }

  async updateHomepageContent(data: UpdateHomepageDTO): Promise<HomepageData> {
    return this.homepageRepo.updateHomepageData(data);
  }
}
