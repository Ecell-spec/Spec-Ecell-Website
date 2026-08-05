import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ISettingsRepository } from '../settings.repository';
import { SiteSettings, UpdateSiteSettingsDTO } from '@/types/settings.types';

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

export class FirestoreSettingsRepository implements ISettingsRepository {
  private docRef() {
    return doc(db, 'site_content', 'settings');
  }

  async getSettings(): Promise<SiteSettings> {
    try {
      const docSnap = await getDoc(this.docRef());
      if (docSnap.exists()) {
        return docSnap.data() as SiteSettings;
      }
    } catch (e) {
      console.error('Error fetching settings from Firestore', e);
    }
    return { ...INITIAL_SETTINGS };
  }

  async updateSettings(dto: UpdateSiteSettingsDTO): Promise<SiteSettings> {
    const current = await this.getSettings();
    const updated: SiteSettings = {
      ...current,
      ...dto,
      updatedAt: new Date().toISOString(),
    };

    // Remove undefined fields
    Object.keys(updated).forEach((key) => {
      if ((updated as any)[key] === undefined) {
        delete (updated as any)[key];
      }
    });

    await setDoc(this.docRef(), updated);
    return updated;
  }
}
