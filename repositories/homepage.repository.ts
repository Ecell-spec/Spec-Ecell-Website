import { HomepageData, UpdateHomepageDTO } from '@/types/homepage.types';

export interface IHomepageRepository {
  getHomepageData(): Promise<HomepageData>;
  updateHomepageData(data: UpdateHomepageDTO): Promise<HomepageData>;
}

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


export class MockHomepageRepository implements IHomepageRepository {
  private data: HomepageData = JSON.parse(JSON.stringify(INITIAL_HOMEPAGE_DATA));

  async getHomepageData(): Promise<HomepageData> {
    return JSON.parse(JSON.stringify(this.data));
  }

  async updateHomepageData(updateDTO: UpdateHomepageDTO): Promise<HomepageData> {
    this.data = {
      hero: updateDTO.hero ? { ...this.data.hero, ...updateDTO.hero } : this.data.hero,
      faculty: updateDTO.faculty
        ? updateDTO.faculty.map((f, i) => ({
            id: f.id || `fac_${Date.now()}_${i}`,
            name: f.name || '',
            title: f.title || '',
            department: f.department || '',
            bio: f.bio || '',
            photoUrl: f.photoUrl || '',
          }))
        : this.data.faculty,
      leadership: updateDTO.leadership
        ? updateDTO.leadership.map((l, i) => ({
            id: l.id || `ldr_${Date.now()}_${i}`,
            name: l.name || '',
            role: l.role || '',
            bio: l.bio || '',
            photoUrl: l.photoUrl || '',
            linkedinUrl: l.linkedinUrl || '',
          }))
        : this.data.leadership,
      faq: updateDTO.faq
        ? updateDTO.faq.map((q, i) => ({
            id: q.id || `faq_${Date.now()}_${i}`,
            question: q.question || '',
            answer: q.answer || '',
            category: q.category || 'General',
          }))
        : this.data.faq,
      contact: updateDTO.contact ? { ...this.data.contact, ...updateDTO.contact } : this.data.contact,
      updatedAt: new Date().toISOString(),
    };

    return JSON.parse(JSON.stringify(this.data));
  }

}
