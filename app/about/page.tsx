'use client';

import { motion } from "framer-motion";
import { ArrowUpRight, Target, Compass, Zap } from "lucide-react";
import Link from "next/link";

import { useState, useEffect } from "react";

export default function AboutPage() {
  const [aboutData, setAboutData] = useState<any>(null);

  useEffect(() => {
    fetch('/api/about.json')
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.data) {
          setAboutData(json.data);
        }
      })
      .catch((err) => console.error('Failed to fetch About page API', err));
  }, []);

  const defaultPillars = [
    {
      icon: <Target className="w-6 h-6 text-white" />,
      title: "Vision & Mission",
      desc: aboutData?.vision || "To establish a self-sustaining ecosystem that transforms students into job creators, fostering leadership and commercializing ideas.",
    },
    {
      icon: <Compass className="w-6 h-6 text-white" />,
      title: "Mentorship & Guidance",
      desc: "Connecting aspiring student founders with seasoned entrepreneurs, legal consultants, and VC partners for real-world insights.",
    },
    {
      icon: <Zap className="w-6 h-6 text-white" />,
      title: "Incubation Support",
      desc: "Providing infrastructure, resources, legal incorporation aid, and prototype development grants to promising college ventures.",
    },
  ];

  const pillars = aboutData?.corePillars
    ? aboutData.corePillars.map((p: any, idx: number) => ({
        icon: idx % 3 === 0 ? <Target className="w-6 h-6 text-white" /> : idx % 3 === 1 ? <Compass className="w-6 h-6 text-white" /> : <Zap className="w-6 h-6 text-white" />,
        title: p.title,
        desc: p.description,
      }))
    : defaultPillars;

  const stats = aboutData?.statistics
    ? aboutData.statistics.map((s: any) => ({ value: s.value, label: s.label }))
    : [
        { value: "15+", label: "Incubated Startups" },
        { value: "50+", label: "Investors & Mentors" },
        { value: "₹50L+", label: "Funding Disbursed" },
        { value: "5,000+", label: "Students Reached" },
      ];

  const milestones = aboutData?.milestones
    ? aboutData.milestones.map((m: any) => ({ year: m.year, title: m.title, desc: m.description }))
    : [
        {
          year: "2022",
          title: "The Genesis",
          desc: "SPEC E-Cell was established with the goal of nurturing raw business concepts and fostering entrepreneurship on campus.",
        },
        {
          year: "2023",
          title: "Cohort 1.0 & Seed Fund",
          desc: "Launched our first startup cohort and distributed initial prototype grants. Two student ventures achieved commercial sales.",
        },
        {
          year: "2024",
          title: "National Recognition",
          desc: "Recognized as one of the fastest-growing college entrepreneurship cells, partnering with top angel network syndicates.",
        },
        {
          year: "2025",
          title: "Accelerator Partnerships",
          desc: "Created partnerships with global incubators and expanded physical co-working hubs for student teams.",
        },
      ];


  return (
    <div className="bg-black text-white min-h-screen pt-36 pb-24 px-6 md:px-8 relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-white/5 rounded-full blur-[140px] pointer-events-none z-0" />

      {/* Main Container */}
      <div className="max-w-6xl mx-auto relative z-10">
        {/* Hero Section */}
        <section className="text-center mb-24">
          <motion.span
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-xs uppercase tracking-[0.2em] text-neutral-400 font-mono"
          >
            Behind the Vision
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-4xl sm:text-6xl md:text-7xl font-display font-bold uppercase tracking-tight leading-none mt-4 mb-8"
          >
            Empowering the <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-neutral-100 via-neutral-300 to-neutral-500">
              Makers of Tomorrow
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-neutral-400 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed"
          >
            SPEC E-Cell is a high-octane startup incubator and entrepreneurial catalyst run by
            students, for students. We provide the mentorship, funding pathways, and ecosystem
            needed to build real-world enterprises from scratch.
          </motion.p>
        </section>

        {/* Pillars / Features Grid with Glass Corner Hover Effects */}
        <section className="mb-32">
          <h2 className="text-2xl font-display font-bold uppercase tracking-wider text-center mb-12">
            Our Core Pillars
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {pillars.map((pillar: any, idx: number) => (
              <motion.div

                key={idx}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -6, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="group relative bg-gradient-to-br from-white/[0.09] via-white/[0.02] to-transparent backdrop-blur-2xl border border-white/20 rounded-3xl p-8 h-80 flex flex-col justify-between overflow-hidden cursor-pointer shadow-[inset_0_1.5px_1.5px_rgba(255,255,255,0.4),0_15px_35px_rgba(0,0,0,0.6)] hover:border-white/40 hover:shadow-[0_0_30px_rgba(255,255,255,0.15)]"
              >
                {/* Specular Glow Background Overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/[0.1] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

                {/* Glass Corner Accent on Hover */}
                <div className="absolute top-0 right-0 w-8 h-8 bg-gradient-to-br from-white/[0.15] to-transparent border-l border-b border-white/25 rounded-bl-xl transition-all duration-500 ease-out flex items-center justify-center group-hover:w-14 group-hover:h-14 group-hover:from-white/30 group-hover:to-white/10 group-hover:border-white/40 group-hover:rounded-bl-2xl group-hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_0_20px_rgba(255,255,255,0.2)]">
                  <ArrowUpRight className="w-3.5 h-3.5 text-white/50 group-hover:text-white transition-all duration-500 transform group-hover:scale-110" />
                </div>

                <div className="relative z-10">
                  <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center mb-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.3)]">
                    {pillar.icon}
                  </div>
                  <h3 className="text-2xl font-display font-bold mb-3 text-white">
                    {pillar.title}
                  </h3>
                  <p className="text-neutral-400 text-sm leading-relaxed">{pillar.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Stats Section with Glass Corner Hover Effects */}
        <section className="mb-32">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat: any, idx: number) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.05, y: -4 }}
                transition={{ type: "spring", stiffness: 350, damping: 22 }}
                className="group relative bg-gradient-to-br from-white/[0.09] via-white/[0.02] to-transparent backdrop-blur-2xl border border-white/20 rounded-2xl p-6 text-center overflow-hidden cursor-pointer shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_8px_24px_rgba(0,0,0,0.4)] hover:border-white/40 hover:shadow-[0_0_25px_rgba(255,255,255,0.12)]"
              >
                {/* Subtle Hover Glow */}
                <div className="absolute inset-0 bg-gradient-to-t from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                {/* Glass Corner Accent */}
                <div className="absolute top-0 right-0 w-7 h-7 bg-gradient-to-br from-white/[0.12] to-transparent border-l border-b border-white/20 rounded-bl-lg transition-all duration-500 ease-out flex items-center justify-center group-hover:w-11 group-hover:h-11 group-hover:from-white/25 group-hover:to-white/5 group-hover:border-white/35 group-hover:rounded-bl-xl group-hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.4)]">
                  <ArrowUpRight className="w-3 h-3 text-white/40 group-hover:text-white transition-colors" />
                </div>

                <div className="relative z-10 py-4">
                  <span className="block text-4xl sm:text-5xl font-display font-black tracking-tight mb-2 text-transparent bg-clip-text bg-gradient-to-b from-white to-neutral-300">
                    {stat.value}
                  </span>
                  <span className="text-xs uppercase tracking-widest text-neutral-400 group-hover:text-neutral-200 transition-colors">
                    {stat.label}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Milestone Timeline */}
        <section className="mb-24">
          <h2 className="text-2xl font-display font-bold uppercase tracking-wider text-center mb-16">
            The Timeline
          </h2>
          <div className="relative border-l border-white/15 pl-6 md:pl-10 space-y-12 max-w-3xl mx-auto">
            {milestones.map((milestone: any, idx: number) => (

              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: idx * 0.15 }}
                className="relative group cursor-pointer"
              >
                {/* Timeline Dot */}
                <div className="absolute -left-[31px] md:-left-[47px] top-1.5 w-4 h-4 rounded-full bg-black border-2 border-white/40 group-hover:border-white group-hover:bg-white group-hover:scale-125 transition-all duration-300 shadow-[0_0_15px_rgba(255,255,255,0.4)]" />

                <span className="inline-block text-sm font-mono text-neutral-400 mb-1 group-hover:text-white transition-colors">
                  {milestone.year}
                </span>
                <h3 className="text-xl font-display font-bold mb-2 group-hover:translate-x-1 transition-transform duration-300 text-white">
                  {milestone.title}
                </h3>
                <p className="text-neutral-400 text-sm leading-relaxed max-w-2xl">
                  {milestone.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Visual Call To Action */}
        <section className="mt-20">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.015 }}
            transition={{ type: "spring", stiffness: 300, damping: 22 }}
            className="group relative rounded-3xl overflow-hidden p-12 text-center bg-gradient-to-br from-white/[0.09] via-white/[0.02] to-transparent backdrop-blur-2xl border border-white/20 shadow-[inset_0_1.5px_1.5px_rgba(255,255,255,0.4),0_15px_40px_rgba(0,0,0,0.6)] hover:border-white/40 transition-all duration-500 cursor-pointer"
          >
            {/* Specular Glow Background Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.08] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

            {/* Glass Corner Accent on Hover */}
            <div className="absolute top-0 right-0 w-8 h-8 bg-gradient-to-br from-white/[0.12] to-transparent border-l border-b border-white/20 rounded-bl-xl transition-all duration-500 ease-out flex items-center justify-center group-hover:w-14 group-hover:h-14 group-hover:from-white/25 group-hover:to-white/5 group-hover:border-white/30 group-hover:rounded-bl-2xl group-hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_0_20px_rgba(255,255,255,0.2)]">
              <ArrowUpRight className="w-3.5 h-3.5 text-white/50 group-hover:text-white transition-all duration-500 transform group-hover:scale-110" />
            </div>

            <h3 className="text-3xl sm:text-4xl font-display font-bold uppercase tracking-tight text-white mb-4">
              Ready to Turn Your Idea Into Reality?
            </h3>
            <p className="text-neutral-400 text-sm sm:text-base max-w-xl mx-auto mb-8">
              Join SPEC E-Cell today and gain access to incubation support, funding channels, and
              direct founder mentorship.
            </p>
            <Link
              href="/events"
              className="inline-flex items-center gap-2 bg-white text-black px-8 py-3.5 rounded-full uppercase text-xs font-bold tracking-wider hover:bg-neutral-200 transition-all duration-300 shadow-[0_0_20px_rgba(255,255,255,0.25)]"
            >
              Explore Events & Programs <ArrowUpRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </section>
      </div>
    </div>
  );
}
