"use client";

import { useState } from "react";
import Image from "next/image";
import Card from "@/components/ui/Card";

export default function CourseFilterSystem({ courses }: { courses: any[] }) {
  const [activeFilter, setActiveFilter] = useState("All Cohorts");

  const filters = ["All Cohorts", "Full Stack", "DSA", "System Design"];

  // ✅ SINGLE SOURCE OF TRUTH (NO DOUBLE FILTER)
  const filteredCourses = courses.filter((course) => {
    if (activeFilter === "All Cohorts") return true;

    const title = (course.title || "").toLowerCase();
    const desc = (course.description || "").toLowerCase();
    const tags = Array.isArray(course.tags)
      ? course.tags.join(" ").toLowerCase()
      : "";

    const searchText = `${title} ${desc} ${tags}`;

    if (activeFilter === "DSA") {
      return (
        searchText.includes("dsa") ||
        searchText.includes("data structure") ||
        searchText.includes("algorithm")
      );
    }

    if (activeFilter === "Full Stack") {
      return (
        searchText.includes("full stack") ||
        searchText.includes("fullstack") ||
        searchText.includes("mern") ||
        searchText.includes("react") ||
        searchText.includes("next") ||
        searchText.includes("web")
      );
    }

    if (activeFilter === "System Design") {
      return (
        searchText.includes("system") ||
        searchText.includes("design") ||
        searchText.includes("architecture")
      );
    }

    return false;
  });

  return (
    <>
      {/* FILTER BUTTONS */}
      <div className="flex flex-wrap items-center justify-center gap-2 mt-8 mb-16">
        {filters.map((filter) => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={`rounded-full border px-6 py-2.5 text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
              activeFilter === filter
                ? "border-blue-500 bg-blue-600 text-white scale-105"
                : "border-white/10 bg-white/5 text-gray-400 hover:bg-white/10"
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* COURSE GRID */}
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 max-w-7xl mx-auto min-h-[400px]">
        {filteredCourses.length === 0 ? (
          <div className="col-span-full py-20 text-center">
            <h3 className="text-xl font-bold text-white">No courses found</h3>
          </div>
        ) : (
          filteredCourses.map((course) => {
            const imageSrc =
              course.thumbnailUrl || "/course-placeholder.jpeg";

            return (
              <a
                key={course.id}
                href={`/courses/${course.id}`}
                className="group block h-full"
              >
                <Card className="h-full overflow-hidden">
                  <div className="relative aspect-video">
                    <Image
                      src={imageSrc}
                      alt={course.title}
                      fill
                      className="object-cover"
                    />
                  </div>

                  <div className="p-6">
                    <h3 className="text-lg font-bold text-white">
                      {course.title}
                    </h3>
                    <p className="text-sm text-gray-400 mt-2 line-clamp-2">
                      {course.description}
                    </p>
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
