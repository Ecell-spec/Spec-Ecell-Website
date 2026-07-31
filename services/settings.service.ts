import { ISettingsRepository } from '@/repositories/settings.repository';
import { SiteSettings, UpdateSiteSettingsDTO } from '@/types/settings.types';

export class SettingsService {
  constructor(private settingsRepo: ISettingsRepository) {}

  async getSettings(): Promise<SiteSettings> {
    return this.settingsRepo.getSettings();
  }

  async updateSettings(data: UpdateSiteSettingsDTO): Promise<SiteSettings> {
    return this.settingsRepo.updateSettings(data);
  }
}
