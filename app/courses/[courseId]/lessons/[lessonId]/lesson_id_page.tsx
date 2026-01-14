import AppShell from "@/components/ui/AppShell";
import { getCourseById } from "@/services/courses.service";
import { getLessonById, listPublishedLessonsByCourseId } from "@/services/lessons.service";
import { listPublishedModulesByCourseId } from "@/services/modules.service";
import LessonPlayerWrapper from "@/components/course/LessonPlayerWrapper"; 
import Link from "next/link";
import { ChevronRight, Home, Layers, MonitorPlay, Zap } from "lucide-react";

export const dynamic = "force-dynamic";

// --- HELPERS ---
const sanitize = (data: any) => {
  if (!data) return null;
  const { createdAt, updatedAt, ...rest } = data;
  return {
    ...rest,
    createdAt: createdAt?.toDate ? createdAt.toDate().toISOString() 
      : createdAt?.seconds ? new Date(createdAt.seconds * 1000).toISOString() 
      : null,
    updatedAt: updatedAt?.toDate ? updatedAt.toDate().toISOString() 
      : updatedAt?.seconds ? new Date(updatedAt.seconds * 1000).toISOString() 
      : null,
  };
};

type LessonPageProps = {
  params: Promise<{ courseId: string; lessonId: string }>;
};

export default async function LessonPage({ params }: LessonPageProps) {
  const { courseId, lessonId } = await params;

  // 1. Fetch Data
  const [rawCourse, rawLesson, rawAllLessons, rawModules] = await Promise.all([
    getCourseById(courseId),
    getLessonById(lessonId),
    listPublishedLessonsByCourseId(courseId),
    listPublishedModulesByCourseId(courseId),
  ]);

  // 2. Error State
  if (!rawLesson || !rawCourse) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-black text-red-600 font-mono tracking-widest border-t-2 border-red-600">
        <Zap className="w-10 h-10 mb-4 animate-pulse" /> 
        <span className="text-sm font-bold uppercase">Sync Error</span>
    </div>
  );

  // 3. Sanitize
  const course = sanitize(rawCourse);
  const lesson = sanitize(rawLesson);
  const allLessons = rawAllLessons.map(sanitize);
  const modules = rawModules.map(sanitize);

  // 4. Sort Logic
  const moduleOrderMap = new Map(modules.map((m: any) => [m.id, m.order ?? 999]));
  const sortedLessons = [...allLessons].sort((a: any, b: any) => {
    const modOrderA = moduleOrderMap.get(a.moduleId ?? "") ?? 999;
    const modOrderB = moduleOrderMap.get(b.moduleId ?? "") ?? 999;
    if (modOrderA !== modOrderB) return modOrderA - modOrderB;
    return (a.order ?? 0) - (b.order ?? 0);
  });

  const currentIndex = sortedLessons.findIndex((l: any) => l.id === lessonId);
  const nextLessonId = currentIndex >= 0 && currentIndex < sortedLessons.length - 1 
    ? sortedLessons[currentIndex + 1].id 
    : null;

  return (
    <AppShell>
      {/* --- BACKGROUND: COMPLETE BLACK --- */}
      <div className="fixed inset-0 bg-[#000000] -z-50" />
      
      <main className="relative z-10 flex flex-col min-h-screen pt-20">
        
        {/* --- HEADER --- */}
        <header className="sticky top-0 z-50 w-full bg-[#000000]/95 backdrop-blur-md border-b border-white/5">
            <div className="max-w-[1920px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
                
                {/* Left: Breadcrumbs */}
                <nav className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-zinc-500 font-mono">
                    <Link href="/courses" className="hover:text-white transition-colors">
                        <Home className="w-3.5 h-3.5" />
                    </Link>
                    
                    <ChevronRight className="w-3 h-3 text-zinc-800" />
                    
                    <Link href={`/courses/${courseId}`} className="hover:text-white transition-colors flex items-center gap-2 group">
                        <Layers className="w-3.5 h-3.5 group-hover:text-red-500 transition-colors" />
                        <span className="hidden sm:inline-block max-w-[150px] truncate">{course.title}</span>
                    </Link>
                    
                    <ChevronRight className="w-3 h-3 text-zinc-800" />
                    
                    {/* Active Lesson Badge */}
                    <div className="flex items-center gap-2 text-white bg-zinc-900 px-3 py-1 rounded-sm border border-zinc-800">
                        <MonitorPlay className="w-3 h-3 text-red-500" />
                        <span className="max-w-[200px] truncate">{lesson.title}</span>
                    </div>
                </nav>

                {/* Right: Progress */}
                <div className="hidden md:flex items-center gap-4">
                     <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-500">
                        <span className="uppercase tracking-widest">Lecture No.</span>
                        <div className="bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800 text-zinc-300">
                            <span className="text-red-500 font-bold">{currentIndex + 1}</span> 
                            <span className="mx-1 text-zinc-700">/</span> 
                            {sortedLessons.length}
                        </div>
                     </div>
                </div>
            </div>
        </header>

        {/* --- MAIN CONTENT --- */}
        <main className="flex-1 w-full max-w-[1920px] mx-auto px-4 sm:px-6 py-6">
            <LessonPlayerWrapper 
                courseId={courseId}
                lesson={lesson}
                nextLessonId={nextLessonId}
                modules={modules}
                sortedLessons={sortedLessons}
            />
        </main>

      </main>
    </AppShell>
  );
}