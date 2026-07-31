import {
  eventService,
  blogService,
  registrationService,
  teamService,
  contactService,
} from '@/services';
import { apiSuccess } from '@/lib/api-response';
import { withErrorHandler } from '@/lib/error-handler';

export const GET = withErrorHandler(async () => {
  const [eventStats, blogStats, regStats, contactStats, teamRes, recentRegs, recentMsgs, recentEvts] = await Promise.all([
    eventService.getEventStats(),
    blogService.getBlogStats(),
    registrationService.getRegistrationStats(),
    contactService.getMessageStats(),
    teamService.getAllMembers({ limit: 100 }),
    registrationService.getAllRegistrations({ limit: 3 }),
    contactService.getAllMessages({ limit: 3 }),
    eventService.getAllEvents({ limit: 3 }),
  ]);

  const recentActivity: any[] = [];

  recentRegs.items.forEach((r) => {
    recentActivity.push({
      id: `act_reg_${r.id}`,
      title: 'New Student Registration',
      description: `${r.name} registered for ${r.eventTitle}`,
      timestamp: new Date(r.timestamp).toLocaleDateString(),
      type: 'REGISTRATION',
    });
  });

  recentMsgs.items.forEach((m) => {
    recentActivity.push({
      id: `act_msg_${m.id}`,
      title: 'Contact Inquiry Received',
      description: `New message from ${m.firstName} ${m.lastName}`,
      timestamp: new Date(m.createdAt).toLocaleDateString(),
      type: 'CONTACT',
    });
  });

  recentEvts.items.forEach((e) => {
    recentActivity.push({
      id: `act_evt_${e.id}`,
      title: `Event ${e.status}`,
      description: `${e.title} scheduled for ${e.date}`,
      timestamp: new Date(e.createdAt).toLocaleDateString(),
      type: 'EVENT',
    });
  });

  return apiSuccess({
    events: eventStats,
    blogs: blogStats,
    registrations: regStats,
    contact: contactStats,
    teamCount: teamRes.total,
    recentActivity,
    system: {
      status: 'HEALTHY',
      uptime: '99.99%',
      database: 'Mock In-Memory Repository Layer',
      version: '1.0.0-production-ready',
      environment: process.env.NODE_ENV || 'development',
    },
  });
});
