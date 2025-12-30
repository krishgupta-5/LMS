import AppShell from "@/components/ui/AppShell";
import Card from "@/components/ui/Card";
import Footer from "@/components/layout/Footer";
import LessonActions from "@/components/course/LessonActions";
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

  // Fetch everything needed
  const [course, lesson, allLessons, modules] = await Promise.all([
    getCourseById(courseId),
    getLessonById(lessonId),
    listPublishedLessonsByCourseId(courseId),
    listPublishedModulesByCourseId(courseId),
  ]);

  if (!lesson || !course) return <div>Data Loading Error</div>;

  // --- FIX START: Correct Sorting Logic ---
  // 1. Map module IDs to their order for fast lookup
  const moduleOrderMap = new Map(modules.map((m) => [m.id, m.order ?? 999]));

  // 2. Sort lessons: Primary = Module Order, Secondary = Lesson Order
  const sortedLessons = [...allLessons].sort((a, b) => {
    const modOrderA = moduleOrderMap.get(a.moduleId ?? "") ?? 999;
    const modOrderB = moduleOrderMap.get(b.moduleId ?? "") ?? 999;

    if (modOrderA !== modOrderB) {
      return modOrderA - modOrderB;
    }
    return (a.order ?? 0) - (b.order ?? 0);
  });
  // --- FIX END ---

  // Determine Next Lesson ID based on the new correct sort
  const currentIndex = sortedLessons.findIndex((l) => l.id === lessonId);
  const nextLessonId = currentIndex >= 0 && currentIndex < sortedLessons.length - 1 
    ? sortedLessons[currentIndex + 1].id 
    : null;

  return (
    <AppShell>
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8 pt-6">
        
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
          <a href="/courses" className="hover:text-white transition-colors">Courses</a>
          <span>/</span>
          <a href={`/courses/${courseId}`} className="hover:text-white transition-colors">{course.title}</a>
          <span>/</span>
          <span className="text-white font-medium truncate max-w-[200px]">{lesson.title}</span>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          
          {/* --- LEFT: MAIN CONTENT --- */}
          <main className="lg:col-span-8 xl:col-span-9">
            {/* Theater Mode Video Player */}
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl shadow-black/50">
               <div className="absolute -inset-1 -z-10 bg-primary/20 blur-2xl opacity-20" />
               <iframe
                  className="h-full w-full"
                  src={getYouTubeEmbedUrl(lesson.youtubeUrl) ?? ""}
                  allowFullScreen
                  title={lesson.title}
               />
            </div>

            <div className="mt-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                   {lesson.day && (
                    <span className="inline-block rounded border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary mb-3">
                      DAY {lesson.day}
                    </span>
                   )}
                   <h1 className="text-2xl font-bold text-white sm:text-3xl">{lesson.title}</h1>
                   <p className="mt-2 text-muted-foreground">{lesson.description}</p>
                </div>
                
                <div className="shrink-0">
                  <LessonActions
                    courseId={courseId}
                    lessonId={lessonId}
                    nextLessonId={nextLessonId}
                  />
                </div>
              </div>

              {/* TABS / SECTIONS */}
              <div className="mt-10 grid gap-6 md:grid-cols-2">
                
                {/* Practice Problems */}
                <Card className="h-full border-white/5 bg-white/5 p-6 transition-colors hover:border-primary/20">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex h-8 w-8 items-center justify-center rounded bg-blue-500/20 text-blue-500">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
                    </div>
                    <h3 className="font-bold text-white">Practice Problems</h3>
                  </div>
                  
                  {lesson.questions && lesson.questions.length > 0 ? (
                    <div className="space-y-2">
                      {lesson.questions.map((q, idx) => (
                        <a
                          key={idx}
                          href={q.leetcodeUrl}
                          target="_blank"
                          className="group flex items-center justify-between rounded-lg border border-white/5 bg-black/20 p-3 hover:border-primary/30 hover:bg-primary/5 transition-all"
                        >
                          <div>
                            <p className="text-sm font-medium text-gray-300 group-hover:text-primary transition-colors">{q.title}</p>
                            <p className="text-[10px] text-muted-foreground">ID: {q.leetcodeId}</p>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            q.difficulty === "Easy" ? "bg-green-500/10 text-green-500" :
                            q.difficulty === "Medium" ? "bg-yellow-500/10 text-yellow-500" :
                            "bg-red-500/10 text-red-500"
                          }`}>
                            {q.difficulty}
                          </span>
                        </a>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">No coding problems assigned today.</p>
                  )}
                </Card>

                {/* Notes */}
                <Card className="h-full border-white/5 bg-white/5 p-6 transition-colors hover:border-primary/20">
                  <div className="flex items-center gap-3 mb-4">
                     <div className="flex h-8 w-8 items-center justify-center rounded bg-purple-500/20 text-purple-500">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                    </div>
                    <h3 className="font-bold text-white">Lecture Notes</h3>
                  </div>

                  {lesson.notes && lesson.notes.length > 0 ? (
                    <div className="space-y-2">
                      {lesson.notes.map((note, idx) => (
                        <a 
                          key={idx} 
                          href={note.url} 
                          target="_blank" 
                          className="flex items-center gap-3 text-sm text-gray-300 hover:text-primary transition-colors"
                        >
                          <svg className="h-4 w-4 shrink-0" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                          <span className="truncate">{note.title}</span>
                          <span className="ml-auto text-xs text-muted-foreground">↗</span>
                        </a>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">No notes available.</p>
                  )}
                </Card>
              </div>
            </div>
          </main>

          {/* --- RIGHT: SIDEBAR NAVIGATION --- */}
          <aside className="lg:col-span-4 xl:col-span-3">
             <div className="sticky top-24 max-h-[calc(100vh-120px)] overflow-y-auto rounded-2xl border border-white/10 bg-[#0a0a0c] p-4 shadow-xl custom-scrollbar">
                <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-muted-foreground">Course Content</h3>
                
                <div className="space-y-6">
                  {modules.map((module) => {
                    // Filter sorted lessons by this module
                    const moduleLessons = sortedLessons.filter(l => l.moduleId === module.id);
                    if (moduleLessons.length === 0) return null;

                    return (
                      <div key={module.id}>
                        <h4 className="mb-2 text-xs font-semibold text-primary/80 uppercase">{module.title}</h4>
                        <div className="grid gap-1">
                          {moduleLessons.map((l, idx) => {
                            const isActive = l.id === lessonId;
                            return (
                              <a
                                key={l.id}
                                href={`/courses/${courseId}/lessons/${l.id}`}
                                className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all ${
                                  isActive 
                                    ? "bg-primary/20 text-white shadow-[inset_2px_0_0_0_var(--primary)]" 
                                    : "text-muted-foreground hover:bg-white/5 hover:text-white"
                                }`}
                              >
                                <div className={`flex h-5 w-5 shrink-0 items-center justify-center rounded text-[10px] font-bold ${
                                  isActive ? "bg-primary text-black" : "bg-white/10 text-gray-500 group-hover:bg-white/20"
                                }`}>
                                  {idx + 1}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-xs font-medium">{l.title}</p>
                                  <p className="text-[10px] opacity-60">{l.duration}</p>
                                </div>
                                {isActive && (
                                  <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                                )}
                              </a>
                            );
                          })}
                        </div>
                      </div>
                    )
                  })}
                </div>
             </div>
          </aside>

        </div>
      </div>
      <Footer />
    </AppShell>
  );
}