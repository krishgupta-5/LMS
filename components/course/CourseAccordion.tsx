"use client";

import { useState } from "react";

type Module = { id: string; title: string };
type Lesson = {
  id: string;
  title: string;
  moduleId: string;
  duration?: string;
  order?: number;
};

interface CourseAccordionProps {
  modules: Module[];
  lessons: Lesson[];
}

export default function CourseAccordion({
  modules,
  lessons,
}: CourseAccordionProps) {
  const [openModuleId, setOpenModuleId] = useState<string | null>(null);

  const toggleModule = (id: string) => {
    setOpenModuleId(openModuleId === id ? null : id);
  };

  return (
    <div className="flex flex-col gap-4">
      {modules.map((module, index) => {
        const isOpen = openModuleId === module.id;
        const moduleLessons = lessons
          .filter((l) => l.moduleId === module.id)
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

        return (
          <div
            key={module.id}
            className={`rounded-2xl border transition-all overflow-hidden ${
              isOpen
                ? "border-white/20 bg-white/[0.05]"
                : "border-white/5 bg-[#0A0A0A] hover:border-white/10"
            }`}
          >
            {/* MODULE HEADER */}
            <button
              onClick={() => toggleModule(module.id)}
              className="w-full flex items-center justify-between p-6 text-left"
            >
              <div className="flex items-center gap-6">
                <div
                  className={`h-10 w-10 shrink-0 rounded-full flex items-center justify-center font-mono text-lg font-bold transition-colors ${
                    isOpen
                      ? "bg-white text-black"
                      : "bg-white/5 text-gray-500 group-hover:text-white"
                  }`}
                >
                  {(index + 1).toString().padStart(2, "0")}
                </div>
                <div>
                  <h4
                    className={`text-xl font-bold transition-colors ${isOpen ? "text-white" : "text-gray-300"}`}
                  >
                    {module.title}
                  </h4>
                  <p className="text-sm text-gray-500 mt-1">
                    {moduleLessons.length} Lessons
                  </p>
                </div>
              </div>

              <div
                className={`h-8 w-8 rounded-full flex items-center justify-center transition-transform duration-300 ${isOpen ? "rotate-180 bg-white/10 text-white" : "text-gray-500"}`}
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </button>

            {/* LESSONS LIST */}
            {isOpen && (
              <div className="border-t border-white/10 bg-black/20">
                {moduleLessons.length > 0 ? (
                  <div className="flex flex-col">
                    {moduleLessons.map((lesson, idx) => (
                      <div
                        key={lesson.id}
                        className="group flex items-center justify-between px-6 py-4 border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-4">
                          <div className="h-6 w-6 shrink-0 rounded-full bg-white/5 flex items-center justify-center text-xs text-gray-500 group-hover:text-white group-hover:bg-green-500/20 group-hover:text-green-400 transition-all">
                            {idx + 1}
                          </div>
                          <span className="text-sm text-gray-300 group-hover:text-white transition-colors line-clamp-1">
                            {lesson.title}
                          </span>
                        </div>

                        {/* Only Duration, No Play Button */}
                        {lesson.duration && (
                          <span className="text-xs text-gray-600 font-mono shrink-0">
                            {lesson.duration}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-6 text-center text-sm text-gray-600 italic">
                    No lessons added to this module yet.
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
