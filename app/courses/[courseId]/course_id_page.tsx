import AppShell from "@/components/ui/AppShell";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import CourseDetailActions from "@/components/course/CourseDetailActions";
import { getCourseById } from "@/services/courses.service";
import { listPublishedLessonsByCourseId } from "@/services/lessons.service";
import { listPublishedModulesByCourseId } from "@/services/modules.service";
import Image from "next/image";

export const dynamic = "force-dynamic";

function parseDuration(durationStr?: string) {
  if (!durationStr) return 0;
  const parts = durationStr.split(":").map(Number);
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
}

function formatDuration(totalSeconds: number) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

// Mock Data
const COMPANIES = ["Google", "Amazon", "Microsoft", "Zomato", "Swiggy", "Uber"];

export default async function CourseDetailPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;

  const [course, modules, lessons] = await Promise.all([
    getCourseById(courseId),
    listPublishedModulesByCourseId(courseId),
    listPublishedLessonsByCourseId(courseId),
  ]);

  if (!course) return <div>Course not found</div>;

  let firstLessonId: string | null = null;
  if (lessons.length > 0) {
    const sorted = [...lessons].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    firstLessonId = sorted[0].id;
  }

  // Fallback image if course has no thumbnail
  const courseImage = (course as any).thumbnailUrl || "/course-placeholder.jpeg"; 

  return (
    <AppShell>
      <Container className="pt-8 sm:pt-12">
        
        {/* --- HERO SECTION --- */}
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          {/* Left Content */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              COHORT BASED
            </div>
            <h1 className="mt-6 text-4xl font-black tracking-tight text-white sm:text-6xl text-glow">
              {course.title}
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
              {course.description || "Master the fundamentals with a structured, pattern-based approach designed for cracking interviews."}
            </p>
            
            <div className="mt-8">
              <CourseDetailActions courseId={courseId} firstLessonId={firstLessonId} />
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                <span>Self-paced</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                <span>{modules.length} Modules</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                <span>10k+ Enrolled</span>
              </div>
            </div>
          </div>

          {/* Right Image / Cover */}
          <div className="lg:col-span-5 relative">
            {/* Glow Effect */}
            <div className="absolute inset-0 -z-10 bg-primary/20 blur-[100px] rounded-full opacity-50" />
            
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-2xl">
              {/* Dynamic Image from Course Data or Placeholder */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
              
              {/* If you don't have a real URL, this Gradient Placeholder looks cool */}
              <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black flex items-center justify-center">
                 <span className="text-6xl font-black text-white/5 uppercase select-none">
                    {course.title?.substring(0, 3)}
                 </span>
              </div>

              <Image
                src={courseImage}
                alt={course.title ?? "Course Cover"}
                fill
                className="object-cover"
                priority
              />

              {/* Real Image Component - Uncomment this when you have actual URLs */}
              {/* <Image 
                src={courseImage} 
                alt={course.title ?? "Course Cover"} 
                fill 
                className="object-cover"
              /> 
              */}
              
              {/* Play Button Overlay */}
              <div className="absolute inset-0 z-20 flex items-center justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-white shadow-[0_0_30px_-5px_var(--primary)] transition-transform hover:scale-110 cursor-pointer">
                  <svg className="h-6 w-6 fill-current" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                </div>
              </div>
            </div>

            {/* Placement Ticker Below Image */}
            <div className="mt-6 rounded-xl border border-white/5 bg-white/5 p-4 backdrop-blur-sm">
               <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground text-center mb-3">
                 Graduates hired by
               </p>
               <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 opacity-70">
                 {COMPANIES.slice(0, 4).map(c => (
                   <span key={c} className="text-sm font-bold text-white">{c}</span>
                 ))}
               </div>
            </div>
          </div>
        </div>

        {/* --- COURSE CONTENT SECTION --- */}
        <div className="mt-24 grid gap-12 lg:grid-cols-12">
          {/* Main Syllabus - Same as before */}
          <div className="lg:col-span-8">
            <h2 className="text-2xl font-bold text-white">Course Curriculum</h2>
            <div className="mt-8 space-y-4">
              {modules.map((module) => {
                const moduleLessons = lessons.filter(l => l.moduleId === module.id);
                const totalSeconds = moduleLessons.reduce((acc, curr) => acc + parseDuration(curr.duration), 0);
                const timeDisplay = formatDuration(totalSeconds);

                return (
                  <Card key={module.id} className="group overflow-hidden border-white/5 bg-white/5 transition-all hover:border-primary/20">
                    <div className="flex cursor-pointer items-center justify-between p-5">
                      <div className="flex items-center gap-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-lg font-bold text-primary group-hover:bg-primary group-hover:text-black">
                          {module.order}
                        </div>
                        <div>
                          <h3 className="font-semibold text-white">{module.title}</h3>
                          <p className="text-xs text-muted-foreground">{moduleLessons.length} Lessons • {timeDisplay} Total</p>
                        </div>
                      </div>
                      <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-gray-400">
                        View Details
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Sidebar Info */}
          <div className="lg:col-span-4">
             {/* ... (Keep existing sidebar content) */}
             <Card className="border-primary/20 bg-primary/5 p-6">
                <h3 className="font-bold text-white">Cohort Benefits</h3>
                <ul className="mt-4 space-y-3">
                  {["Daily Live Doubts", "Resume Review", "Mock Interviews", "Certificate"].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm text-gray-300">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-500/20 text-green-500">✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </Card>
          </div>
        </div>
      </Container>
    </AppShell>
  );
}