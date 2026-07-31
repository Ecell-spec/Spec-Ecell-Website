export interface HeroSection {
  title: string;
  subtitle: string;
  backgroundImageUrl: string;
  ctaText: string;
  ctaLink: string;
}

export interface FacultyMember {
  id: string;
  name: string;
  title: string;
  department?: string;
  bio?: string;
  photoUrl?: string;
}

export interface LeaderMember {
  id: string;
  name: string;
  role: string;
  bio?: string;
  photoUrl?: string;
  linkedinUrl?: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category?: string;
}

export interface ContactInfo {
  email: string;
  phone: string;
  address: string;
  officeHours?: string;
  twitterUrl?: string;
  linkedinUrl?: string;
  instagramUrl?: string;
  githubUrl?: string;
}

export interface HomepageData {
  hero: HeroSection;
  faculty: FacultyMember[];
  leadership: LeaderMember[];
  faq: FaqItem[];
  contact: ContactInfo;
  updatedAt: string;
}

export interface UpdateHomepageDTO {
  hero?: Partial<HeroSection>;
  faculty?: Partial<FacultyMember>[];
  leadership?: Partial<LeaderMember>[];
  faq?: Partial<FaqItem>[];
  contact?: Partial<ContactInfo>;
}
