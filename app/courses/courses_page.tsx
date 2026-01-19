'use client';

import React, { useRef, useState, useMemo, useEffect } from 'react';
import { motion, useInView, AnimatePresence, Variants } from 'framer-motion';
import Link from 'next/link';
import Footer from '@/components/layout/Footer';
import { Calendar, Clock, Zap, BookOpen, Search, Image as ImageIcon } from 'lucide-react';
import { getAllCourses } from '@/services/admin.service';

// --- Animation Variants ---
const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.3 } },
};

const stagger: Variants = {
  visible: { transition: { staggerChildren: 0.1 } },
};

// --- Mock Data ---
const MOCK_COURSES = [
  {
    id: '1',
    title: 'Full Stack Web Development Bootcamp',
    description: 'Learn modern web development with React, Node, and Next.js',
    category: 'Full Stack',
    difficulty: 'Intermediate',
    status: 'Enrolling Now',
    startDate: 'Jan 15, 2024',
    duration: '12 weeks',
    thumbnailUrl: '/thumbnail/0.jpeg',
  },
  {
    id: '2',
    title: 'Data Structures and Algorithms',
    description: 'Master DSA patterns for top-tier technical interviews',
    category: 'DSA',
    difficulty: 'Advanced',
    status: 'Filling Fast',
    startDate: 'Feb 1, 2024',
    duration: '8 weeks',
    thumbnailUrl: '/thumbnail/1.jpg',
  },
];

export default function CohortPageUI({ courses }: { courses?: any[] }) {
  const [dbCourses, setDbCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const data = await getAllCourses();
        if (data && data.length > 0) {
          setDbCourses(data);
        }
      } catch (error) {
        console.error('Failed to fetch courses:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const coursesArray = useMemo(() => {
    if (dbCourses.length > 0) return dbCourses;
    return courses && courses.length > 0 ? courses : MOCK_COURSES;
  }, [courses, dbCourses]);

  const headerRef = useRef(null);
  const isHeaderInView = useInView(headerRef, { once: true, amount: 0.3 });

  const [selectedCategory, setSelectedCategory] = useState('All');
  const categories = ['All', 'Full Stack', 'DSA', 'System Design'];

  const filteredCourses = useMemo(() => {
    if (selectedCategory === 'All') return coursesArray;

    return coursesArray.filter(course => {
      if (course.category && course.category === selectedCategory) return true;

      const title = (course.title || '').toLowerCase();
      const desc = (course.description || '').toLowerCase();
      const text = `${title} ${desc}`;

      if (selectedCategory === 'Full Stack')
        return (
          text.includes('full stack') ||
          text.includes('mern') ||
          text.includes('react') ||
          text.includes('web')
        );
      if (selectedCategory === 'DSA')
        return (
          text.includes('dsa') || text.includes('algorithm') || text.includes('data structure')
        );
      if (selectedCategory === 'System Design')
        return text.includes('system') || text.includes('design') || text.includes('architecture');

      return false;
    });
  }, [coursesArray, selectedCategory]);

  return (
    <div
      className="min-h-screen bg-black text-white selection:bg-red-500/30 flex flex-col relative overflow-x-hidden"
      style={{ fontFamily: 'Space Grotesk, sans-serif' }}
    >
      <div className="fixed inset-0 pointer-events-none z-0 bg-black" />

      <main className="relative z-10 flex-grow pt-28 pb-12">
        {/* --- HERO SECTION --- */}
        <section ref={headerRef} className="px-6 mb-10 text-center">
          <motion.div
            initial="hidden"
            animate={isHeaderInView ? 'visible' : 'hidden'}
            variants={stagger}
            className="max-w-4xl mx-auto flex flex-col items-center"
          >
            <motion.div variants={fadeInUp} className="mb-4">
              <div className="inline-flex items-center gap-3 px-3 py-1.5 rounded-full border border-zinc-800 bg-zinc-900/50 backdrop-blur-md">
                <div className="flex relative w-1.5 h-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-500"></span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-300">
                  Live Cohorts
                </span>
              </div>
            </motion.div>

            <motion.h1
              variants={fadeInUp}
              className="text-4xl md:text-6xl lg:text-7xl font-black italic tracking-tighter uppercase leading-none mb-4"
            >
              Babua <span className="text-red-600">Cohorts</span>
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              className="text-sm md:text-base text-zinc-500 max-w-xl leading-relaxed font-medium"
            >
              Join a structured, live-learning environment designed for depth. Build discipline,
              code with peers, and receive real-world guidance.
            </motion.p>
          </motion.div>
        </section>

        {/* --- FILTERS --- */}
        <section className="sticky top-20 z-40 mb-10 px-4">
          <div className="flex justify-center">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-black/90 backdrop-blur-xl border border-zinc-800 p-1 rounded-full shadow-2xl flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full"
            >
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all duration-300 whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-white text-black shadow-lg scale-105'
                      : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </motion.div>
          </div>
        </section>

        {/* --- GRID SECTION --- */}
        <section className="px-6 md:px-8 lg:px-12">
          <div className="max-w-7xl mx-auto min-h-[40vh]">
            {loading && dbCourses.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <div className="w-5 h-5 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-zinc-500 text-[10px] font-mono uppercase">Loading Data...</p>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                {filteredCourses.length > 0 ? (
                  <motion.div
                    key={selectedCategory}
                    layout
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    variants={stagger}
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                  >
                    {filteredCourses.map(cohort => (
                      <motion.div
                        layout
                        key={cohort.id}
                        variants={fadeInUp}
                        className="group relative flex flex-col h-[400px] bg-[#09090b] border border-zinc-800 hover:border-zinc-600 rounded-xl overflow-hidden transition-all duration-500 hover:shadow-2xl hover:-translate-y-1"
                      >
                        {/* THUMBNAIL - INCREASED HEIGHT (h-64) */}
                        <div className="relative w-full h-64 bg-zinc-900 overflow-hidden">
                          {cohort.thumbnailUrl ? (
                            <img
                              src={cohort.thumbnailUrl}
                              alt={cohort.title}
                              className="w-full h-full object-top object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-zinc-900 group-hover:bg-zinc-800 transition-colors">
                              <ImageIcon className="w-8 h-8 text-zinc-700" />
                            </div>
                          )}
                        </div>

                        {/* Card Content */}
                        <div className="px-4 pt-1 pb-3 flex flex-col flex-grow relative z-10 -mt-2">
                          {/* Floating Icon */}
                          <div className="w-8 h-8 -mt-5 mb-1 rounded-lg bg-black border border-zinc-800 flex items-center justify-center relative z-20 shadow-xl group-hover:border-red-500/40 transition-colors duration-500">
                            <Zap className="w-3.5 h-3.5 text-zinc-400 group-hover:text-red-500 transition-colors" />
                          </div>

                          {/* Title */}
                          <h3 className="text-lg font-bold mb-2 text-white group-hover:text-red-500 transition-colors duration-300 leading-tight">
                            {cohort.title}
                          </h3>

                          {/* Description */}
                          <p className="text-sm text-zinc-400 line-clamp-2 mb-4 leading-relaxed">
                            {cohort.description}
                          </p>

                          {/* Metadata */}
                          <div className="mt-auto pt-2 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-300 font-medium">
                            <div className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                              <span>{cohort.startDate || '2025-11-07'}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-zinc-500" />
                              <span>{cohort.duration || '30+ HRS'}</span>
                            </div>
                          </div>

                          <Link
                            href={`/courses/${cohort.id}`}
                            className="mt-3 w-full flex items-center justify-center gap-2 bg-zinc-900 hover:bg-white text-zinc-400 hover:text-black border border-zinc-800 hover:border-transparent font-semibold uppercase tracking-wide text-sm py-2.5 rounded-lg transition-all duration-300"
                          >
                            <span className="relative z-10 flex items-center gap-2">
                              View Details <BookOpen className="w-3.5 h-3.5" />
                            </span>
                          </Link>
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>
                ) : (
                  <motion.div
                    key="no-results"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex flex-col items-center justify-center py-20 px-4 text-center rounded-3xl"
                  >
                    <div className="w-12 h-12 bg-zinc-900/50 rounded-full flex items-center justify-center mb-4 border border-zinc-800">
                      <Search className="w-5 h-5 text-zinc-700" />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2">No cohorts found</h3>
                    <p className="text-zinc-500 text-xs mb-6 max-w-xs mx-auto leading-relaxed">
                      No cohorts match{' '}
                      <span className="text-red-500 font-bold">"{selectedCategory}"</span>.
                    </p>
                    <button
                      onClick={() => setSelectedCategory('All')}
                      className="text-[10px] font-bold bg-white text-black hover:bg-zinc-200 px-5 py-2.5 rounded-full uppercase tracking-widest transition-all"
                    >
                      Clear Filters
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>
        </section>
      </main>

      <div className="relative z-50 border-t border-zinc-900 bg-black">
        <Footer />
      </div>
    </div>
  );
}
