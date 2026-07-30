import { getDirectImageUrl } from '@/lib/imageUtils';

/**
 * =========================================================================
 * SPEC E-CELL SITE IMAGES CONFIGURATION
 * =========================================================================
 * Paste your Google Drive share links, Unsplash links, or CDN URLs below!
 * Google Drive share links (e.g., https://drive.google.com/file/d/XYZ/view)
 * will automatically be converted into fast direct image streams.
 * =========================================================================
 */

export const siteImages = {
  // Brand & Hero Assets
  logo: getDirectImageUrl('/images/logo.png'),
  heroBg: getDirectImageUrl('/images/spec_low_elevation.avif'),
  hero3dLogo: getDirectImageUrl('/images/hero-3d-logo.png'),

  // Institutional Support (College Management)
  support: [
    {
      role: 'Chairman',
      name: 'Dr. Chairman',
      image: getDirectImageUrl('https://encrypted-tbn3.gstatic.com/images?q=tbn:ANd9GcQ_Zuz3haRHrSz0f3bnMlUTGa14Qc7Z5LLQ3-l04P98hv9CMXQU'),
    },
    {
      role: 'Secretary',
      name: 'Sri. Secretary',
      image: getDirectImageUrl('https://cdn.pixabay.com/photo/2017/07/24/19/57/tiger-2535888_640.jpg'),
    },
    {
      role: 'Academic Director',
      name: 'Dr. Academic Director',
      image: getDirectImageUrl('/images/support/academic-director.jpg'),
    },
    {
      role: 'Administrative Director',
      name: 'Prof. Admin Director',
      image: getDirectImageUrl('/images/support/administrative-director.jpg'),
    },
    {
      role: 'Principal',
      name: 'Dr. Principal',
      image: getDirectImageUrl('/images/support/principal.jpg'),
    },
  ],

  // Faculty Advisors
  facultyAdvisors: [
    {
      role: 'Faculty Advisor',
      name: 'Dr. Faculty Advisor 1',
      image: getDirectImageUrl('/images/support/academic-director.jpg'),
    },
    {
      role: 'Faculty Advisor',
      name: 'Prof. Faculty Advisor 2',
      image: getDirectImageUrl('/images/support/administrative-director.jpg'),
    },
  ],

  // Team Page Members (Grouped by Department & Count)
  teamDepartments: [
    {
      name: "President",
      role: "Leadership",
      count: 1,
      members: [{ name: "President", img: getDirectImageUrl("/images/team/president.jpg") }],
    },
    {
      name: "Vice President",
      role: "Leadership",
      count: 1,
      members: [{ name: "Vice President", img: getDirectImageUrl("/images/team/vice-president.jpg") }],
    },
    {
      name: "Operations & Execution",
      role: "Core",
      count: 3,
      members: [
        { name: "Member 1", img: getDirectImageUrl("/images/team/operations-1.jpg") },
        { name: "Member 2", img: getDirectImageUrl("/images/team/operations-2.jpg") },
        { name: "Member 3", img: getDirectImageUrl("/images/team/operations-3.jpg") },
      ],
    },
    {
      name: "Finance",
      role: "Core",
      count: 2,
      members: [
        { name: "Member 1", img: getDirectImageUrl("/images/team/finance-1.jpg") },
        { name: "Member 2", img: getDirectImageUrl("/images/team/finance-2.jpg") },
      ],
    },
    {
      name: "Designing & Editing",
      role: "Creative",
      count: 3,
      members: [
        { name: "Member 1", img: getDirectImageUrl("/images/team/design-1.jpg") },
        { name: "Member 2", img: getDirectImageUrl("/images/team/design-2.jpg") },
        { name: "Member 3", img: getDirectImageUrl("/images/team/design-3.jpg") },
      ],
    },
    {
      name: "Social Media & Marketing",
      role: "Creative",
      count: 3,
      members: [
        { name: "Member 1", img: getDirectImageUrl("/images/team/social-1.jpg") },
        { name: "Member 2", img: getDirectImageUrl("/images/team/social-2.jpg") },
        { name: "Member 3", img: getDirectImageUrl("/images/team/social-3.jpg") },
      ],
    },
    {
      name: "Documentation",
      role: "Support",
      count: 2,
      members: [
        { name: "Member 1", img: getDirectImageUrl("/images/team/documentation-1.jpg") },
        { name: "Member 2", img: getDirectImageUrl("/images/team/documentation-2.jpg") },
      ],
    },
    {
      name: "Public Relations",
      role: "Outreach",
      count: 4,
      members: [
        { name: "Member 1", img: getDirectImageUrl("/images/team/pr-1.jpg") },
        { name: "Member 2", img: getDirectImageUrl("/images/team/pr-2.jpg") },
        { name: "Member 3", img: getDirectImageUrl("/images/team/pr-3.jpg") },
        { name: "Member 4", img: getDirectImageUrl("/images/team/pr-4.jpg") },
      ],
    },
    {
      name: "Campus Ambassador",
      role: "Outreach",
      count: 3,
      members: [
        { name: "Member 1", img: getDirectImageUrl("/images/team/campus-1.jpg") },
        { name: "Member 2", img: getDirectImageUrl("/images/team/campus-2.jpg") },
        { name: "Member 3", img: getDirectImageUrl("/images/team/campus-3.jpg") },
      ],
    },
  ],

  // Scattered Team Collage Images (19 images)
  teamCollage: [
    getDirectImageUrl("/images/team/president.jpg"),
    getDirectImageUrl("/images/team/vice-president.jpg"),
    getDirectImageUrl("/images/team/operations-1.jpg"),
    getDirectImageUrl("/images/team/operations-2.jpg"),
    getDirectImageUrl("/images/team/operations-3.jpg"),
    getDirectImageUrl("/images/team/finance-1.jpg"),
    getDirectImageUrl("/images/team/finance-2.jpg"),
    getDirectImageUrl("/images/team/design-1.jpg"),
    getDirectImageUrl("/images/team/design-2.jpg"),
    getDirectImageUrl("/images/team/design-3.jpg"),
    getDirectImageUrl("/images/team/social-1.jpg"),
    getDirectImageUrl("/images/team/social-2.jpg"),
    getDirectImageUrl("/images/team/social-3.jpg"),
    getDirectImageUrl("/images/team/documentation-1.jpg"),
    getDirectImageUrl("/images/team/documentation-2.jpg"),
    getDirectImageUrl("/images/team/pr-1.jpg"),
    getDirectImageUrl("/images/team/pr-2.jpg"),
    getDirectImageUrl("/images/team/pr-3.jpg"),
    getDirectImageUrl("/images/team/pr-4.jpg"),
  ],

  // Events Images
  events: [
    {
      id: 1,
      title: "IPL Mega Auction 2026",
      status: "Live",
      date: "Aug 1, 2026",
      time: "10:00 AM – 4:00 PM",
      venue: "Rojamma Hall, SPEC",
      description:
        "Experience a once-in-a-lifetime opportunity to form your franchise, strategize player bids, manage team purse budgets, and compete to build the ultimate winning IPL squad.",
      deadline: "2026-07-31T23:59:59",
      img: getDirectImageUrl("/images/events/startup-pitch.jpg"),
    },
  ],

  // Blog Images
  blogs: [
    {
      id: 1,
      title: "How the Startup Pitch Changed the Game for Student Founders",
      category: "Event Recap",
      date: "Oct 24, 2026",
      readTime: "5 min read",
      author: "E-Cell Editorial Team",
      excerpt:
        "Insights and takeaways from our flagship pitch competition where student innovators showcased ground-breaking ideas.",
      content: [
        "The annual E-Cell Startup Pitch competition brought together over 40 student-led teams presenting solutions across Fintech, EdTech, Climate Tech, and Artificial Intelligence.",
        "Industry mentors and angel investors provided critical feedback, highlighting how early validation and clear value propositions differentiate winning concepts.",
        "The top three teams secured seed incubation support and direct mentorship from experienced founders, proving that campus innovation is stronger than ever.",
      ],
      img: getDirectImageUrl("/images/gallery/gallery-1.jpg"),
    },
    {
      id: 2,
      title: "Design Thinking Workshop Inspires the Next Wave of Creators",
      category: "Workshop",
      date: "Nov 10, 2026",
      readTime: "4 min read",
      author: "Design Lead",
      excerpt:
        "A deep dive into rapid prototyping, user empathy mapping, and high-impact visual design for modern products.",
      content: [
        "User-centric product design is often the deciding factor between user adoption and total churn. Our recent Design Thinking workshop tackled user empathy mapping head-on.",
        "Participants built interactive prototypes, conducted peer usability testing, and discovered how micro-interactions elevate brand value.",
        "Mastering design tools alongside entrepreneurial strategy empowers builders to ship polished MVPs in record time.",
      ],
      img: getDirectImageUrl("/images/gallery/gallery-2.jpg"),
    },
    {
      id: 3,
      title: "Navigating Seed Funding & Investor Relations as a Student Founder",
      category: "Insights",
      date: "Dec 02, 2026",
      readTime: "7 min read",
      author: "Finance Lead",
      excerpt:
        "Essential strategies for pitching to venture capitalists while balancing academics and product development.",
      content: [
        "Securing initial capital requires demonstrating strong unit economics, market size, and team execution capabilities.",
        "Student founders have unique access to university grants, hackathon prize pools, and specialized campus startup incubators.",
        "Building genuine relationships with angel networks early on lays the foundation for successful Series A fundraising.",
      ],
      img: getDirectImageUrl("/images/gallery/gallery-3.jpg"),
    },
    {
      id: 4,
      title: "Building Scalable Tech Infrastructure on a Student Budget",
      category: "Tech & Ops",
      date: "Dec 18, 2026",
      readTime: "6 min read",
      author: "Tech Core",
      excerpt:
        "How student startups leverage open-source tech stacks, cloud credits, and efficient workflows.",
      content: [
        "Bootstrapped startups can achieve enterprise-grade scale by taking full advantage of cloud credits, serverless architecture, and open-source tooling.",
        "Prioritizing lightweight code, lazy loading, and modern component architecture keeps cloud costs low while serving thousands of concurrent users.",
        "Lean execution and clean tech choices allow small teams to iterate rapidly based on real user feedback.",
      ],
      img: getDirectImageUrl("/images/gallery/gallery-4.jpg"),
    },
  ],

  // Gallery Photos
  gallery: [
    getDirectImageUrl("/images/gallery/gallery-1.jpg"),
    getDirectImageUrl("/images/gallery/gallery-2.jpg"),
    getDirectImageUrl("/images/gallery/gallery-3.jpg"),
    getDirectImageUrl("/images/gallery/gallery-4.jpg"),
    getDirectImageUrl("/images/gallery/gallery-5.jpg"),
    getDirectImageUrl("/images/gallery/gallery-6.jpg"),
  ],
};
