import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { IAboutRepository } from '../about.repository';
import { AboutPageData, UpdateAboutDTO } from '@/types/about.types';

const INITIAL_ABOUT_DATA: AboutPageData = {
  aboutDescription: 'SPEC E-Cell is a student-driven organization dedicated to empowering visionaries and fostering innovation on campus.',
  vision: 'To build a thriving innovation ecosystem that produces high-impact global leaders and breakthrough technology startups.',
  mission: 'To inspire, nurture, and accelerate student entrepreneurs.',
  corePillars: [],
  statistics: [],
  milestones: [],
  timetable: [],
  updatedAt: new Date().toISOString(),
};

export class FirestoreAboutRepository implements IAboutRepository {
  private docRef() {
    return doc(db, 'site_content', 'about');
  }

  async getAboutData(): Promise<AboutPageData> {
    try {
      const docSnap = await getDoc(this.docRef());
      if (docSnap.exists()) {
        return docSnap.data() as AboutPageData;
      }
    } catch (e) {
      console.error('Error fetching about data from firestore', e);
    }
    return { ...INITIAL_ABOUT_DATA };
  }

  async updateAboutData(updateDTO: UpdateAboutDTO): Promise<AboutPageData> {
    const current = await this.getAboutData();
    const updated: AboutPageData = {
      aboutDescription: updateDTO.aboutDescription ?? current.aboutDescription,
      vision: updateDTO.vision ?? current.vision,
      mission: updateDTO.mission ?? current.mission,
      corePillars: updateDTO.corePillars
        ? updateDTO.corePillars.map((p, i) => ({
            id: p.id || `plr_${Date.now()}_${i}`,
            title: p.title || '',
            description: p.description || '',
            icon: p.icon || '',
          }))
        : current.corePillars,
      statistics: updateDTO.statistics
        ? updateDTO.statistics.map((s, i) => ({
            id: s.id || `stat_${Date.now()}_${i}`,
            label: s.label || '',
            value: s.value || '',
            suffix: s.suffix || '',
          }))
        : current.statistics,
      milestones: updateDTO.milestones
        ? updateDTO.milestones.map((m, i) => ({
            id: m.id || `mls_${Date.now()}_${i}`,
            year: m.year || '',
            title: m.title || '',
            description: m.description || '',
          }))
        : current.milestones,
      timetable: updateDTO.timetable
        ? updateDTO.timetable.map((t, i) => ({
            id: t.id || `tbl_${Date.now()}_${i}`,
            time: t.time || '',
            title: t.title || '',
            description: t.description || '',
            speaker: t.speaker || '',
          }))
        : current.timetable,
      updatedAt: new Date().toISOString(),
    };

    await setDoc(this.docRef(), updated);
    return updated;
  }
}
