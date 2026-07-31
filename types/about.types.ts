export interface CorePillar {
  id: string;
  title: string;
  description: string;
  icon?: string;
}

export interface StatisticItem {
  id: string;
  label: string;
  value: string;
  suffix?: string;
}

export interface MilestoneItem {
  id: string;
  year: string;
  title: string;
  description: string;
}

export interface TimetableItem {
  id: string;
  time: string;
  title: string;
  description: string;
  speaker?: string;
}

export interface AboutPageData {
  aboutDescription: string;
  vision: string;
  mission: string;
  corePillars: CorePillar[];
  statistics: StatisticItem[];
  milestones: MilestoneItem[];
  timetable: TimetableItem[];
  updatedAt: string;
}

export interface UpdateAboutDTO {
  aboutDescription?: string;
  vision?: string;
  mission?: string;
  corePillars?: Partial<CorePillar>[];
  statistics?: Partial<StatisticItem>[];
  milestones?: Partial<MilestoneItem>[];
  timetable?: Partial<TimetableItem>[];
}
