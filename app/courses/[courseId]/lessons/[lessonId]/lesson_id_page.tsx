import AppShell from "@/components/ui/AppShell";
import { getCourseById } from "@/services/courses.service";
import { getLessonById, listPublishedLessonsByCourseId } from "@/services/lessons.service";
import { listPublishedModulesByCourseId } from "@/services/modules.service";
import LessonPlayerWrapper from "@/components/course/LessonPlayerWrapper"; // Import new wrapper

export const dynamic = "force-dynamic";

// Helper to sanitize Firestore data (dates)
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

  // Fetch data
  const [rawCourse, rawLesson, rawAllLessons, rawModules] = await Promise.all([
    getCourseById(courseId),
    getLessonById(lessonId),
    listPublishedLessonsByCourseId(courseId),
    listPublishedModulesByCourseId(courseId),
  ]);

  if (!rawLesson || !rawCourse) return <div>Data Loading Error</div>;

  // Sanitize Data (Fixing the "Plain Object" Error)
  const course = sanitize(rawCourse);
  const lesson = sanitize(rawLesson);
  const allLessons = rawAllLessons.map(sanitize);
  const modules = rawModules.map(sanitize);

  // Sort Lessons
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

        {/* Client Side Wrapper (Handles Video, Auto-play, Sidebar) */}
        <LessonPlayerWrapper 
            courseId={courseId}
            lesson={lesson}
            nextLessonId={nextLessonId}
            modules={modules}
            sortedLessons={sortedLessons}
        />

      </div>
      {/* Footer Removed as requested */}
    </AppShell>
  );
}