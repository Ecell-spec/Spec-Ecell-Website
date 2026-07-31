import { SiteSettings, UpdateSiteSettingsDTO } from '@/types/settings.types';

export interface ISettingsRepository {
  getSettings(): Promise<SiteSettings>;
  updateSettings(data: UpdateSiteSettingsDTO): Promise<SiteSettings>;
}

const INITIAL_SETTINGS: SiteSettings = {
  collegeName: 'National Institute of Technology & Entrepreneurship',
  logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=250',
  email: 'contact@ecell.edu.in',
  phone: '+91 98765 43210',
  address: 'E-Cell Incubation Block, Innovation Center Campus, New Delhi 110001',
  footerText: '© 2026 E-Cell. Fostering future founders & technology innovators worldwide.',
  instagramUrl: 'https://instagram.com/ecell_official',
  linkedinUrl: 'https://linkedin.com/company/ecell-official',
  twitterUrl: 'https://twitter.com/ecell_official',
  youtubeUrl: 'https://youtube.com/@ecell_official',
  githubUrl: 'https://github.com/ecell-official',
  updatedAt: new Date().toISOString(),
};

export class MockSettingsRepository implements ISettingsRepository {
  private settings: SiteSettings = JSON.parse(JSON.stringify(INITIAL_SETTINGS));

  async getSettings(): Promise<SiteSettings> {
    return JSON.parse(JSON.stringify(this.settings));
  }

  async updateSettings(dto: UpdateSiteSettingsDTO): Promise<SiteSettings> {
    this.settings = {
      ...this.settings,
      ...dto,
      updatedAt: new Date().toISOString(),
    };
    return JSON.parse(JSON.stringify(this.settings));
  }
}
