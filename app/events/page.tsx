'use client';

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Calendar, Clock, MapPin, CheckCircle2, Sparkles } from "lucide-react";
import { siteImages } from "@/config/siteImages";

interface EventData {
  id: number;
  title: string;
  status: string;
  date: string;
  time: string;
  venue: string;
  description: string;
  deadline: string; // ISO date string for countdown
  img: string;
}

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

function CountdownDisplay({ deadline }: { deadline: string }) {
  const { days, hours, minutes, seconds } = useCountdown(deadline);

  return (
    <div className="flex gap-2 justify-center">
      {[
        { value: days, label: "Days" },
        { value: hours, label: "Hrs" },
        { value: minutes, label: "Min" },
        { value: seconds, label: "Sec" },
      ].map((unit, i) => (
        <div key={i} className="flex flex-col items-center">
          <span className="countdown-digit text-lg font-display font-black text-white bg-white/10 rounded-lg px-2.5 py-1 min-w-[40px] text-center border border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.3)]">
            {String(unit.value).padStart(2, "0")}
          </span>
          <span className="text-[9px] uppercase tracking-widest text-neutral-400 mt-1">
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function EventsPage() {
  const [events, setEvents] = useState<EventData[]>(siteImages.events);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/events.json')
      .then((res) => res.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data)) {
          const mapped = json.data.map((e: any, idx: number) => ({
            id: e.id || idx + 1,
            title: e.title,
            status: e.status,
            date: new Date(e.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            time: e.time,
            venue: e.venue,
            description: e.description,
            deadline: e.registrationDeadline,
            img: e.bannerImage || '/images/events/startup-pitch.jpg',
          }));
          setEvents(mapped);
        }
      })
      .catch((err) => console.error('Failed to fetch events API', err))
      .finally(() => setIsLoading(false));
  }, []);

  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ name: "", email: "", studentId: "" });
  const [registeredEvents, setRegisteredEvents] = useState<Record<number | string, boolean>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleRegisterSubmit = async (e: React.FormEvent, eventId: number | string, eventTitle: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!formData.name || !formData.email || !formData.studentId) {
      alert("Please fill in all fields before completing registration.");
      return;
    }

    try {
      const res = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          studentId: formData.studentId,
          eventId: String(eventId),
          eventTitle,
        }),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        setRegisteredEvents((prev) => ({ ...prev, [eventId]: true }));
        setToastMessage(
          `Successfully registered for ${eventTitle}! Code: ${json.data.confirmationCode}`
        );
        setFormData({ name: "", email: "", studentId: "" });
        setTimeout(() => setToastMessage(null), 5000);
      } else {
        alert(json.error?.message || 'Registration failed.');
      }
    } catch (err) {
      alert('Network error submitting registration.');
    }
  };


  return (
    <div className="pt-32 pb-32 px-6 md:px-8 min-h-screen bg-black relative">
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

      <div className="max-w-7xl mx-auto">
        <div className="mb-16">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs uppercase tracking-[0.2em] text-neutral-400 font-mono block mb-2"
          >
            Participate & Conquer
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl sm:text-7xl md:text-8xl font-display font-bold uppercase tracking-tighter mb-4"
          >
            All Events
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-neutral-400 text-base sm:text-lg max-w-xl"
          >
            Register for flagship hackathons, bidding arenas, and workshops to ignite your
            entrepreneurial journey.
          </motion.p>
        </div>

        {/* Events List */}
        <div className="flex flex-col gap-10">
          {events.map((event) => {
            const isExpanded = expandedId === event.id;
            const isRegistered = registeredEvents[event.id];

            return (
              <motion.div
                key={event.id}
                layout
                transition={{ type: "spring", stiffness: 280, damping: 25 }}
                onClick={() => setExpandedId(isExpanded ? null : event.id)}
                className={`group relative w-full bg-gradient-to-br from-neutral-900/90 via-neutral-950 to-black border border-white/20 rounded-3xl overflow-hidden cursor-pointer flex flex-col ${
                  isExpanded
                    ? "md:flex-row-reverse md:min-h-[580px] border-white/40 shadow-[0_0_50px_rgba(255,255,255,0.15)]"
                    : "h-80 md:h-[420px] hover:border-white/40 hover:shadow-[0_0_40px_rgba(255,255,255,0.15)]"
                } shadow-[inset_0_1.5px_1.5px_rgba(255,255,255,0.35),0_15px_40px_rgba(0,0,0,0.6)] transition-all duration-500`}
              >
                {/* Image Section - Fills full card when collapsed, moves to RIGHT when expanded */}
                <motion.div
                  layout
                  className={`relative overflow-hidden ${
                    isExpanded
                      ? "w-full md:w-1/2 h-64 md:h-auto shrink-0"
                      : "absolute inset-0 w-full h-full"
                  }`}
                >
                  <img
                    src={event.img}
                    alt={event.title}
                    loading="lazy"
                    decoding="async"
                    className={`w-full h-full object-cover transition-all duration-700 ${
                      isExpanded
                        ? "scale-105"
                        : "grayscale group-hover:grayscale-0 group-hover:scale-105"
                    }`}
                  />
                  {/* Gradient overlays for contrast */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent pointer-events-none transition-opacity duration-500 ${
                      isExpanded ? "opacity-75" : "opacity-90"
                    }`}
                  />

                  {/* Status Badge */}
                  <div
                    className={`absolute top-6 left-6 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider rounded-full z-10 flex items-center gap-2 shadow-lg backdrop-blur-md ${
                      event.status === "Live"
                        ? "bg-white text-black shadow-emerald-500/20"
                        : "bg-white/90 text-black"
                    }`}
                  >
                    {event.status === "Live" && (
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                      </span>
                    )}
                    {event.status} Event
                  </div>

                  {/* Glass Corner Accent */}
                  <div className="absolute top-0 right-0 w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-white/20 to-transparent border-l border-b border-white/30 rounded-bl-2xl transition-all duration-500 ease-out flex items-center justify-center group-hover:w-16 group-hover:h-16 group-hover:from-white/35 group-hover:to-white/10 group-hover:border-white/50 z-10">
                    <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5 text-white/70 group-hover:text-white transition-transform group-hover:scale-110" />
                  </div>

                  {/* Event Title & Metadata overlay on image */}
                  <div className="absolute bottom-6 left-6 right-6 z-10">
                    <h3
                      className={`font-display font-bold text-white tracking-tight ${
                        isExpanded ? "text-2xl sm:text-3xl" : "text-3xl sm:text-4xl md:text-5xl"
                      }`}
                    >
                      {event.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 sm:gap-4 mt-3 text-xs sm:text-sm text-neutral-200">
                      <span className="flex items-center gap-1.5 bg-black/40 px-3 py-1 rounded-full border border-white/15 backdrop-blur-md">
                        <Calendar size={13} className="text-white/80" /> {event.date}
                      </span>
                      <span className="flex items-center gap-1.5 bg-black/40 px-3 py-1 rounded-full border border-white/15 backdrop-blur-md">
                        <Clock size={13} className="text-white/80" /> {event.time}
                      </span>
                      <span className="flex items-center gap-1.5 bg-black/40 px-3 py-1 rounded-full border border-white/15 backdrop-blur-md">
                        <MapPin size={13} className="text-white/80" /> {event.venue}
                      </span>
                    </div>

                    {!isExpanded && (
                      <div className="mt-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white bg-white/15 border border-white/25 px-4 py-2 rounded-full backdrop-blur-md group-hover:bg-white group-hover:text-black transition-all duration-300">
                        <span>Click to Open Registration Form</span>
                        <ArrowUpRight size={14} />
                      </div>
                    )}
                  </div>
                </motion.div>

                {/* Expanded: Details + Registration Form on the LEFT side */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, x: -40 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -40 }}
                      transition={{ duration: 0.4, delay: 0.1 }}
                      onClick={(e) => e.stopPropagation()}
                      className="w-full md:w-1/2 p-6 sm:p-8 md:p-10 bg-neutral-950/95 backdrop-blur-2xl flex flex-col justify-between overflow-y-auto z-20 border-b md:border-b-0 md:border-r border-white/10"
                    >
                      <div>
                        <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                          <div className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-white/80" />
                            <h3 className="text-xl font-display font-bold text-white uppercase tracking-wider">
                              Event Registration
                            </h3>
                          </div>
                          <button
                            onClick={() => setExpandedId(null)}
                            className="text-xs uppercase tracking-wider text-neutral-400 hover:text-white px-3 py-1 rounded-full border border-white/15 hover:border-white transition-colors"
                          >
                            Close ✕
                          </button>
                        </div>

                        <div className="space-y-4 mb-6">
                          <p className="text-neutral-300 text-sm leading-relaxed">
                            {event.description}
                          </p>

                          {/* Countdown */}
                          <div className="pt-4 border-t border-white/10">
                            <p className="text-[10px] uppercase tracking-widest text-neutral-400 mb-2 text-center font-mono">
                              Registration Deadline Countdown
                            </p>
                            <CountdownDisplay deadline={event.deadline} />
                          </div>
                        </div>
                      </div>

                      {/* Registration Form / Status */}
                      {isRegistered ? (
                        <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-2xl p-6 text-center space-y-2">
                          <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                          <h4 className="text-lg font-display font-bold text-white">
                            Registration Confirmed!
                          </h4>
                          <p className="text-xs text-emerald-200/80">
                            You are successfully registered for {event.title}. Check your inbox for your digital pass.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <h4 className="text-xs uppercase tracking-widest font-bold text-neutral-400 font-mono">
                            Fill Details to Register
                          </h4>
                          <form
                            onSubmit={(e) => handleRegisterSubmit(e, event.id, event.title)}
                            className="space-y-3"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div>
                              <input
                                type="text"
                                placeholder="Full Name *"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-white text-xs placeholder:text-neutral-500 focus:outline-none focus:border-white focus:bg-white/10 transition-all"
                              />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <input
                                type="email"
                                placeholder="Email Address *"
                                required
                                value={formData.email}
                                onChange={(e) =>
                                  setFormData({ ...formData, email: e.target.value })
                                }
                                className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-white text-xs placeholder:text-neutral-500 focus:outline-none focus:border-white focus:bg-white/10 transition-all"
                              />
                              <input
                                type="text"
                                placeholder="Student Roll No. *"
                                required
                                value={formData.studentId}
                                onChange={(e) =>
                                  setFormData({ ...formData, studentId: e.target.value })
                                }
                                className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-white text-xs placeholder:text-neutral-500 focus:outline-none focus:border-white focus:bg-white/10 transition-all"
                              />
                            </div>
                            <button
                              type="submit"
                              className="w-full bg-white text-black py-3.5 rounded-xl uppercase text-xs font-bold tracking-wider hover:bg-neutral-200 transition-all duration-300 shadow-[0_0_20px_rgba(255,255,255,0.2)] active:scale-[0.98] mt-2 cursor-pointer"
                            >
                              Complete Registration
                            </button>
                          </form>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {/* Event Highlights Gallery */}
        <div className="mt-32">
          <h2 className="text-3xl md:text-5xl font-display font-bold mb-12 uppercase tracking-wider">
            Event Highlights
          </h2>
          <div className="masonry-grid">
            {siteImages.gallery.map((src, i) => (
              <div
                key={i}
                className="masonry-item rounded-2xl overflow-hidden group cursor-pointer border border-white/15 glass-card"
              >
                <img
                  src={src}
                  alt={`Event highlight ${i + 1}`}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
