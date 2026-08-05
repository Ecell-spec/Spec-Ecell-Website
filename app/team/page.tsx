'use client';

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { siteImages } from "@/config/siteImages";
import { teamService } from "@/services";


interface TeamMember {
  name: string;
  img: string;
}

// Grid layout for right-side member images based on count
function MemberGrid({ members }: { members: TeamMember[] }) {
  const count = members.length;

  if (count === 1) {
    return (
      <motion.img
        key={members[0].img}
        src={members[0].img}
        alt={members[0].name}
        initial={{ opacity: 0, scale: 1.1 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 w-full h-full object-cover grayscale"
      />
    );
  }

  if (count === 2) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
        className="absolute inset-0 grid grid-cols-2 gap-1"
      >
        {members.map((m, i) => (
          <img
            key={i}
            src={m.img}
            alt={m.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover grayscale"
          />
        ))}
      </motion.div>
    );
  }

  if (count === 3) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
        className="absolute inset-0 grid grid-cols-2 grid-rows-2 gap-1"
      >
        <img
          src={members[0].img}
          alt={members[0].name}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover grayscale col-span-2 row-span-1"
        />
        <img
          src={members[1].img}
          alt={members[1].name}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover grayscale"
        />
        <img
          src={members[2].img}
          alt={members[2].name}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover grayscale"
        />
      </motion.div>
    );
  }

  // count === 4
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="absolute inset-0 grid grid-cols-2 grid-rows-2 gap-1"
    >
      {members.map((m, i) => (
        <img
          key={i}
          src={m.img}
          alt={m.name}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover grayscale"
        />
      ))}
    </motion.div>
  );
}

export default function TeamPage() {


  const [hoveredIndex, setHoveredIndex] = useState(0);
  const [teamData, setTeamData] = useState<any[]>(siteImages.teamDepartments);

  useEffect(() => {
    teamService.getAllMembers({ limit: 100 })
      .then((res) => {
        if (res && Array.isArray(res.items)) {
          const activeMembers = res.items.filter((m: any) => m.active);
          const deptMap: Record<string, any[]> = {};
          
          activeMembers.forEach((m: any) => {
            const dept = m.department || 'Core';
            if (!deptMap[dept]) deptMap[dept] = [];
            deptMap[dept].push({ name: m.name, role: m.position, img: m.photoUrl });
          });

          const formatted = Object.keys(deptMap).map((dept) => ({
            name: dept,
            role: dept,
            count: deptMap[dept].length,
            members: deptMap[dept],
          }));

          if (formatted.length > 0) {
            setTeamData(formatted);
          }
        }
      })
      .catch((err) => console.error('Failed to fetch team members', err));
  }, []);


  return (
    <div className="pt-32 pb-32 px-8 min-h-screen bg-black">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-16">
        {/* Left Side: Names */}
        <div className="lg:w-1/2 flex flex-col justify-center">
          <h1 className="text-5xl md:text-7xl font-display font-bold uppercase tracking-tighter mb-12">
            Our Team
          </h1>

          <div className="flex flex-col gap-4">
            {teamData.map((team: any, i: number) => (
              <motion.div
                key={team.name}
                onMouseEnter={() => setHoveredIndex(i)}
                className={`group flex items-center gap-4 cursor-pointer pb-4 border-b border-white/10 transition-opacity duration-300 ${hoveredIndex === i ? "opacity-100" : "opacity-40"}`}
              >
                <span className="text-sm font-mono text-neutral-500 w-8">
                  {(i + 1).toString().padStart(2, "0")}
                </span>
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h2 className="text-xl md:text-2xl font-display font-bold text-white lg:group-hover:translate-x-4 transition-transform duration-500">
                      {team.name}
                    </h2>
                    {/* Member count badge */}
                    <span className="text-xs font-mono text-neutral-500 bg-white/5 border border-white/10 rounded-full px-2.5 py-0.5 lg:group-hover:translate-x-4 transition-transform duration-500">
                      ×{team.count}
                    </span>
                  </div>
                  <span className="text-xs uppercase tracking-widest text-neutral-400 mt-2 block lg:group-hover:translate-x-4 transition-transform duration-500 delay-75">
                    {team.role}
                  </span>

                  {/* Mobile Inline Image(s) */}
                  <div
                    className={`mt-6 rounded-xl overflow-hidden transition-all duration-500 lg:hidden ${hoveredIndex === i ? "h-64 opacity-100" : "h-0 opacity-0"}`}
                  >
                    {team.count === 1 ? (
                      <img
                        src={team.members[0].img}
                        alt={team.name}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover grayscale"
                      />
                    ) : (
                      <div
                        className={`grid h-full gap-1 ${team.count === 2 ? "grid-cols-2" : team.count === 3 ? "grid-cols-3" : "grid-cols-2 grid-rows-2"}`}
                      >
                        {team.members.map((m: any, mi: number) => (
                          <img
                            key={mi}
                            src={m.img}
                            alt={m.name}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover grayscale"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

        </div>

        {/* Right Side: Images — shows grid of members for multi-person departments */}
        <div className="lg:w-1/2 relative h-[80vh] sticky top-32 rounded-2xl overflow-hidden border border-white/10 hidden lg:block">
          <AnimatePresence mode="popLayout">
            <MemberGrid key={hoveredIndex} members={teamData[hoveredIndex]?.members || []} />
          </AnimatePresence>
          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent pointer-events-none" />
          {/* Department label overlay */}
          <div className="absolute bottom-6 left-6 z-10">
            <h3 className="text-2xl font-display font-bold text-white">
              {teamData[hoveredIndex]?.name || ''}
            </h3>
            <p className="text-xs uppercase tracking-widest text-neutral-300 mt-1">
              {teamData[hoveredIndex]?.count || 0}{" "}
              {(teamData[hoveredIndex]?.count || 0) === 1 ? "Member" : "Members"}
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
