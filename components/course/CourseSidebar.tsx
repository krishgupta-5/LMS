"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/layout/AuthProvider"; // Adjust path if needed
import { getCourseProgress } from "@/services/progress.service"; // Adjust path if needed
import { Module } from "@/services/modules.service";
import { Lesson } from "@/services/lessons.service";

interface CourseSidebarProps {
  courseId: string;
  currentLessonId: string;
  modules: Module[];
  sortedLessons: Lesson[];
}

export default function CourseSidebar({
  courseId,
  currentLessonId,
  modules,
  sortedLessons,
}: CourseSidebarProps) {
  const { user } = useAuth();
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);

  // Fetch Progress when user loads
  useEffect(() => {
    if (user) {
      getCourseProgress(user.uid, courseId).then((data) => {
        if (data && data.completedLessons) {
          setCompletedLessons(data.completedLessons);
        }
      });
    }
  }, [user, courseId]);

  return (
    <aside className="lg:col-span-3 order-2 lg:order-1">
      <div className="sticky top-24 max-h-[calc(100vh-100px)] overflow-y-auto rounded-xl border border-white/10 bg-[#0A0A0A] p-4 shadow-xl custom-scrollbar">
        <div className="mb-6 flex items-center justify-between px-2">
          <h3 className="text-xs font-bold uppercase tracking-widest text-white">
            Course Content
          </h3>
          <span className="text-[10px] text-gray-500 font-mono bg-white/5 px-2 py-1 rounded">
            {sortedLessons.length} Videos
          </span>
        </div>

        <div className="space-y-6">
          {modules.map((module, mIdx) => {
            const moduleLessons = sortedLessons.filter(
              (l) => l.moduleId === module.id,
            );
            if (moduleLessons.length === 0) return null;

            return (
              <div key={module.id} className="relative">
                {/* Module Header */}
                <div className="sticky top-0 z-10 bg-[#0A0A0A]/95 backdrop-blur-sm px-2 py-2 mb-2 border-b border-white/5">
                  <h4
                    className="text-[10px] font-bold text-gray-400 uppercase tracking-wider truncate"
                    title={module.title}
                  >
                    {mIdx + 1}. {module.title}
                  </h4>
                </div>

                <div className="grid gap-1 px-1">
                  {moduleLessons.map((l, idx) => {
                    const isActive = l.id === currentLessonId;
                    const isCompleted = completedLessons.includes(l.id);

                    return (
                      <a
                        key={l.id}
                        href={`/courses/${courseId}/lessons/${l.id}`}
                        className={`group flex items-center gap-3 rounded-lg px-2 py-2.5 transition-all border ${
                          isActive
                            ? "bg-blue-500/10 border-blue-500/20 text-white shadow-[inset_2px_0_0_0_var(--blue-500)]"
                            : "border-transparent text-gray-500 hover:bg-white/5 hover:text-gray-300"
                        }`}
                      >
                        {/* ICON: Tick if completed, Number otherwise */}
                        <div
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded text-[10px] font-bold transition-all ${
                            isCompleted
                              ? "bg-green-500 text-black" // Green Tick Style
                              : isActive
                                ? "bg-blue-500 text-black"
                                : "bg-white/5 text-gray-600 group-hover:bg-white/10"
                          }`}
                        >
                          {isCompleted ? (
                            <svg
                              className="h-3 w-3"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={3}
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M5 13l4 4L19 7"
                              />
                            </svg>
                          ) : (
                            idx + 1
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p
                            className={`truncate text-xs font-medium ${
                              isActive ? "text-blue-100" : ""
                            } ${isCompleted && !isActive ? "text-green-500/80" : ""}`}
                          >
                            {l.title}
                          </p>
                          <p className="text-[9px] opacity-40 mt-0.5 font-mono">
                            {l.duration}
                          </p>
                        </div>
                      </a>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
