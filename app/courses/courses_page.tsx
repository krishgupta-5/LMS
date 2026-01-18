"use client";

import React, { useRef, useState, useMemo, useEffect } from "react";
import { motion, useInView, AnimatePresence, Variants } from "framer-motion";
import Link from "next/link";
import Footer from "@/components/layout/Footer";
import { Calendar, Clock, Zap, BookOpen, Filter } from "lucide-react";
import { getAllCourses } from "@/services/admin.service"; // ✅ IMPORTED SERVICE

// --- Animation Variants ---
const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeInOut" },
  },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } },
};

const stagger: Variants = {
  visible: { transition: { staggerChildren: 0.05 } },
};

// --- Mock Data (Kept as fallback) ---
const MOCK_COURSES = [
  {
    id: "1",
    title: "Full Stack Web Development Bootcamp",
    description: "Learn modern web development with React, Node, and Next.js",
    category: "Full Stack",
    difficulty: "Intermediate",
    status: "Enrolling Now",
    startDate: "Jan 15, 2024",
    duration: "12 weeks",
  },
  {
    id: "2",
    title: "Data Structures and Algorithms",
    description: "Master DSA patterns for top-tier technical interviews",
    category: "DSA",
    difficulty: "Advanced",
    status: "Filling Fast",
    startDate: "Feb 1, 2024",
    duration: "8 weeks",
  },
  {
    id: "3",
    title: "System Design Fundamentals",
    description: "Learn scalable system architecture and distributed systems",
    category: "System Design",
    difficulty: "Advanced",
    status: "Active",
    startDate: "Feb 15, 2024",
    duration: "6 weeks",
  },
  {
    id: "4",
    title: "Full Stack MERN Mastery",
    description: "Complete MERN stack course from zero to hero",
    category: "Full Stack",
    difficulty: "Beginner",
    status: "Enrolling Now",
    startDate: "Mar 1, 2024",
    duration: "16 weeks",
  },
];

export default function CohortPageUI({ courses }: { courses?: any[] }) {
  // ✅ ADDED: State to hold DB courses
  const [dbCourses, setDbCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // ✅ ADDED: Fetch real courses from Admin Panel on mount
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const data = await getAllCourses();
        if (data && data.length > 0) {
          setDbCourses(data);
        }
      } catch (error) {
        console.error("Failed to fetch courses:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  // Use DB courses if available, otherwise fall back to props or Mocks
  const coursesArray = useMemo(() => {
    if (dbCourses.length > 0) return dbCourses;
    return courses && courses.length > 0 ? courses : MOCK_COURSES;
  }, [courses, dbCourses]);

  const headerRef = useRef(null);
  const gridRef = useRef(null);
  const isHeaderInView = useInView(headerRef, { once: true, amount: 0.5 });

  const [selectedCategory, setSelectedCategory] = useState("All");
  const categories = ["All", "Full Stack", "DSA", "System Design"];

  // ✅ OPTIMIZED FILTER LOGIC
  const filteredCourses = useMemo(() => {
    if (selectedCategory === "All") return coursesArray;

    return coursesArray.filter((course) => {
      if (course.category && course.category === selectedCategory) {
        return true;
      }
      const title = (course.title || "").toLowerCase();
      const desc = (course.description || "").toLowerCase();
      const tags = Array.isArray(course.tags)
        ? course.tags.join(" ").toLowerCase()
        : "";
      const text = `${title} ${desc} ${tags}`;

      if (selectedCategory === "Full Stack") {
        return (
          text.includes("full stack") ||
          text.includes("mern") ||
          text.includes("react") ||
          text.includes("web")
        );
      }
      if (selectedCategory === "DSA") {
        return (
          text.includes("dsa") ||
          text.includes("algorithm") ||
          text.includes("data structure")
        );
      }
      if (selectedCategory === "System Design") {
        return (
          text.includes("system") ||
          text.includes("design") ||
          text.includes("architecture")
        );
      }

      return false;
    });
  }, [coursesArray, selectedCategory]);

  return (
    <div className="min-h-screen bg-[#09090b] text-white font-sans selection:bg-red-500/30 flex flex-col">
      {/* Background Effect */}
      <div className="fixed top-[-20%] left-1/2 -translate-x-1/2 h-[600px] w-[1000px] bg-red-600/10 blur-[150px] rounded-full pointer-events-none -z-10" />

      <main className="relative z-10 flex-grow">
        {/* --- Hero Section --- */}
        <section ref={headerRef} className="py-16 md:py-20 px-4 text-center">
          <motion.div
            initial="hidden"
            animate={isHeaderInView ? "visible" : "hidden"}
            variants={stagger}
            className="max-w-4xl mx-auto"
          >
            <motion.div
              variants={fadeInUp}
              className="inline-flex items-center gap-2 mb-6 bg-zinc-900/50 border border-zinc-800 rounded-full py-2 px-4 backdrop-blur-md shadow-sm"
            >
              <div className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
              </div>
              <span className="text-[11px] font-mono uppercase tracking-widest text-zinc-300 font-semibold">
                Live Learning Cohorts
              </span>
            </motion.div>

            <motion.h1
              variants={fadeInUp}
              className="text-5xl sm:text-7xl font-black italic tracking-tighter uppercase leading-none mb-6"
            >
              BABUA <span className="text-red-500">COHORTS</span>
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              className="text-lg text-zinc-400 max-w-2xl mx-auto mb-8 leading-relaxed font-medium"
            >
              Join a structured, live-learning environment. Build discipline,
              code with peers, and get real-world guidance.
            </motion.p>
          </motion.div>
        </section>

        {/* --- Filter Tabs (Centered) --- */}
        <section className="px-4 mb-10 sticky top-[80px] z-40 flex justify-center pointer-events-none">
          <div className="bg-zinc-900/80 backdrop-blur-xl border border-white/10 p-1.5 rounded-2xl flex items-center gap-1 shadow-2xl overflow-x-auto no-scrollbar max-w-full pointer-events-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                  selectedCategory === cat
                    ? "bg-red-600 text-white shadow-lg shadow-red-900/20 scale-105"
                    : "text-zinc-500 hover:text-white hover:bg-white/5"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* --- Cohort Grid Section --- */}
        <section
          id="cohort-list"
          ref={gridRef}
          className="pb-24 px-4 min-h-[400px]"
        >
          <div className="max-w-7xl mx-auto">
            {/* Show loading state only initially if no data */}
            {loading && dbCourses.length === 0 ? (
              <div className="text-center py-20 text-zinc-500">
                Loading courses...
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
                    {filteredCourses.map((cohort) => (
                      <motion.div
                        layout
                        key={cohort.id}
                        variants={fadeInUp}
                        className="group relative bg-zinc-900/40 border border-zinc-800 hover:border-red-500/40 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-2xl hover:shadow-red-900/10 hover:-translate-y-1 flex flex-col"
                      >
                        <div className="absolute top-4 right-4 z-10">
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm backdrop-blur-sm
                            ${
                              cohort.status === "Enrolling Now" ||
                              cohort.status === "Active"
                                ? "bg-red-500/10 text-red-400 border border-red-500/20"
                                : cohort.status === "Coming Soon"
                                  ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                                  : "bg-zinc-800/80 text-zinc-400 border border-zinc-700"
                            }`}
                          >
                            {(cohort.status === "Enrolling Now" ||
                              cohort.status === "Active") && (
                              <span className="w-1.5 h-1.5 rounded-full bg-red-500 mr-2 animate-pulse"></span>
                            )}
                            {cohort.status || "Active"}
                          </span>
                        </div>

                        <div className="p-6 sm:p-7 flex flex-col h-full relative">
                          <div className="absolute inset-0 bg-gradient-to-br from-red-500/0 via-red-500/0 to-red-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-zinc-800 to-zinc-900 border border-zinc-700/50 flex items-center justify-center mb-5 group-hover:border-red-500/30 group-hover:from-zinc-800 group-hover:to-red-900/20 transition-all shadow-inner">
                            <Zap className="w-6 h-6 text-red-500" />
                          </div>

                          <h3 className="text-xl font-bold mb-3 text-white group-hover:text-red-400 transition-colors line-clamp-2 leading-tight">
                            {cohort.title}
                          </h3>

                          <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-xs text-zinc-400 mb-6 mt-auto pt-4 border-t border-zinc-800/50 border-dashed">
                            <div className="flex flex-col gap-1">
                              <span className="text-zinc-600 font-bold uppercase tracking-wider text-[10px]">
                                Start Date
                              </span>
                              <div className="flex items-center gap-1.5 text-zinc-300 font-medium">
                                <Calendar className="w-3.5 h-3.5" />
                                {cohort.startDate || "TBA"}
                              </div>
                            </div>
                            <div className="flex flex-col gap-1">
                              <span className="text-zinc-600 font-bold uppercase tracking-wider text-[10px]">
                                Duration
                              </span>
                              {/* ✅ DURATION DISPLAY */}
                              <div className="flex items-center gap-1.5 text-zinc-300 font-medium">
                                <Clock className="w-3.5 h-3.5" />
                                {cohort.duration || "Self-Paced"}
                              </div>
                            </div>
                          </div>

                          <Link
                            href={`/courses/${cohort.id}`}
                            className="mt-auto block w-full text-center bg-zinc-950 hover:bg-red-600 border border-zinc-800 hover:border-red-500 text-zinc-300 hover:text-white font-bold uppercase tracking-widest text-xs py-3.5 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 group-hover:shadow-lg group-hover:shadow-red-900/20"
                          >
                            <BookOpen className="w-4 h-4" />
                            View Cohort
                          </Link>
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>
                ) : (
                  <motion.div
                    key="no-results"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="flex flex-col items-center justify-center py-24 text-center border border-dashed border-zinc-800 rounded-3xl bg-zinc-900/20"
                  >
                    <div className="w-16 h-16 bg-zinc-900 rounded-full flex items-center justify-center mb-4 border border-zinc-800">
                      <Filter className="w-8 h-8 text-zinc-600" />
                    </div>
                    <h3 className="text-xl font-bold text-zinc-300 mb-2">
                      No matching cohorts
                    </h3>
                    <p className="text-zinc-500 max-w-sm">
                      We couldn't find any cohorts in the{" "}
                      <span className="text-red-400 font-bold">
                        "{selectedCategory}"
                      </span>{" "}
                      category.
                    </p>
                    <button
                      onClick={() => setSelectedCategory("All")}
                      className="mt-6 text-red-500 text-sm font-bold uppercase tracking-wider hover:text-red-400 transition-colors"
                    >
                      View All Cohorts
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>
        </section>
      </main>

      {/* Footer */}
      <div className="border-t border-white/5 relative z-50 bg-[#09090b]">
        <Footer />
      </div>
    </div>
  );
}
