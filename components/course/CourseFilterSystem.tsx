"use client";

import { useState } from "react";
import Image from "next/image";
import Card from "@/components/ui/Card";

export default function CourseFilterSystem({ courses }: { courses: any[] }) {
  const [activeFilter, setActiveFilter] = useState("All Cohorts");

  // Filter Logic
  const filteredCourses = courses.filter((course) => {
    if (activeFilter === "All Cohorts") return true;

    const title = course.title?.toLowerCase() || "";
    const desc = course.description?.toLowerCase() || "";
    const tags = course.tags?.join(" ").toLowerCase() || "";

    const searchText = `${title} ${desc} ${tags}`;

    if (activeFilter === "DSA") {
      return searchText.includes("dsa") || searchText.includes("structure") || searchText.includes("algorithm");
    }
    if (activeFilter === "Full Stack") {
      return searchText.includes("full stack") || searchText.includes("web") || searchText.includes("react") || searchText.includes("next");
    }
    if (activeFilter === "System Design") {
      return searchText.includes("system") || searchText.includes("design") || searchText.includes("architecture");
    }
    
    return true;
  });

  const filters = ["All Cohorts", "Full Stack", "DSA", "System Design"];

  return (
    <>
      {/* --- VISUAL FILTERS --- */}
      <div className="flex flex-wrap items-center justify-center gap-2 mt-8 mb-16">
        {filters.map((filter) => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={`rounded-full border px-6 py-2.5 text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
              activeFilter === filter
                ? "border-blue-500 bg-blue-600 text-white shadow-[0_0_20px_-5px_rgba(37,99,235,0.5)] scale-105"
                : "border-white/10 bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white hover:border-white/20"
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* --- COURSE GRID --- */}
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 max-w-7xl mx-auto min-h-[400px]">
        {filteredCourses.length === 0 ? (
          <div className="col-span-full py-20 text-center border border-dashed border-white/10 rounded-3xl bg-white/[0.02] animate-in fade-in zoom-in duration-500">
            <div className="mx-auto h-20 w-20 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-6">
              <span className="text-3xl grayscale">🔍</span>
            </div>
            <h3 className="text-xl font-bold text-white">No courses found</h3>
            <p className="text-gray-500 mt-2">Try selecting a different category.</p>
          </div>
        ) : (
          filteredCourses.map((course) => {
            const imageSrc = course.thumbnailUrl || "/course-placeholder.jpeg";

            return (
              <a key={course.id} href={`/courses/${course.id}`} className="group block h-full animate-in fade-in slide-in-from-bottom-4 duration-700">
                <Card className="relative h-full flex flex-col overflow-hidden border-white/10 bg-[#0A0A0A] p-0 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_0_40px_-10px_rgba(0,0,0,0.7)] hover:border-white/20">
                  
                  {/* ✅ FIX: Use 'aspect-video' instead of 'h-64' so image doesn't crop */}
                  <div className="relative aspect-video w-full overflow-hidden bg-gray-900 border-b border-white/5">
                    <Image
                      src={imageSrc}
                      alt={course.title ?? "Course Cover"}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    
                    {/* Dark Overlay for better text visibility if needed */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent opacity-60" />

                    {/* Badge */}
                    <div className="absolute left-4 top-4">
                      <span className={`inline-flex items-center gap-1.5 rounded bg-black/60 backdrop-blur-md px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white border border-white/10 shadow-lg`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${
                          course.difficulty === 'Beginner' ? 'bg-green-400' :
                          course.difficulty === 'Advanced' ? 'bg-red-400' :
                          'bg-blue-400'
                        }`}></span>
                        {course.difficulty || "All Levels"}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex flex-col flex-1 p-6">
                    <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors line-clamp-1 mb-2">
                      {course.title ?? "Untitled Course"}
                    </h3>
                    <p className="line-clamp-2 text-sm leading-relaxed text-gray-400 mb-6 flex-1">
                      {course.description ?? "Master the skills required to crack top product companies."}
                    </p>

                    <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                        <span>Self Paced</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs font-bold text-white group-hover:translate-x-1 transition-transform">
                        View Details
                        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                      </div>
                    </div>
                  </div>
                </Card>
              </a>
            );
          })
        )}
      </div>
    </>
  );
}