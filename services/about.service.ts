import { IAboutRepository } from '@/repositories/about.repository';
import { AboutPageData, UpdateAboutDTO } from '@/types/about.types';

export class AboutService {
  constructor(private aboutRepo: IAboutRepository) {}

  async getAboutContent(): Promise<AboutPageData> {
    return this.aboutRepo.getAboutData();
  }

  async updateAboutContent(data: UpdateAboutDTO): Promise<AboutPageData> {
    return this.aboutRepo.updateAboutData(data);
  }
}
