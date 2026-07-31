export interface SiteSettings {
  collegeName: string;
  logoUrl: string;
  email: string;
  phone: string;
  address: string;
  footerText: string;
  instagramUrl?: string;
  linkedinUrl?: string;
  twitterUrl?: string;
  youtubeUrl?: string;
  githubUrl?: string;
  updatedAt: string;
}

export type UpdateSiteSettingsDTO = Partial<Omit<SiteSettings, 'updatedAt'>>;
