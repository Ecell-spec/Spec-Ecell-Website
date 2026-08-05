'use client';

import { useState, useEffect } from "react";
import { blogService } from "@/services";

import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Calendar, User, Clock, Bookmark } from "lucide-react";
import { siteImages } from "@/config/siteImages";

export interface BlogPost {
  id: number;
  title: string;
  category: string;
  date: string;
  readTime: string;
  author: string;
  excerpt: string;
  content: string[];
  img: string;
}

export default function BlogPage() {

  const [expandedId, setExpandedId] = useState<number | string | null>(null);
  const [blogPosts, setBlogPosts] = useState<any[]>(siteImages.blogs);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    blogService.getAllBlogs({ limit: 100 })
      .then((res) => {
        if (res && Array.isArray(res.items)) {
          const mapped = res.items.map((b: any, idx: number) => ({
            id: b.id || idx + 1,
            title: b.title,
            category: b.category || 'Insights',
            date: new Date(b.publishedAt || b.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            readTime: b.readTime || '5 min read',
            author: b.authorName,
            excerpt: b.excerpt,
            content: [b.content],
            img: b.coverImage || '/images/gallery/gallery-1.jpg',
          }));
          setBlogPosts(mapped);
        }
      })
      .catch((err) => console.error('Failed to fetch blogs', err))
      .finally(() => setIsLoading(false));
  }, []);


  return (
    <div className="pt-32 pb-32 px-6 md:px-8 min-h-screen bg-black relative">
      <div className="max-w-7xl mx-auto">
        <div className="mb-16">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs uppercase tracking-[0.2em] text-neutral-400 font-mono block mb-2"
          >
            Knowledge & Insights
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl sm:text-7xl md:text-8xl font-display font-bold uppercase tracking-tighter mb-4"
          >
            Latest Insights
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-neutral-400 text-base sm:text-lg max-w-xl"
          >
            Articles, event recaps, and entrepreneurial guides curated by SPEC E-CELL.
          </motion.p>
        </div>

        {/* Blog Cards List */}
        <div className="flex flex-col gap-8">
          {blogPosts.map((post) => {
            const isExpanded = expandedId === post.id;
            return (
              <motion.div
                key={post.id}
                layout
                transition={{ type: "spring", stiffness: 280, damping: 25 }}
                onClick={() => setExpandedId(isExpanded ? null : post.id)}
                className={`group relative w-full bg-gradient-to-br from-neutral-900/90 via-neutral-950 to-black rounded-3xl overflow-hidden cursor-pointer flex flex-col md:flex-row border border-white/20 shadow-[inset_0_1.5px_1.5px_rgba(255,255,255,0.35),0_15px_40px_rgba(0,0,0,0.6)] hover:border-white/40 hover:shadow-[0_0_30px_rgba(255,255,255,0.12)] transition-all duration-500 ${
                  isExpanded ? "md:min-h-[550px]" : "h-64 md:h-72"
                }`}
              >
                {/* Image Section */}
                <motion.div
                  layout
                  className={`relative shrink-0 overflow-hidden ${
                    isExpanded ? "w-full md:w-1/2 h-56 md:h-auto" : "w-full md:w-2/5 h-full"
                  }`}
                >
                  <img
                    src={post.img}
                    alt={post.title}
                    loading="lazy"
                    decoding="async"
                    className={`w-full h-full object-cover transition-all duration-700 ${
                      isExpanded
                        ? "scale-105"
                        : "grayscale group-hover:grayscale-0 group-hover:scale-105"
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80 pointer-events-none" />

                  {/* Category Badge */}
                  <div className="absolute top-4 left-4 px-3.5 py-1 bg-white text-black text-xs font-bold uppercase tracking-wider rounded-full z-10 shadow-lg">
                    {post.category}
                  </div>

                  {/* Glass Corner Accent */}
                  <div className="absolute top-0 right-0 w-9 h-9 bg-gradient-to-br from-white/20 to-transparent border-l border-b border-white/30 rounded-bl-2xl transition-all duration-500 ease-out flex items-center justify-center group-hover:w-14 group-hover:h-14 group-hover:from-white/35 group-hover:to-white/10 group-hover:border-white/50 z-10">
                    <ArrowUpRight className="w-4 h-4 text-white/70 group-hover:text-white transition-transform group-hover:scale-110" />
                  </div>

                  {/* Overlay Title for Collapsed State */}
                  <div className="absolute bottom-4 left-4 right-4 z-10">
                    <h3 className="text-xl md:text-2xl font-display font-bold text-white leading-tight tracking-tight">
                      {post.title}
                    </h3>
                    {!isExpanded && (
                      <div className="flex items-center gap-4 mt-2 text-xs text-neutral-300">
                        <span className="flex items-center gap-1.5">
                          <Calendar size={13} className="text-white/70" /> {post.date}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock size={13} className="text-white/70" /> {post.readTime}
                        </span>
                      </div>
                    )}
                  </div>
                </motion.div>

                {/* Expanded Article View */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, x: 40 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 40 }}
                      transition={{ duration: 0.4, delay: 0.1 }}
                      onClick={(e) => e.stopPropagation()}
                      className="w-full md:w-1/2 p-6 md:p-10 bg-neutral-950/95 backdrop-blur-2xl flex flex-col justify-between overflow-y-auto"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-4 text-xs text-neutral-400 mb-4 pb-4 border-b border-white/10">
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="flex items-center gap-1.5">
                              <Calendar size={13} className="text-white/70" /> {post.date}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <User size={13} className="text-white/70" /> {post.author}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Clock size={13} className="text-white/70" /> {post.readTime}
                            </span>
                          </div>
                          <button
                            onClick={() => setExpandedId(null)}
                            className="text-white hover:underline uppercase tracking-wider text-xs font-semibold shrink-0"
                          >
                            Close ✕
                          </button>
                        </div>

                        <h2 className="text-2xl md:text-3xl font-display font-bold text-white mb-4 leading-snug tracking-tight">
                          {post.title}
                        </h2>

                        <div className="space-y-4 text-neutral-300 text-sm leading-relaxed border-t border-white/10 pt-6 mt-6">
                        {post.content.map((paragraph: any, index: number) => (
                          <p key={index}>{paragraph}</p>
                        ))}
                      </div>

                      </div>

                      <div className="pt-4 border-t border-white/10 flex justify-between items-center text-xs text-neutral-400">
                        <span className="flex items-center gap-1.5 uppercase tracking-widest text-[10px] text-white/80 font-mono">
                          <Bookmark size={12} /> {post.category}
                        </span>
                        <button
                          onClick={() => setExpandedId(null)}
                          className="text-white hover:underline uppercase tracking-wider text-xs font-semibold"
                        >
                          Close Article ↑
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
