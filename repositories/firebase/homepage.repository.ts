import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { IHomepageRepository } from '../homepage.repository';
import { HomepageData, UpdateHomepageDTO } from '@/types/homepage.types';

const INITIAL_HOMEPAGE_DATA: HomepageData = {
  hero: {
    title: 'Fostering Campus Innovation & Entrepreneurship',
    subtitle: 'Connecting visionary student founders with world-class mentors, seed funding, and top venture syndicates.',
    backgroundImageUrl: '/images/spec_low_elevation.avif',
    ctaText: 'Explore Events',
    ctaLink: '/events',
  },
  faculty: [],
  leadership: [],
  faq: [],
  contact: {
    email: '',
    phone: '',
    address: '',
    officeHours: '',
    twitterUrl: '',
    linkedinUrl: '',
    instagramUrl: '',
    githubUrl: '',
  },
  updatedAt: new Date().toISOString(),
};

export class FirestoreHomepageRepository implements IHomepageRepository {
  private docRef() {
    return doc(db, 'site_content', 'homepage');
  }

  async getHomepageData(): Promise<HomepageData> {
    try {
      const docSnap = await getDoc(this.docRef());
      if (docSnap.exists()) {
        return docSnap.data() as HomepageData;
      }
    } catch (e) {
      console.error('Error fetching homepage data from Firestore', e);
    }
    return { ...INITIAL_HOMEPAGE_DATA };
  }

  async updateHomepageData(updateDTO: UpdateHomepageDTO): Promise<HomepageData> {
    const current = await this.getHomepageData();
    const updated: HomepageData = {
      hero: updateDTO.hero ? { ...current.hero, ...updateDTO.hero } : current.hero,
      faculty: updateDTO.faculty
        ? updateDTO.faculty.map((f, i) => ({
            id: f.id || `fac_${Date.now()}_${i}`,
            name: f.name || '',
            title: f.title || '',
            department: f.department || '',
            bio: f.bio || '',
            photoUrl: f.photoUrl || '',
          }))
        : current.faculty,
      leadership: updateDTO.leadership
        ? updateDTO.leadership.map((l, i) => ({
            id: l.id || `ldr_${Date.now()}_${i}`,
            name: l.name || '',
            role: l.role || '',
            bio: l.bio || '',
            photoUrl: l.photoUrl || '',
            linkedinUrl: l.linkedinUrl || '',
          }))
        : current.leadership,
      faq: updateDTO.faq
        ? updateDTO.faq.map((q, i) => ({
            id: q.id || `faq_${Date.now()}_${i}`,
            question: q.question || '',
            answer: q.answer || '',
            category: q.category || 'General',
          }))
        : current.faq,
      contact: updateDTO.contact ? { ...current.contact, ...updateDTO.contact } : current.contact,
      updatedAt: new Date().toISOString(),
    };

    await setDoc(this.docRef(), updated);
    return updated;
  }
}
