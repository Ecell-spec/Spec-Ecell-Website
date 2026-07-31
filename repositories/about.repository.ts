import { AboutPageData, UpdateAboutDTO } from '@/types/about.types';

export interface IAboutRepository {
  getAboutData(): Promise<AboutPageData>;
  updateAboutData(data: UpdateAboutDTO): Promise<AboutPageData>;
}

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


export class MockAboutRepository implements IAboutRepository {
  private data: AboutPageData = JSON.parse(JSON.stringify(INITIAL_ABOUT_DATA));

  async getAboutData(): Promise<AboutPageData> {
    return JSON.parse(JSON.stringify(this.data));
  }

  async updateAboutData(updateDTO: UpdateAboutDTO): Promise<AboutPageData> {
    this.data = {
      aboutDescription: updateDTO.aboutDescription ?? this.data.aboutDescription,
      vision: updateDTO.vision ?? this.data.vision,
      mission: updateDTO.mission ?? this.data.mission,
      corePillars: updateDTO.corePillars
        ? updateDTO.corePillars.map((p, i) => ({
            id: p.id || `plr_${Date.now()}_${i}`,
            title: p.title || '',
            description: p.description || '',
            icon: p.icon || '',
          }))
        : this.data.corePillars,
      statistics: updateDTO.statistics
        ? updateDTO.statistics.map((s, i) => ({
            id: s.id || `stat_${Date.now()}_${i}`,
            label: s.label || '',
            value: s.value || '',
            suffix: s.suffix || '',
          }))
        : this.data.statistics,
      milestones: updateDTO.milestones
        ? updateDTO.milestones.map((m, i) => ({
            id: m.id || `mls_${Date.now()}_${i}`,
            year: m.year || '',
            title: m.title || '',
            description: m.description || '',
          }))
        : this.data.milestones,
      timetable: updateDTO.timetable
        ? updateDTO.timetable.map((t, i) => ({
            id: t.id || `tbl_${Date.now()}_${i}`,
            time: t.time || '',
            title: t.title || '',
            description: t.description || '',
            speaker: t.speaker || '',
          }))
        : this.data.timetable,
      updatedAt: new Date().toISOString(),
    };

    return JSON.parse(JSON.stringify(this.data));
  }

}
