import { getDirectImageUrl } from '@/lib/imageUtils';

/**
 * Dynamic API Data Fetcher for Site Configuration & Datasets
 * All static data has been replaced with dynamic API fetching.
 */

// Global cache object for fast synchronous client fallbacks after API hydration
const dynamicCache = {
  logo: '/images/logo.png',
  heroBg: '/images/spec_low_elevation.avif',
  hero3dLogo: '/images/hero-3d-logo.png',
  hero: {
    title: "Spec's E-Cell",
    subtitle: 'Empowering the next generation of innovators and entrepreneurs.',
    backgroundImageUrl: '/images/spec_low_elevation.avif',
    ctaText: 'Explore Events',
    ctaLink: '/events',
  },
  support: [] as any[],
  facultyAdvisors: [] as any[],
  teamDepartments: [] as any[],
  teamCollage: [] as string[],
  events: [] as any[],
  blogs: [] as any[],
  gallery: [] as string[],
  faq: [] as any[],
  contact: {} as any,
};

export const fetchSiteData = async () => {
  try {
    const baseUrl = typeof window !== 'undefined' ? '' : (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000');

    const fetchOptions: RequestInit = { cache: 'no-store' };
    
    const [homepageRes, aboutRes, eventsRes, blogsRes, galleryRes, teamRes, settingsRes] = await Promise.all([
      fetch(`${baseUrl}/api/homepage.json`, fetchOptions).then((r) => r.json()).catch(() => null),
      fetch(`${baseUrl}/api/about.json`, fetchOptions).then((r) => r.json()).catch(() => null),
      fetch(`${baseUrl}/api/events.json`, fetchOptions).then((r) => r.json()).catch(() => null),
      fetch(`${baseUrl}/api/blogs.json`, fetchOptions).then((r) => r.json()).catch(() => null),
      fetch(`${baseUrl}/api/gallery.json`, fetchOptions).then((r) => r.json()).catch(() => null),
      fetch(`${baseUrl}/api/team.json`, fetchOptions).then((r) => r.json()).catch(() => null),
      fetch(`${baseUrl}/api/settings.json`, fetchOptions).then((r) => r.json()).catch(() => null),
    ]);

    if (settingsRes?.success && settingsRes.data) {
      if (settingsRes.data.logoUrl) {
        dynamicCache.logo = getDirectImageUrl(settingsRes.data.logoUrl);
      }
    }

    if (homepageRes?.success && homepageRes.data) {
      const data = homepageRes.data;
      if (data.hero) {
        dynamicCache.hero = data.hero;
        if (data.hero.backgroundImageUrl) {
          dynamicCache.heroBg = getDirectImageUrl(data.hero.backgroundImageUrl);
        }
      }

      if (Array.isArray(data.leadership)) {
        dynamicCache.support = data.leadership.map((l: any) => {
          const imgUrl = getDirectImageUrl(l.photoUrl || '/images/support.jpg');
          return {
            name: l.name,
            role: l.role,
            bio: l.bio,
            image: imgUrl,
            img: imgUrl,
            linkedin: l.linkedinUrl,
          };
        });
      }

      if (Array.isArray(data.faculty)) {
        dynamicCache.facultyAdvisors = data.faculty.map((f: any) => {
          const imgUrl = getDirectImageUrl(f.photoUrl || '/images/advisor.jpg');
          return {
            name: f.name,
            role: f.title,
            title: f.title,
            department: f.department,
            bio: f.bio,
            image: imgUrl,
            img: imgUrl,
          };
        });
      }

      if (Array.isArray(data.faq) && data.faq.length > 0) {
        dynamicCache.faq = data.faq;
      }

      if (data.contact) {
        dynamicCache.contact = data.contact;
      }
    }

    const teamList = Array.isArray(teamRes?.data) ? teamRes.data : teamRes?.data?.items || [];
    if (teamList.length > 0) {
      const activeMembers = teamList.filter((m: any) => m.active);
      dynamicCache.teamCollage = activeMembers.map((m: any) => getDirectImageUrl(m.photoUrl));
      
      const deptMap: Record<string, any[]> = {};
      activeMembers.forEach((m: any) => {
        const dept = m.department || 'Core';
        if (!deptMap[dept]) deptMap[dept] = [];
        const imgUrl = getDirectImageUrl(m.photoUrl);
        deptMap[dept].push({
          name: m.name,
          role: m.position,
          img: imgUrl,
          image: imgUrl,
        });
      });

      dynamicCache.teamDepartments = Object.keys(deptMap).map((dept) => ({
        name: dept,
        role: dept,
        count: deptMap[dept].length,
        members: deptMap[dept],
      }));
    }

    const eventsList = Array.isArray(eventsRes?.data) ? eventsRes.data : eventsRes?.data?.items || [];
    if (eventsList.length > 0) {
      dynamicCache.events = eventsList.map((e: any) => {
        const imgUrl = getDirectImageUrl(e.bannerImage || '/images/events/event-1.jpg');
        return {
          id: e.id,
          title: e.title,
          status: e.status === 'LIVE' ? 'Live' : e.status === 'UPCOMING' ? 'Upcoming' : 'Completed',
          date: new Date(e.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          time: e.time,
          venue: e.venue,
          description: e.description,
          deadline: e.registrationDeadline || e.date,
          img: imgUrl,
          image: imgUrl,
        };
      });
    }

    const blogsList = Array.isArray(blogsRes?.data) ? blogsRes.data : blogsRes?.data?.items || [];
    if (blogsList.length > 0) {
      dynamicCache.blogs = blogsList.map((b: any) => {
        const imgUrl = getDirectImageUrl(b.coverImage || '/images/gallery/gallery-1.jpg');
        return {
          id: b.id,
          title: b.title,
          category: b.category,
          date: new Date(b.publishedAt || b.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          readTime: b.readTime,
          author: b.authorName,
          excerpt: b.excerpt,
          content: [b.content],
          img: imgUrl,
          image: imgUrl,
        };
      });
    }

    const galleryList = Array.isArray(galleryRes?.data) ? galleryRes.data : galleryRes?.data?.items || [];
    if (galleryList.length > 0) {
      dynamicCache.gallery = galleryList.map((g: any) => getDirectImageUrl(g.imageUrl));
    }

    return dynamicCache;
  } catch (err) {
    console.error('Error fetching site data from API', err);
    return dynamicCache;
  }
};

// SiteImages proxy object mapping dynamically to cached API data
export const siteImages = new Proxy(dynamicCache, {
  get(target: typeof dynamicCache, prop: keyof typeof dynamicCache) {
    return target[prop] ?? [];
  },
});
