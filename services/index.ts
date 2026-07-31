import { userRepository, eventRepository, blogRepository, homepageRepository, aboutRepository, registrationRepository, teamRepository, galleryRepository, contactRepository, settingsRepository } from '@/repositories';
import { AuthService } from './auth.service';
import { EventService } from './event.service';
import { BlogService } from './blog.service';
import { HomepageService } from './homepage.service';
import { AboutService } from './about.service';
import { RegistrationService } from './registration.service';
import { TeamService } from './team.service';
import { GalleryService } from './gallery.service';
import { ContactService } from './contact.service';
import { SettingsService } from './settings.service';

export const authService = new AuthService(userRepository);
export const eventService = new EventService(eventRepository);
export const blogService = new BlogService(blogRepository);
export const homepageService = new HomepageService(homepageRepository);
export const aboutService = new AboutService(aboutRepository);
export const registrationService = new RegistrationService(registrationRepository, eventRepository);
export const teamService = new TeamService(teamRepository);
export const galleryService = new GalleryService(galleryRepository);
export const contactService = new ContactService(contactRepository);
export const settingsService = new SettingsService(settingsRepository);

export * from './auth.service';
export * from './event.service';
export * from './blog.service';
export * from './homepage.service';
export * from './about.service';
export * from './registration.service';
export * from './team.service';
export * from './gallery.service';
export * from './contact.service';
export * from './settings.service';


