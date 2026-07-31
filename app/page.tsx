'use client';

import { motion, useInView, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  ArrowUpRight,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Send,
  Calendar,
  Clock,
  MapPin,
  Sparkles,
} from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { siteImages, fetchSiteData } from "@/config/siteImages";


// Social media SVG icons
function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function Marquee({ text = "SPEC" }: { text?: string }) {
  return (
    <div className="w-full overflow-hidden bg-white text-black py-4 uppercase font-display font-black tracking-widest text-xs sm:text-sm flex relative">
      <motion.div
        className="flex whitespace-nowrap gap-12 shrink-0 pr-12"
        animate={{ x: ["0%", "-50%"] }}
        transition={{
          repeat: Infinity,
          duration: 15,
          ease: "linear",
        }}
      >
        {Array(15)
          .fill(text)
          .map((word, i) => (
            <span key={i} className="flex items-center gap-12">
              <span>{word}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-black block shrink-0" />
            </span>
          ))}
        {/* Duplicate for seamless loop */}
        {Array(15)
          .fill(text)
          .map((word, i) => (
            <span key={`dup-${i}`} className="flex items-center gap-12">
              <span>{word}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-black block shrink-0" />
            </span>
          ))}
      </motion.div>
    </div>
  );
}

// Pre-calculated random positions for 19 team member cards on the right side
const teamCardPositions = [
  { top: "2%", left: "0%", rotate: -5, z: 5 },
  { top: "0%", left: "22%", rotate: 3, z: 8 },
  { top: "5%", left: "48%", rotate: -2, z: 3 },
  { top: "3%", left: "72%", rotate: 6, z: 6 },
  { top: "18%", left: "8%", rotate: 4, z: 10 },
  { top: "20%", left: "35%", rotate: -7, z: 2 },
  { top: "16%", left: "60%", rotate: 2, z: 9 },
  { top: "22%", left: "80%", rotate: -4, z: 4 },
  { top: "38%", left: "0%", rotate: 5, z: 7 },
  { top: "35%", left: "25%", rotate: -3, z: 11 },
  { top: "40%", left: "50%", rotate: 7, z: 1 },
  { top: "36%", left: "75%", rotate: -6, z: 12 },
  { top: "55%", left: "10%", rotate: -1, z: 6 },
  { top: "52%", left: "38%", rotate: 4, z: 13 },
  { top: "58%", left: "62%", rotate: -5, z: 3 },
  { top: "70%", left: "0%", rotate: 3, z: 8 },
  { top: "68%", left: "28%", rotate: -4, z: 5 },
  { top: "72%", left: "55%", rotate: 6, z: 10 },
  { top: "65%", left: "78%", rotate: -2, z: 7 },
];

const faqItems = [
  {
    question: "How to join E-Cell?",
    answer:
      "Applications open at the beginning of each academic semester. We host recruitment drives featuring online screening, skill-based tasks, and interactive interviews. Keep an eye on our Instagram and LinkedIn for official recruitment announcements!",
  },
  {
    question: "How to pitch a startup idea?",
    answer:
      "You can submit your pitch deck through our incubation portal or register for our flagship 'Startup Pitch' event. Selected founders get 1-on-1 feedback, mentorship from industry leaders, and direct access to seed funding opportunities.",
  },
  {
    question: "What incubation support is provided?",
    answer:
      "SPEC E-Cell offers complete 360-degree incubation support including pitch deck refinement, patent & IP legal assistance, dedicated co-working space, cloud computing credits, MVP technical guidance, and connections with angel investor networks.",
  },
  {
    question: "Can non-technical students join SPEC E-Cell?",
    answer:
      "KERNEL & core team positions are open to students across all branches! Whether you specialize in design, finance, marketing, content writing, PR, or software, every startup team needs diverse perspectives to succeed.",
  },
  {
    question: "Are E-Cell workshops and hackathons open to all?",
    answer:
      "Yes, the majority of our workshops, speaker panels, and flagship hackathons are open to all students across institutions who are passionate about technology, innovation, and entrepreneurship.",
  },
];

function useCountdown(deadline: string) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const target = new Date(deadline).getTime();

    const update = () => {
      const now = Date.now();
      const diff = Math.max(0, target - now);
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [deadline]);

  return timeLeft;
}

export default function HomePage() {
  const liveEvent = siteImages.events.find((e) => e.status === "Live") || siteImages.events[0];
  const countdown = useCountdown(liveEvent?.deadline || "2026-07-31T23:59:59");

  const contactRef = useRef<HTMLDivElement>(null);
  const contactInView = useInView(contactRef, { once: true, margin: "-100px" });

  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Contact form state & validation
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const validateField = (name: string, value: string): string => {
    let error = "";
    if (name === "firstName") {
      if (!value.trim()) error = "First name is required";
      else if (value.trim().length < 2) error = "First name must be at least 2 characters";
    }
    if (name === "lastName") {
      if (!value.trim()) error = "Last name is required";
    }
    if (name === "email") {
      if (!value.trim()) error = "Email address is required";
      else if (!/\S+@\S+\.\S+/.test(value)) error = "Please enter a valid email address";
    }
    if (name === "message") {
      if (!value.trim()) error = "Message is required";
      else if (value.trim().length < 10) error = "Message must be at least 10 characters";
    }
    return error;
  };

  const handleInputChange = (field: string, value: string) => {
    const newFormData = { ...formData, [field]: value };
    setFormData(newFormData);

    if (touched[field]) {
      const err = validateField(field, value);
      setErrors((prev) => ({ ...prev, [field]: err }));
    }
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const err = validateField(field, formData[field as keyof typeof formData]);
    setErrors((prev) => ({ ...prev, [field]: err }));
  };

  const [siteData, setSiteData] = useState<any>(siteImages);
  const [isLoadingData, setIsLoadingData] = useState(true);

  useEffect(() => {
    fetchSiteData().then((data) => {
      setSiteData({ ...data });
      setIsLoadingData(false);
    });
  }, []);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newTouched = { firstName: true, lastName: true, email: true, message: true };
    setTouched(newTouched);

    const newErrors: Record<string, string> = {};
    Object.keys(formData).forEach((key) => {
      const err = validateField(key, formData[key as keyof typeof formData]);
      if (err) newErrors[key] = err;
    });

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      setIsSubmitting(true);
      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setToastMessage(
            `Thank you, ${formData.firstName}! Your message has been sent successfully. We'll get back to you soon.`
          );
          setFormData({ firstName: "", lastName: "", email: "", message: "" });
          setTouched({});
          setErrors({});
          setTimeout(() => setToastMessage(null), 5000);
        } else {
          setErrors({ form: data.error?.message || 'Failed to send message.' });
        }
      } catch (err) {
        setErrors({ form: 'Network error occurred. Please try again.' });
      } finally {
        setIsSubmitting(false);
      }
    }
  };


  return (
    <div className="bg-black relative">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 350, damping: 25 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-emerald-950 via-neutral-900 to-emerald-950 border border-emerald-500/40 text-emerald-200 px-6 py-3.5 rounded-full shadow-[0_0_30px_rgba(16,185,129,0.3)] backdrop-blur-2xl flex items-center gap-3 max-w-xl text-center text-xs md:text-sm font-semibold"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section className="relative h-screen flex items-center px-8 overflow-hidden">
        {/* Background building image */}
        <div className="absolute inset-0 z-0">
          <img
            src={siteImages.heroBg}
            alt="College Building"
            className="w-full h-full object-cover opacity-60 grayscale"
          />
          {/* Black overlay in gradient effect with black in bottom and no color on top */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent" />
        </div>

        <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center text-center md:text-left mt-16 md:mt-0">
          <div className="max-w-2xl">
            <motion.h1
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="text-5xl sm:text-7xl md:text-9xl font-display font-bold uppercase tracking-tighter leading-none"
            >
              {siteData.hero?.title || (
                <>
                  Spec's
                  <br />
                  E-Cell
                </>
              )}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="mt-6 text-lg sm:text-xl text-neutral-400 max-w-md mx-auto md:mx-0"
            >
              {siteData.hero?.subtitle || "Empowering the next generation of innovators and entrepreneurs."}
            </motion.p>

          </div>
          {/* 3D Logo image on the right */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="mt-12 md:mt-0 w-80 h-80 md:w-96 md:h-96 bg-white/5 backdrop-blur-3xl border border-white/10 rounded-full flex items-center justify-center shadow-[0_0_100px_rgba(255,255,255,0.1)] overflow-hidden group"
          >
            <img
              src={siteImages.hero3dLogo}
              alt="E-CELL 3D Logo"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
          </motion.div>
        </div>
      </section>

      {/* Live Event Registration Banner Card */}
      <section className="py-12 px-6 sm:px-8 bg-black relative z-20">
        <div className="max-w-7xl mx-auto">
          <Link
            href="/events"
            className="group relative block w-full rounded-3xl p-8 sm:p-10 md:p-12 overflow-hidden transition-all duration-500 bg-gradient-to-br from-white/[0.08] via-white/[0.02] to-transparent backdrop-blur-2xl border border-white/20 shadow-[inset_0_1.5px_1.5px_rgba(255,255,255,0.35),0_10px_30px_rgba(0,0,0,0.5)] hover:border-white/40 hover:shadow-[0_0_40px_rgba(255,255,255,0.15)]"
          >
            {/* Background Image Overlay with Grayscale to Color hover transition */}
            {liveEvent?.img && (
              <div className="absolute inset-0 z-0 opacity-20 group-hover:opacity-30 transition-opacity duration-700">
                <img
                  src={liveEvent.img}
                  alt={liveEvent.title}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black via-black/85 to-black/70" />
              </div>
            )}

            {/* Glass Corner Accent on Hover */}
            <div className="absolute top-0 right-0 w-8 h-8 sm:w-12 sm:h-12 bg-gradient-to-br from-white/[0.12] to-transparent border-l border-b border-white/20 rounded-bl-xl sm:rounded-bl-2xl transition-all duration-500 ease-out flex items-center justify-center group-hover:w-16 group-hover:h-16 group-hover:from-white/25 group-hover:to-white/5 group-hover:border-white/30 group-hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_0_20px_rgba(255,255,255,0.2)] z-20">
              <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5 text-white/50 group-hover:text-white transition-all duration-500 transform group-hover:scale-110" />
            </div>

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              {/* Left Column: Live Badge, Title & Details */}
              <div className="space-y-4 max-w-2xl">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-black text-xs font-bold uppercase tracking-wider shadow-lg">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                    </span>
                    Live Event Registration
                  </span>
                  <span className="text-xs uppercase tracking-widest text-neutral-400 font-mono flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-white/70" /> Registration Open
                  </span>
                </div>

                <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold uppercase tracking-tight text-white group-hover:text-neutral-200 transition-colors">
                  {liveEvent?.title || "IPL Mega Auction 2026"}
                </h2>

                <p className="text-neutral-400 text-sm sm:text-base leading-relaxed">
                  {liveEvent?.description ||
                    "Experience a once-in-a-lifetime opportunity to form your franchise, strategize player bids, manage team purse budgets, and compete to build the ultimate winning squad."}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2 text-xs sm:text-sm text-neutral-300">
                  {liveEvent?.date && (
                    <span className="flex items-center gap-2 bg-white/5 px-3.5 py-1.5 rounded-xl border border-white/10 backdrop-blur-md">
                      <Calendar className="w-4 h-4 text-white/70" /> {liveEvent.date}
                    </span>
                  )}
                  {liveEvent?.time && (
                    <span className="flex items-center gap-2 bg-white/5 px-3.5 py-1.5 rounded-xl border border-white/10 backdrop-blur-md">
                      <Clock className="w-4 h-4 text-white/70" /> {liveEvent.time}
                    </span>
                  )}
                  {liveEvent?.venue && (
                    <span className="flex items-center gap-2 bg-white/5 px-3.5 py-1.5 rounded-xl border border-white/10 backdrop-blur-md">
                      <MapPin className="w-4 h-4 text-white/70" /> {liveEvent.venue}
                    </span>
                  )}
                </div>
              </div>

              {/* Right Column: Ticking Countdown & CTA Button */}
              <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between lg:justify-center gap-6 shrink-0 border-t lg:border-t-0 lg:border-l border-white/10 pt-6 lg:pt-0 lg:pl-10">
                <div className="text-left lg:text-right">
                  <span className="text-[10px] uppercase tracking-widest text-neutral-400 font-mono block mb-2">
                    Registration Deadline
                  </span>
                  <div className="flex gap-2">
                    {[
                      { value: countdown.days, label: "Days" },
                      { value: countdown.hours, label: "Hrs" },
                      { value: countdown.minutes, label: "Min" },
                      { value: countdown.seconds, label: "Sec" },
                    ].map((unit, idx) => (
                      <div key={idx} className="flex flex-col items-center">
                        <span className="text-sm sm:text-base font-display font-black text-white bg-white/10 rounded-lg px-2.5 py-1 min-w-[36px] text-center border border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.3)]">
                          {String(unit.value).padStart(2, "0")}
                        </span>
                        <span className="text-[8px] uppercase tracking-widest text-neutral-400 mt-1">
                          {unit.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="inline-flex items-center gap-2 bg-white text-black px-8 py-4 rounded-full uppercase text-xs sm:text-sm font-bold tracking-wider hover:bg-neutral-200 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.15)] group-hover:scale-105 duration-300">
                  <span>Register Now</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* About Us Section */}
      <section className="py-32 px-8 bg-black relative">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-display font-bold mb-16 uppercase tracking-wider text-center">
            About Us
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative group/container">
            {/* Cards */}
            {[
              {
                title: "Who are we",
                desc: "A collective of visionary students driven by the passion to build, create, and scale.",
              },
              {
                title: "What is E-Cell",
                desc: "The entrepreneurial hub of the college, bridging the gap between ideas and execution.",
              },
              {
                title: "Mission",
                desc: "To cultivate an entrepreneurial mindset and provide resources for student startups to thrive.",
              },
              {
                title: "Vision",
                desc: "To be the premier ecosystem for fostering globally competitive student enterprises.",
              },
            ].map((card, i) => (
              <Link
                key={i}
                href="/about"
                className="group relative h-80 rounded-2xl p-8 flex flex-col justify-end overflow-hidden transition-all duration-500 hover:scale-105 hover:z-10 bg-gradient-to-br from-white/[0.08] via-white/[0.02] to-transparent backdrop-blur-2xl border border-white/20 shadow-[inset_0_1.5px_1.5px_rgba(255,255,255,0.35),0_10px_30px_rgba(0,0,0,0.5)] hover:border-white/35 block"
              >
                <div className="absolute inset-0 bg-neutral-850/20 transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/85 to-transparent" />

                {/* Glass Corner Accent on Hover */}
                <div className="absolute top-0 right-0 w-8 h-8 bg-gradient-to-br from-white/[0.12] to-transparent border-l border-b border-white/20 rounded-bl-xl transition-all duration-500 ease-out flex items-center justify-center group-hover:w-14 group-hover:h-14 group-hover:from-white/25 group-hover:to-white/5 group-hover:border-white/30 group-hover:rounded-bl-2xl group-hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_0_20px_rgba(255,255,255,0.2)]">
                  <ArrowUpRight className="w-3.5 h-3.5 text-white/50 group-hover:text-white transition-all duration-500 transform group-hover:scale-110" />
                </div>

                <div className="relative z-10">
                  <h3 className="text-2xl font-display font-bold mb-3">{card.title}</h3>
                  <p className="text-neutral-400 text-sm leading-relaxed opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 delay-100">
                    {card.desc}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Marquee text="SPEC" />

      {/* Our Support Section */}
      <section className="py-32 px-8 bg-neutral-950/80 border-t border-white/5 relative">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
            <div>
              <span className="text-xs font-mono uppercase tracking-[0.2em] text-neutral-400 block mb-3">
                Institutional Leadership
              </span>
              <h2 className="text-4xl sm:text-5xl font-display font-bold uppercase tracking-wider text-white">
                Our Support
              </h2>
            </div>
            <p className="text-neutral-400 text-sm max-w-md leading-relaxed">
              Guided by the vision, wisdom, and steadfast encouragement of our college management.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {(siteData.support?.length ? siteData.support : siteImages.support).map((member: any, i: number) => (
              <div
                key={i}
                className="group relative aspect-[4/5] rounded-2xl overflow-hidden border border-white/15 bg-neutral-900 shadow-xl transition-all duration-500 hover:border-white/40 hover:shadow-[0_0_30px_rgba(255,255,255,0.15)] flex flex-col justify-end cursor-pointer"
              >
                {/* Image background with Grayscale initially, color on hover */}
                <img
                  src={member.image || member.img}
                  alt={member.name}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700 ease-out"
                />

                {/* Dark gradient overlay for text readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent opacity-90 group-hover:opacity-85 transition-opacity duration-500" />

                {/* Glass Corner Accent on Hover */}
                <div className="absolute top-0 right-0 w-8 h-8 bg-gradient-to-br from-white/[0.12] to-transparent border-l border-b border-white/20 rounded-bl-xl transition-all duration-500 ease-out flex items-center justify-center group-hover:w-12 group-hover:h-12 group-hover:from-white/25 group-hover:to-white/5 group-hover:border-white/30 group-hover:rounded-bl-2xl group-hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_0_20px_rgba(255,255,255,0.2)] z-10">
                  <ArrowUpRight className="w-3.5 h-3.5 text-white/50 group-hover:text-white transition-all duration-500" />
                </div>

                {/* Name and position overlaid directly ON top of the picture */}
                <div className="relative z-10 p-5 transform transition-transform duration-500 group-hover:-translate-y-1">
                  <span className="inline-block text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-neutral-300 mb-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md">
                    {member.role}
                  </span>
                  <h3 className="text-lg sm:text-xl font-display font-bold text-white leading-snug drop-shadow-md">
                    {member.name}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Faculty Advisors Section */}
      <section className="py-24 px-8 bg-black border-t border-white/5 relative">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
            <div>
              <span className="text-xs font-mono uppercase tracking-[0.2em] text-neutral-400 block mb-3">
                Academic Guidance & Mentorship
              </span>
              <h2 className="text-4xl sm:text-5xl font-display font-bold uppercase tracking-wider text-white">
                Our Faculty Advisors
              </h2>
            </div>
            <p className="text-neutral-400 text-sm max-w-md leading-relaxed">
              Guiding student innovation, steering incubation initiatives, and fostering technical excellence.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {(siteData.facultyAdvisors?.length ? siteData.facultyAdvisors : siteImages.facultyAdvisors).map((member: any, i: number) => (
              <div
                key={i}
                className="group relative aspect-[4/5] rounded-2xl overflow-hidden border border-white/15 bg-neutral-900 shadow-xl transition-all duration-500 hover:border-white/40 hover:shadow-[0_0_30px_rgba(255,255,255,0.15)] flex flex-col justify-end cursor-pointer"
              >
                {/* Image background with Grayscale initially, color on hover */}
                <img
                  src={member.image || member.img}
                  alt={member.name}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700 ease-out"
                />


                {/* Dark gradient overlay for text readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent opacity-90 group-hover:opacity-85 transition-opacity duration-500" />

                {/* Glass Corner Accent on Hover */}
                <div className="absolute top-0 right-0 w-8 h-8 bg-gradient-to-br from-white/[0.12] to-transparent border-l border-b border-white/20 rounded-bl-xl transition-all duration-500 ease-out flex items-center justify-center group-hover:w-12 group-hover:h-12 group-hover:from-white/25 group-hover:to-white/5 group-hover:border-white/30 group-hover:rounded-bl-2xl group-hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_0_20px_rgba(255,255,255,0.2)] z-10">
                  <ArrowUpRight className="w-3.5 h-3.5 text-white/50 group-hover:text-white transition-all duration-500" />
                </div>

                {/* Name and position overlaid directly ON top of the picture */}
                <div className="relative z-10 p-5 transform transition-transform duration-500 group-hover:-translate-y-1">
                  <span className="inline-block text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-neutral-300 mb-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md">
                    {member.role}
                  </span>
                  <h3 className="text-lg sm:text-xl font-display font-bold text-white leading-snug drop-shadow-md">
                    {member.name}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Meet Our Team Section */}
      <section className="py-32 px-8 overflow-hidden border-t border-white/5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-16 items-start">
          <div className="md:w-1/3">
            <h2 className="text-4xl font-display font-bold mb-6 uppercase tracking-wider">
              Meet Our Team
            </h2>
            <p className="text-neutral-400 mb-8 leading-relaxed">
              The minds and makers behind the operations. A diverse group of thinkers and doers.
            </p>
            <Link
              href="/team"
              className="inline-flex items-center gap-2 border border-white px-6 py-3 rounded-full hover:bg-white hover:text-black transition-colors uppercase text-sm font-semibold tracking-wider"
            >
              View All <ArrowUpRight size={16} />
            </Link>
          </div>

          {/* 19 cards arranged randomly on the right */}
          <div className="md:w-2/3 relative min-h-[500px] md:min-h-[700px]">
            {/* Mobile: scrollable grid / Desktop: scattered collage */}
            <div className="flex flex-wrap gap-3 md:hidden justify-center">
              {siteImages.teamCollage.slice(0, 19).map((img, i) => (
                <div
                  key={i}
                  className="w-24 h-28 rounded-lg overflow-hidden border-2 border-white shadow-lg bounce-card cursor-pointer"
                >
                  <img
                    src={img}
                    alt={`Team member ${i + 1}`}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover grayscale"
                  />
                </div>
              ))}
            </div>

            {/* Desktop: Randomly positioned collage */}
            <div className="hidden md:block relative w-full h-[700px]">
              {siteImages.teamCollage.slice(0, 19).map((img, i) => {
                const pos = teamCardPositions[i];
                return (
                  <div
                    key={i}
                    className="absolute w-[120px] h-[150px] rounded-xl overflow-hidden border-2 border-white shadow-2xl bounce-card cursor-pointer hover:z-50 transition-shadow duration-300 hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] animate-fade-in"
                    style={{
                      top: pos.top,
                      left: pos.left,
                      zIndex: pos.z,
                      transform: `rotate(${pos.rotate}deg)`,
                      animationDelay: `${i * 50}ms`,
                    }}
                  >
                    <img
                      src={img}
                      alt={`Team member ${i + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-500"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <Marquee text="ECELL" />

      {/* Events Section — Cards redirect to /events */}
      <section className="py-32 px-8 bg-neutral-950">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-end mb-16">
            <h2 className="text-4xl font-display font-bold uppercase tracking-wider">Events</h2>
            <Link
              href="/events"
              className="text-sm uppercase tracking-widest text-neutral-400 hover:text-white pb-1 border-b border-white/30 hover:border-white transition-colors"
            >
              All Events
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {siteImages.events.map((event, i) => (
              <Link
                key={i}
                href="/events"
                className="group relative aspect-[3/4] rounded-xl overflow-hidden cursor-pointer block"
              >
                <img
                  src={event.img}
                  alt={event.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                {/* Status Badge */}
                <div className="absolute top-4 left-4 px-3 py-1 bg-white text-black text-xs font-bold uppercase tracking-wider rounded-full z-10">
                  {event.status}
                </div>

                {/* Glass Corner Accent on Hover */}
                <div className="absolute top-0 right-0 w-8 h-8 bg-gradient-to-br from-white/[0.12] to-transparent border-l border-b border-white/20 rounded-bl-xl transition-all duration-500 ease-out flex items-center justify-center group-hover:w-14 group-hover:h-14 group-hover:from-white/25 group-hover:to-white/5 group-hover:border-white/30 group-hover:rounded-bl-2xl group-hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_0_20px_rgba(255,255,255,0.2)] z-10">
                  <ArrowUpRight className="w-3.5 h-3.5 text-white/50 group-hover:text-white transition-all duration-500 transform group-hover:scale-110" />
                </div>

                {/* Content */}
                <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                  <h3 className="text-2xl font-display font-bold text-white mb-2">{event.title}</h3>
                  <div className="h-0 opacity-0 group-hover:h-auto group-hover:opacity-100 group-hover:mt-4 transition-all duration-500 overflow-hidden">
                    <span className="inline-flex items-center gap-2 text-sm text-white/80 uppercase tracking-wider font-semibold">
                      View Details <ArrowUpRight size={14} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Blog Section */}
      <section className="py-32 px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-end mb-16">
            <h2 className="text-4xl font-display font-bold uppercase tracking-wider">
              Latest Insights
            </h2>
            <Link
              href="/blog"
              className="text-sm uppercase tracking-widest text-neutral-400 hover:text-white pb-1 border-b border-white/30 hover:border-white transition-colors"
            >
              View All Insights <ArrowUpRight size={14} className="inline ml-1" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {siteImages.blogs.slice(0, 2).map((blog, i) => (
              <Link key={i} href="/blog" className="group cursor-pointer block">
                <div className="aspect-video rounded-xl overflow-hidden mb-6">
                  <img
                    src={blog.img}
                    alt={blog.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover grayscale group-hover:scale-105 group-hover:grayscale-0 transition-all duration-700"
                  />
                </div>
                <div className="flex items-center gap-4 text-xs uppercase tracking-widest text-neutral-500 mb-3">
                  <span>{blog.date}</span>
                  <span className="w-1 h-1 rounded-full bg-neutral-500" />
                  <span>{blog.category}</span>
                </div>
                <h3 className="text-2xl font-display font-bold group-hover:text-neutral-300 transition-colors">
                  {blog.title}
                </h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Section (Pinterest Style Masonry) */}
      <section className="py-32 px-8 bg-neutral-950">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-display font-bold mb-16 uppercase tracking-wider">
            Gallery
          </h2>
          <div className="masonry-grid">
            {siteImages.gallery.map((src, i) => (
              <div
                key={i}
                className="masonry-item rounded-xl overflow-hidden group cursor-pointer border border-white/15 glass-card"
              >
                <img
                  src={src}
                  alt={`Gallery photo ${i + 1}`}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto object-cover grayscale group-hover:grayscale-0 transition-all duration-500 hover:scale-105"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-32 px-8 bg-black relative border-t border-white/5">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-xs uppercase tracking-[0.2em] text-neutral-400 font-mono mb-3 flex items-center justify-center gap-2">
              <HelpCircle className="w-4 h-4 text-white/60" /> Frequently Asked Questions
            </span>
            <h2 className="text-4xl md:text-5xl font-display font-bold uppercase tracking-wider">
              Got Questions?
            </h2>
            <p className="text-neutral-400 mt-4 max-w-lg mx-auto text-sm sm:text-base">
              Everything you need to know about joining SPEC E-Cell, pitching your startup idea, and
              accessing incubation resources.
            </p>
          </div>

          <div className="space-y-4">
            {faqItems.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={index}
                  className="rounded-2xl border border-white/15 overflow-hidden bg-gradient-to-br from-white/[0.07] via-white/[0.02] to-transparent backdrop-blur-2xl transition-all duration-300 hover:border-white/30 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="w-full p-6 text-left flex items-center justify-between gap-4 font-display text-base sm:text-xl font-bold uppercase tracking-tight focus:outline-none group cursor-pointer"
                  >
                    <span className="text-white group-hover:text-neutral-200 transition-colors">
                      {faq.question}
                    </span>
                    <div
                      className={`w-8 h-8 rounded-full border border-white/20 flex items-center justify-center shrink-0 transition-transform duration-300 ${isOpen ? "bg-white text-black rotate-180" : "bg-white/5 text-white group-hover:border-white/40"}`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-6 text-neutral-400 text-sm sm:text-base leading-relaxed border-t border-white/10 pt-4">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Connect & Contact */}
      <section className="py-32 px-8 border-t border-white/5">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-24">
          {/* Connect With Us — with social media icons */}
          <div>
            <h2 className="text-4xl font-display font-bold mb-12 uppercase tracking-wider">
              Connect With Us
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
              <a
                href="https://www.instagram.com/ecell.spec/"
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square rounded-2xl overflow-hidden border border-white/20 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-white/[0.08] via-white/[0.02] to-transparent backdrop-blur-2xl shadow-[inset_0_1.5px_1.5px_rgba(255,255,255,0.35),0_10px_30px_rgba(0,0,0,0.5)] hover:border-white/35 transition-all duration-500 p-4"
              >
                {/* Glass Corner Accent */}
                <div className="absolute top-0 right-0 w-8 h-8 bg-gradient-to-br from-white/[0.12] to-transparent border-l border-b border-white/20 rounded-bl-xl transition-all duration-500 ease-out flex items-center justify-center group-hover:w-12 group-hover:h-12 group-hover:from-white/25 group-hover:to-white/5 group-hover:border-white/30 group-hover:rounded-bl-2xl group-hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_0_20px_rgba(255,255,255,0.2)]">
                  <ArrowUpRight className="w-3.5 h-3.5 text-white/50 group-hover:text-white transition-all duration-500" />
                </div>
                <InstagramIcon className="w-9 h-9 sm:w-10 sm:h-10 text-white/70 group-hover:text-white group-hover:scale-110 transition-all duration-500 z-10" />
                <span className="text-sm font-bold uppercase tracking-widest z-10 group-hover:scale-105 transition-transform text-center">
                  Instagram
                </span>
              </a>
              <a
                href="https://www.linkedin.com/in/e-cell-spec-ba8600379"
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square rounded-2xl overflow-hidden border border-white/20 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-white/[0.08] via-white/[0.02] to-transparent backdrop-blur-2xl shadow-[inset_0_1.5px_1.5px_rgba(255,255,255,0.35),0_10px_30px_rgba(0,0,0,0.5)] hover:border-white/35 transition-all duration-500 p-4"
              >
                {/* Glass Corner Accent */}
                <div className="absolute top-0 right-0 w-8 h-8 bg-gradient-to-br from-white/[0.12] to-transparent border-l border-b border-white/20 rounded-bl-xl transition-all duration-500 ease-out flex items-center justify-center group-hover:w-12 group-hover:h-12 group-hover:from-white/25 group-hover:to-white/5 group-hover:border-white/30 group-hover:rounded-bl-2xl group-hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_0_20px_rgba(255,255,255,0.2)]">
                  <ArrowUpRight className="w-3.5 h-3.5 text-white/50 group-hover:text-white transition-all duration-500" />
                </div>
                <LinkedinIcon className="w-9 h-9 sm:w-10 sm:h-10 text-white/70 group-hover:text-white group-hover:scale-110 transition-all duration-500 z-10" />
                <span className="text-sm font-bold uppercase tracking-widest z-10 group-hover:scale-105 transition-transform text-center">
                  LinkedIn
                </span>
              </a>
              <a
                href="https://www.spechyd.ac.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square rounded-2xl overflow-hidden border border-white/20 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-white/[0.08] via-white/[0.02] to-transparent backdrop-blur-2xl shadow-[inset_0_1.5px_1.5px_rgba(255,255,255,0.35),0_10px_30px_rgba(0,0,0,0.5)] hover:border-white/35 transition-all duration-500 p-4"
              >
                {/* Glass Corner Accent */}
                <div className="absolute top-0 right-0 w-8 h-8 bg-gradient-to-br from-white/[0.12] to-transparent border-l border-b border-white/20 rounded-bl-xl transition-all duration-500 ease-out flex items-center justify-center group-hover:w-12 group-hover:h-12 group-hover:from-white/25 group-hover:to-white/5 group-hover:border-white/30 group-hover:rounded-bl-2xl group-hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_0_20px_rgba(255,255,255,0.2)]">
                  <ArrowUpRight className="w-3.5 h-3.5 text-white/50 group-hover:text-white transition-all duration-500" />
                </div>
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border border-white/20 bg-white/10 flex items-center justify-center p-1.5 z-10 group-hover:scale-110 group-hover:border-white/40 transition-all duration-500 overflow-hidden">
                  <img
                    src={siteImages.logo}
                    alt="SPEC Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="text-sm font-bold uppercase tracking-widest z-10 group-hover:scale-105 transition-transform text-center">
                  SPEC Website
                </span>
              </a>
            </div>
          </div>

          {/* Contact Us — Glass card with scroll-reveal animation */}
          <div ref={contactRef}>
            <h2 className="text-4xl font-display font-bold mb-12 uppercase tracking-wider">
              Contact Us
            </h2>
            <motion.div
              initial={{ opacity: 0, y: 80 }}
              animate={contactInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 80 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="relative rounded-2xl p-8 md:p-10 overflow-hidden bg-gradient-to-br from-white/[0.08] via-white/[0.02] to-transparent backdrop-blur-2xl border border-white/20 shadow-[inset_0_1.5px_1.5px_rgba(255,255,255,0.35),0_10px_30px_rgba(0,0,0,0.5)]"
            >
              {/* Glass Corner Accent */}
              <div className="absolute top-0 right-0 w-8 h-8 bg-gradient-to-br from-white/[0.12] to-transparent border-l border-b border-white/20 rounded-bl-xl flex items-center justify-center">
                <ArrowUpRight className="w-3.5 h-3.5 text-white/50" />
              </div>

              <form onSubmit={handleContactSubmit} className="space-y-6" noValidate>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs uppercase tracking-widest text-neutral-400 flex justify-between items-center">
                      <span>First Name *</span>
                      {touched.firstName && errors.firstName && (
                        <span className="text-rose-400 text-[11px] font-semibold flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 inline" /> {errors.firstName}
                        </span>
                      )}
                    </label>
                    <input
                      type="text"
                      value={formData.firstName}
                      onChange={(e) => handleInputChange("firstName", e.target.value)}
                      onBlur={() => handleBlur("firstName")}
                      placeholder="Jane"
                      className={`w-full bg-transparent border-b pb-2 focus:outline-none transition-colors text-white ${touched.firstName && errors.firstName
                          ? "border-rose-500/80 focus:border-rose-400"
                          : "border-white/20 focus:border-white"
                        }`}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs uppercase tracking-widest text-neutral-400 flex justify-between items-center">
                      <span>Last Name *</span>
                      {touched.lastName && errors.lastName && (
                        <span className="text-rose-400 text-[11px] font-semibold flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 inline" /> {errors.lastName}
                        </span>
                      )}
                    </label>
                    <input
                      type="text"
                      value={formData.lastName}
                      onChange={(e) => handleInputChange("lastName", e.target.value)}
                      onBlur={() => handleBlur("lastName")}
                      placeholder="Doe"
                      className={`w-full bg-transparent border-b pb-2 focus:outline-none transition-colors text-white ${touched.lastName && errors.lastName
                          ? "border-rose-500/80 focus:border-rose-400"
                          : "border-white/20 focus:border-white"
                        }`}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-neutral-400 flex justify-between items-center">
                    <span>Email Address *</span>
                    {touched.email && errors.email && (
                      <span className="text-rose-400 text-[11px] font-semibold flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 inline" /> {errors.email}
                      </span>
                    )}
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    onBlur={() => handleBlur("email")}
                    placeholder="jane@example.com"
                    className={`w-full bg-transparent border-b pb-2 focus:outline-none transition-colors text-white ${touched.email && errors.email
                        ? "border-rose-500/80 focus:border-rose-400"
                        : "border-white/20 focus:border-white"
                      }`}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-neutral-400 flex justify-between items-center">
                    <span>Message *</span>
                    {touched.message && errors.message && (
                      <span className="text-rose-400 text-[11px] font-semibold flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 inline" /> {errors.message}
                      </span>
                    )}
                  </label>
                  <textarea
                    rows={4}
                    value={formData.message}
                    onChange={(e) => handleInputChange("message", e.target.value)}
                    onBlur={() => handleBlur("message")}
                    placeholder="How can we help your startup journey?"
                    className={`w-full bg-transparent border-b pb-2 focus:outline-none transition-colors text-white resize-none ${touched.message && errors.message
                        ? "border-rose-500/80 focus:border-rose-400"
                        : "border-white/20 focus:border-white"
                      }`}
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-white text-black px-8 py-4 rounded-full uppercase text-sm font-bold tracking-wider hover:bg-neutral-200 transition-colors w-full mt-8 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span>Sending...</span>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <Send className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
