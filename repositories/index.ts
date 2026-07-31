import { MockUserRepository, IUserRepository } from './user.repository';
import { MockEventRepository, IEventRepository } from './event.repository';
import { MockBlogRepository, IBlogRepository } from './blog.repository';
import { MockHomepageRepository, IHomepageRepository } from './homepage.repository';
import { MockAboutRepository, IAboutRepository } from './about.repository';
import { MockRegistrationRepository, IRegistrationRepository } from './registration.repository';
import { MockTeamRepository, ITeamRepository } from './team.repository';
import { MockGalleryRepository, IGalleryRepository } from './gallery.repository';
import { MockContactRepository, IContactRepository } from './contact.repository';
import { MockSettingsRepository, ISettingsRepository } from './settings.repository';

// Global singleton instances to maintain state across hot reloads in dev
const globalForRepos = globalThis as unknown as {
  userRepository?: IUserRepository;
  eventRepository?: IEventRepository;
  blogRepository?: IBlogRepository;
  homepageRepository?: IHomepageRepository;
  aboutRepository?: IAboutRepository;
  registrationRepository?: IRegistrationRepository;
  teamRepository?: ITeamRepository;
  galleryRepository?: IGalleryRepository;
  contactRepository?: IContactRepository;
  settingsRepository?: ISettingsRepository;
};

export const userRepository = globalForRepos.userRepository || new MockUserRepository();
export const eventRepository = globalForRepos.eventRepository || new MockEventRepository();
export const blogRepository = globalForRepos.blogRepository || new MockBlogRepository();
export const homepageRepository = globalForRepos.homepageRepository || new MockHomepageRepository();
export const aboutRepository = globalForRepos.aboutRepository || new MockAboutRepository();
export const registrationRepository = globalForRepos.registrationRepository || new MockRegistrationRepository();
export const teamRepository = globalForRepos.teamRepository || new MockTeamRepository();
export const galleryRepository = globalForRepos.galleryRepository || new MockGalleryRepository();
export const contactRepository = globalForRepos.contactRepository || new MockContactRepository();
export const settingsRepository = globalForRepos.settingsRepository || new MockSettingsRepository();

if (process.env.NODE_ENV !== 'production') {
  globalForRepos.userRepository = userRepository;
  globalForRepos.eventRepository = eventRepository;
  globalForRepos.blogRepository = blogRepository;
  globalForRepos.homepageRepository = homepageRepository;
  globalForRepos.aboutRepository = aboutRepository;
  globalForRepos.registrationRepository = registrationRepository;
  globalForRepos.teamRepository = teamRepository;
  globalForRepos.galleryRepository = galleryRepository;
  globalForRepos.contactRepository = contactRepository;
  globalForRepos.settingsRepository = settingsRepository;
}

export * from './base.repository';
export * from './user.repository';
export * from './event.repository';
export * from './blog.repository';
export * from './homepage.repository';
export * from './about.repository';
export * from './registration.repository';
export * from './team.repository';
export * from './gallery.repository';
export * from './contact.repository';
export * from './settings.repository';






