import { db } from './firebase';
import { collection, doc, getDocs, setDoc, writeBatch } from 'firebase/firestore';

const SEEDED_KEY = 'ecell_db_seeded_v1';

export async function seedFirebaseIfEmpty() {
  if (typeof window === 'undefined') return;
  if (localStorage.getItem(SEEDED_KEY) === 'true') return;

  try {
    // Check if settings document exists to determine if database is already set up
    const settingsSnap = await getDocs(collection(db, 'site_content'));
    if (!settingsSnap.empty) {
      localStorage.setItem(SEEDED_KEY, 'true');
      return;
    }

    console.log('Firestore is empty. Starting auto-seeding of initial demo data...');

    // 1. Seed Site Content (about, homepage, settings)
    await setDoc(doc(db, 'site_content', 'about'), {
      aboutDescription: 'SPEC E-Cell is a student-driven organization dedicated to empowering visionaries and fostering innovation on campus.',
      vision: 'To build a thriving innovation ecosystem that produces high-impact global leaders and breakthrough technology startups.',
      mission: 'To inspire, nurture, and accelerate student entrepreneurs.',
      corePillars: [
        {
          id: 'plr_1',
          title: 'Vision & Mission',
          description: 'To establish a self-sustaining ecosystem that transforms students into job creators, fostering leadership and commercializing ideas.',
          icon: 'Target',
        },
        {
          id: 'plr_2',
          title: 'Mentorship & Guidance',
          description: 'Connecting aspiring student founders with seasoned entrepreneurs, legal consultants, and VC partners for real-world insights.',
          icon: 'Compass',
        },
        {
          id: 'plr_3',
          title: 'Incubation Support',
          description: 'Providing infrastructure, resources, legal incorporation aid, and prototype development grants to promising college ventures.',
          icon: 'Zap',
        },
      ],
      statistics: [
        { id: 'stat_1', label: 'Incubated Startups', value: '15', suffix: '+' },
        { id: 'stat_2', label: 'Investors & Mentors', value: '50', suffix: '+' },
        { id: 'stat_3', label: 'Funding Disbursed', value: '₹50L', suffix: '+' },
        { id: 'stat_4', label: 'Students Reached', value: '5,000', suffix: '+' },
      ],
      milestones: [
        {
          id: 'mls_1',
          year: '2022',
          title: 'The Genesis',
          description: 'SPEC E-Cell was established with the goal of nurturing raw business concepts and fostering entrepreneurship on campus.',
        },
        {
          id: 'mls_2',
          year: '2023',
          title: 'Cohort 1.0 & Seed Fund',
          description: 'Launched our first startup cohort and distributed initial prototype grants. Two student ventures achieved commercial sales.',
        },
        {
          id: 'mls_3',
          year: '2024',
          title: 'National Recognition',
          description: 'Recognized as one of the fastest-growing college entrepreneurship cells, partnering with top angel network syndicates.',
        },
        {
          id: 'mls_4',
          year: '2025',
          title: 'Accelerator Partnerships',
          description: 'Created partnerships with global incubators and expanded physical co-working hubs for student teams.',
        },
      ],
      timetable: [],
      updatedAt: new Date().toISOString(),
    });

    await setDoc(doc(db, 'site_content', 'homepage'), {
      hero: {
        title: 'Fostering Campus Innovation & Entrepreneurship',
        subtitle: 'Connecting visionary student founders with world-class mentors, seed funding, and top venture syndicates.',
        backgroundImageUrl: '/images/spec_low_elevation.avif',
        ctaText: 'Explore Events',
        ctaLink: '/events',
      },
      faculty: [
        {
          id: 'fac_1',
          name: 'Dr. Ramesh Kumar',
          title: 'Faculty Advisor & Head of Research',
          department: 'ECE Department',
          bio: 'Dr. Ramesh has over 15 years of academic research and startup mentoring experience, specializing in deep tech solutions.',
          photoUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=250',
        },
      ],
      leadership: [
        {
          id: 'ldr_1',
          name: 'Sarah D\'souza',
          role: 'E-Cell President',
          bio: 'Sarah leads strategic initiatives, cohort selections, and incubator partnerships across the institution.',
          photoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=250',
          linkedinUrl: 'https://linkedin.com',
        },
      ],
      faq: [
        {
          id: 'faq_1',
          question: 'What is SPEC E-Cell?',
          answer: 'We are a student organization that fosters innovation, startup creation, and entrepreneurial skills on campus.',
          category: 'General',
        },
      ],
      contact: {
        email: 'contact@ecell.edu.in',
        phone: '+91 98765 43210',
        address: 'E-Cell Incubation Block, Innovation Center Campus, New Delhi 110001',
        officeHours: 'Mon - Fri, 9:00 AM - 5:00 PM',
        twitterUrl: 'https://twitter.com',
        linkedinUrl: 'https://linkedin.com',
        instagramUrl: 'https://instagram.com',
        githubUrl: 'https://github.com',
      },
      updatedAt: new Date().toISOString(),
    });

    await setDoc(doc(db, 'site_content', 'settings'), {
      collegeName: 'National Institute of Technology & Entrepreneurship',
      logoUrl: '/images/logo.png',
      email: 'contact@ecell.edu.in',
      phone: '+91 98765 43210',
      address: 'E-Cell Incubation Block, Innovation Center Campus, New Delhi 110001',
      footerText: '© 2026 E-Cell. Fostering future founders & technology innovators worldwide.',
      instagramUrl: 'https://instagram.com/ecell_official',
      linkedinUrl: 'https://linkedin.com/company/ecell-official',
      twitterUrl: 'https://twitter.com/ecell_official',
      youtubeUrl: 'https://youtube.com/@ecell_official',
      githubUrl: 'https://github.com/ecell-official',
      updatedAt: new Date().toISOString(),
    });

    // 2. Seed default team members
    const batch = writeBatch(db);
    const mockTeam = [
      {
        id: 'tm_1',
        name: 'Sarah D\'souza',
        position: 'President',
        department: 'Core Committee',
        photoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=250',
        email: 'sarah@ecell.com',
        linkedin: 'https://linkedin.com',
        displayOrder: 1,
        active: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'tm_2',
        name: 'Alex Johnson',
        position: 'Technical Lead',
        department: 'Tech & Product',
        photoUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=250',
        email: 'alex@ecell.com',
        linkedin: 'https://linkedin.com',
        displayOrder: 2,
        active: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];
    mockTeam.forEach((member) => {
      batch.set(doc(db, 'team', member.id), member);
    });

    // 3. Seed default events
    const mockEvents = [
      {
        id: 'evt_1',
        title: 'E-Summit 2026',
        slug: 'e-summit-2026',
        description: 'The annual entrepreneurship flagship summit hosting panel discussions, networking hubs, and pitch sessions.',
        content: 'Join us for a three-day celebration of entrepreneurship featuring venture capitalists, founders, and students.',
        venue: 'Main Auditorium',
        date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days from now
        time: '09:00 AM',
        registrationDeadline: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'UPCOMING',
        capacity: 500,
        registeredCount: 0,
        bannerImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=600',
        isFeatured: true,
        seoTitle: 'E-Summit 2026 | Annual Flagship Entrepreneurship Summit',
        metaDescription: 'The annual flagship event hosted by SPEC E-Cell.',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];
    mockEvents.forEach((evt) => {
      batch.set(doc(db, 'events', evt.id), evt);
    });

    // 4. Seed default blogs
    const mockBlogs = [
      {
        id: 'blg_1',
        title: 'Building a Campus Startup: A Complete Guide',
        slug: 'building-a-campus-startup-guide',
        excerpt: 'How to transition from a classroom idea to a commercial prototype utilizing college incubators.',
        content: 'Starting a company in college is one of the lowest-risk times in your life. This guide will walk you through setting up a team, validating your market, and sourcing seed funding...',
        category: 'Insights',
        authorName: 'Sarah D\'souza',
        authorRole: 'President',
        readTime: '6 min read',
        coverImage: 'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&q=80&w=600',
        tags: ['Guide', 'Campus Startup'],
        status: 'PUBLISHED',
        publishedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];
    mockBlogs.forEach((blog) => {
      batch.set(doc(db, 'blogs', blog.id), blog);
    });

    // 5. Seed default gallery items
    const mockGallery = [
      {
        id: 'gal_1',
        imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=400',
        caption: 'E-Summit Pitch Presentation',
        category: 'Summit',
        event: 'E-Summit 2025',
        displayOrder: 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];
    mockGallery.forEach((item) => {
      batch.set(doc(db, 'gallery', item.id), item);
    });

    await batch.commit();
    localStorage.setItem(SEEDED_KEY, 'true');
    console.log('Firestore seeder completed successfully.');
  } catch (error) {
    console.error('Error seeding initial Firestore data:', error);
  }
}
