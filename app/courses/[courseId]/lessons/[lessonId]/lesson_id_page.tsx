import AppShell from "@/components/ui/AppShell";
import Footer from "@/components/layout/Footer";
import LessonActions from "@/components/course/LessonActions";
import CourseSidebar from "@/components/course/CourseSidebar"; // ✅ IMPORT THIS
import { getCourseById } from "@/services/courses.service";
import { getLessonById, listPublishedLessonsByCourseId } from "@/services/lessons.service";
import { listPublishedModulesByCourseId } from "@/services/modules.service";

export const dynamic = "force-dynamic";

function getYouTubeEmbedUrl(rawUrl?: string) {
  if (!rawUrl) return null;
  try {
    const url = new URL(rawUrl);
    const host = url.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (host === "youtube.com" || host === "m.youtube.com") {
      if (url.pathname === "/watch") {
        const id = url.searchParams.get("v");
        return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
      }
      if (url.pathname.startsWith("/embed/")) {
        const id = url.pathname.split("/embed/")[1]?.split("/")[0];
        return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
      }
    }
  } catch { /* ignore */ }
  return null;
}

type LessonPageProps = {
  params: Promise<{ courseId: string; lessonId: string }>;
};

export default async function LessonPage({ params }: LessonPageProps) {
  const { courseId, lessonId } = await params;

  // Fetch data
  const [course, lesson, allLessons, modules] = await Promise.all([
    getCourseById(courseId),
    getLessonById(lessonId),
    listPublishedLessonsByCourseId(courseId),
    listPublishedModulesByCourseId(courseId),
  ]);

  if (!lesson || !course) return <div>Data Loading Error</div>;

  // Sort Lessons
  const moduleOrderMap = new Map(modules.map((m) => [m.id, m.order ?? 999]));
  const sortedLessons = [...allLessons].sort((a, b) => {
    const modOrderA = moduleOrderMap.get(a.moduleId ?? "") ?? 999;
    const modOrderB = moduleOrderMap.get(b.moduleId ?? "") ?? 999;
    if (modOrderA !== modOrderB) return modOrderA - modOrderB;
    return (a.order ?? 0) - (b.order ?? 0);
  });

  const currentIndex = sortedLessons.findIndex((l) => l.id === lessonId);
  const nextLessonId = currentIndex >= 0 && currentIndex < sortedLessons.length - 1 
    ? sortedLessons[currentIndex + 1].id 
    : null;

  return (
    <AppShell>
      {/* 1. BACKGROUND GLOWS */}
      <div className="fixed top-0 left-0 right-0 h-full bg-[#02040a] -z-50" />
      <div className="fixed top-0 right-0 h-[800px] w-[800px] bg-blue-600/5 blur-[150px] -z-40 pointer-events-none" />

      <div className="mx-auto max-w-[1920px] px-4 sm:px-6 lg:px-8 pt-6 pb-20 relative z-10">
        
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          <a href="/courses" className="hover:text-white transition-colors">Cohorts</a>
          <span className="text-white/20">/</span>
          <a href={`/courses/${courseId}`} className="hover:text-white transition-colors">{course.title}</a>
          <span className="text-white/20">/</span>
          <span className="text-blue-400 truncate max-w-[200px]">{lesson.title}</span>
        </div>

        {/* LAYOUT */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          
          {/* === LEFT COLUMN: SIDEBAR (Client Component) === */}
          {/* ✅ Replaced raw HTML with the new Client Component to support Ticks */}
          <CourseSidebar 
             courseId={courseId}
             currentLessonId={lessonId}
             modules={modules}
             sortedLessons={sortedLessons}
          />

          {/* === RIGHT COLUMN: VIDEO & RESOURCES (MAIN) === */}
          <main className="lg:col-span-9 order-1 lg:order-2 flex flex-col gap-8">
             
             {/* 1. VIDEO PLAYER (Full Width) */}
            <div className="relative group w-full">
               <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-1000"></div>
               <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-black shadow-2xl">
                  <iframe
                      className="h-full w-full"
                      src={getYouTubeEmbedUrl(lesson.youtubeUrl) ?? ""}
                      allowFullScreen
                      title={lesson.title}
                  />
               </div>
            </div>

            {/* 2. HEADER INFO & ACTIONS */}
            <div className="flex flex-col gap-6 border-b border-white/5 pb-8">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div className="space-y-3">
                        {lesson.day && (
                            <span className="inline-flex items-center gap-1.5 rounded bg-blue-500/10 border border-blue-500/20 px-2.5 py-0.5 text-[10px] font-bold text-blue-400 uppercase tracking-widest">
                            <span className="h-1.5 w-1.5 rounded-full bg-blue-400"></span>
                            DAY {lesson.day}
                            </span>
                        )}
                        <h1 className="text-2xl md:text-3xl font-bold text-white leading-tight">{lesson.title}</h1>
                    </div>
                    
                    <div className="shrink-0">
                        <LessonActions
                            courseId={courseId}
                            lessonId={lessonId}
                            nextLessonId={nextLessonId}
                        />
                    </div>
                </div>
                <p className="text-sm text-gray-400 leading-relaxed max-w-4xl">{lesson.description}</p>
            </div>

            {/* 3. RESOURCES GRID (Notes & Practice) - BELOW VIDEO */}
            <div className="grid md:grid-cols-2 gap-6">
                {/* Notes Card */}
                <div className="group rounded-xl border border-white/10 bg-[#0A0A0A] p-5 hover:border-purple-500/30 hover:bg-purple-500/[0.02] transition-all h-full">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/10 text-purple-500">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                        </div>
                        <h3 className="font-bold text-white text-sm">Lecture Notes</h3>
                    </div>

                    {lesson.notes && lesson.notes.length > 0 ? (
                    <div className="space-y-2">
                        {lesson.notes.map((note, idx) => (
                        <a 
                            key={idx} 
                            href={note.url} 
                            target="_blank" 
                            className="flex items-center gap-3 rounded-lg border border-white/5 bg-white/5 p-3 hover:bg-white/10 transition-all group/item"
                        >
                            <span className="text-xs font-medium text-gray-300 group-hover/item:text-white truncate flex-1">{note.title}</span>
                            <span className="text-[10px] text-gray-600 group-hover/item:text-white">↗</span>
                        </a>
                        ))}
                    </div>
                    ) : (
                    <div className="py-4 text-center border border-dashed border-white/10 rounded-lg">
                        <p className="text-xs text-gray-500 italic">No notes added.</p>
                    </div>
                    )}
                </div>

                {/* Practice Problems Card */}
                <div className="group rounded-xl border border-white/10 bg-[#0A0A0A] p-5 hover:border-green-500/30 hover:bg-green-500/[0.02] transition-all h-full">
                    <div className="flex items-center gap-3 mb-4">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-500/10 text-green-500">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
                    </div>
                    <h3 className="font-bold text-white text-sm">Practice Problems</h3>
                    </div>
                    
                    {lesson.questions && lesson.questions.length > 0 ? (
                    <div className="space-y-2">
                        {lesson.questions.map((q, idx) => (
                        <a
                            key={idx}
                            href={q.leetcodeUrl}
                            target="_blank"
                            className="flex items-center justify-between rounded-lg border border-white/5 bg-white/5 p-3 hover:bg-white/10 transition-all group/item"
                        >
                            <div className="flex items-center gap-3 overflow-hidden">
                            <span className="text-xs font-mono text-gray-600 group-hover/item:text-white shrink-0">{idx + 1}</span>
                            <p className="text-xs font-medium text-gray-300 group-hover/item:text-white truncate">{q.title}</p>
                            </div>
                            <span className={`shrink-0 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${
                            q.difficulty === "Easy" ? "bg-green-500/10 text-green-500 border-green-500/20" :
                            q.difficulty === "Medium" ? "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" :
                            "bg-red-500/10 text-red-500 border-red-500/20"
                            }`}>
                            {q.difficulty}
                            </span>
                        </a>
                        ))}
                    </div>
                    ) : (
                    <div className="py-4 text-center border border-dashed border-white/10 rounded-lg">
                        <p className="text-xs text-gray-500 italic">No problems assigned.</p>
                    </div>
                    )}
                </div>

            </div>

          </main>

        </div>
      </div>
      <Footer />
    </AppShell>
  );
}