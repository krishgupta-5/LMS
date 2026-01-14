import AppShell from "@/components/ui/AppShell";
import Container from "@/components/ui/Container";
import CourseDetailActions from "@/components/course/CourseDetailActions";
import CourseVideoPlayer from "@/components/course/CourseVideoPlayer"; 
import CourseAccordion from "@/components/course/CourseAccordion";
import FAQAccordion from "@/components/course/FAQAccordion";
import Footer from "@/components/layout/Footer";
import { getCourseById } from "@/services/courses.service";
import { listPublishedLessonsByCourseId } from "@/services/lessons.service";
import { listPublishedModulesByCourseId } from "@/services/modules.service";
// import { getCurrentUser } from "@/lib/auth"; // TODO: Uncomment when Auth is ready
// import { getUserProgress } from "@/services/progress.service"; // TODO: Uncomment when DB is ready
import Image from "next/image";
import Link from "next/link";
import { Clock, BookOpen, Globe, CheckCircle, Github, FileText, MessageSquare, Terminal, Play, BarChart } from "lucide-react";

export const dynamic = "force-dynamic";

// --- HELPERS ---
function parseDuration(durationStr?: string) {
  if (!durationStr) return 0;
  const parts = durationStr.split(":").map(Number);
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
}

const sanitizeData = (data: any) => {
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

export default async function CourseDetailPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;

  // 1. Fetch Data
  let course: any = null;
  let modules: any[] = [];
  let lessons: any[] = [];
  
  // Placeholder for User Progress (Replace with your actual DB call)
  // const user = await getCurrentUser();
  // const progress = await getUserProgress(user?.id, courseId);
  const lastWatchedLessonId = null; // e.g., progress?.lastWatchedLessonId

  try {
    const [fetchedCourse, fetchedModules, fetchedLessons] = await Promise.all([
      getCourseById(courseId),
      listPublishedModulesByCourseId(courseId),
      listPublishedLessonsByCourseId(courseId),
    ]);

    course = sanitizeData(fetchedCourse);
    modules = fetchedModules.map(sanitizeData);
    lessons = fetchedLessons.map(sanitizeData);

  } catch (error) {
    return <div className="min-h-screen bg-black flex items-center justify-center text-red-600 font-mono tracking-widest uppercase">Critical Data Error</div>;
  }

  if (!course) return <div className="min-h-screen bg-black flex items-center justify-center text-zinc-500 font-mono">Course Not Found</div>;

  // ---------------------------------------------------------
  // ✅ LOGIC: RESUME VS START FRESH
  // ---------------------------------------------------------
  
  // 1. Sort lessons to ensure we know what the "First" lesson is
  const sortedLessons = [...lessons].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  // 2. Determine the target lesson ID
  const targetLessonId = lastWatchedLessonId 
    ? lastWatchedLessonId             // Case A: Resume (User has history)
    : sortedLessons[0]?.id || null;   // Case B: Start Fresh (First lesson)

  // ---------------------------------------------------------

  // Calculate Stats
  const totalSeconds = lessons.reduce((acc, curr) => acc + parseDuration(curr.duration), 0);
  const totalHours = Math.floor(totalSeconds / 3600) || 10;
  const launchVideoUrl = course.launchVideoUrl || "https://www.youtube.com/watch?v=zvK49innOZY";

  const prerequisites = course.prerequisites || [
    "Basic computer literacy",
    "No prior coding experience required",
    "Consistency and dedication"
  ];

  const resources = course.resources || [
    { title: "Source Code", type: "github", link: "#", desc: "Access the full repo" },
    { title: "Notes", type: "notes", link: "#", desc: "PDF slides & references" },
    { title: "Community", type: "discord", link: "#", desc: "Join the discussion" }
  ];

  return (
    <AppShell>
      {/* --- BACKGROUND: PURE BLACK (No Gradients) --- */}
      <div className="fixed inset-0 bg-[#000000] -z-50" />
      
      {/* Subtle Grid (Optional: adds depth without color) */}
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#1a1a1a_1px,transparent_1px),linear-gradient(to_bottom,#1a1a1a_1px,transparent_1px)] bg-[size:40px_40px] opacity-20 pointer-events-none -z-40" />

      <Container className="pt-8 pb-20 relative z-10">
        
        <div className="max-w-[1400px] mx-auto flex flex-col gap-24">
            
            {/* --- HERO SECTION --- */}
            <div className="flex flex-col items-center text-center gap-8 pt-10">
              
              {/* Badge */}
              <div className="inline-flex items-center gap-2 border border-red-500/20 bg-red-500/5 px-4 py-1.5 text-[10px] font-black text-red-500 uppercase tracking-[0.2em] rounded-sm">
                 <span className="w-1.5 h-1.5 bg-red-600 rounded-full animate-pulse shadow-[0_0_10px_red]" />
                 Free YouTube Series
              </div>

              {/* Title */}
              <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black text-white tracking-tighter uppercase leading-[0.9]">
                {course.title}
              </h1>

              {/* Description */}
              <p className="text-lg sm:text-xl text-zinc-400 leading-relaxed max-w-2xl mx-auto font-light">
                {course.description}
              </p>

              {/* Layout: Action Card + Video */}
              <div className="flex flex-col lg:flex-row items-stretch justify-center gap-6 mt-10 w-full max-w-6xl mx-auto">
                 
                 {/* Left: Action Card */}
                 <div className="w-full lg:w-[400px] shrink-0 flex flex-col gap-6">
                    <div className="bg-[#09090b] border border-zinc-800 p-8 h-full flex flex-col justify-between">
                        <div>
                            <h3 className="text-white font-bold text-xl mb-2">Ready to master this?</h3>
                            <p className="text-zinc-500 text-sm mb-6 leading-relaxed">
                                Join the cohort. Track your progress. Build real projects. 100% Free.
                            </p>
                            
                            {/* Pass the calculated targetLessonId */}
                            <CourseDetailActions 
                                courseId={courseId} 
                                firstLessonId={targetLessonId} 
                            />
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-2 gap-4 mt-8 pt-8 border-t border-zinc-800">
                            <div>
                                <div className="text-2xl font-mono font-bold text-white">{totalHours}+</div>
                                <div className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">Hours</div>
                            </div>
                            <div>
                                <div className="text-2xl font-mono font-bold text-white">{modules.length}</div>
                                <div className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">Modules</div>
                            </div>
                            <div>
                                <div className="text-2xl font-mono font-bold text-white">{course.language || "Hinglish"}</div>
                                <div className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">Language</div>
                            </div>
                            <div>
                                <div className="text-2xl font-mono font-bold text-white">4.9</div>
                                <div className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">Rating</div>
                            </div>
                        </div>
                    </div>
                 </div>

                 {/* Right: Video Player */}
                 <div className="w-full flex-1 min-h-[300px] sm:min-h-[400px]">
                    <div className="h-full w-full bg-[#09090b] border border-zinc-800 p-2">
                        <CourseVideoPlayer videoUrl={launchVideoUrl} />
                    </div>
                 </div>
              </div>
            </div>

            {/* --- PREREQUISITES --- */}
            <div className="max-w-4xl mx-auto w-full">
                <div className="border border-zinc-800 bg-[#09090b] p-8">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-3 uppercase tracking-wider">
                        <Terminal className="w-5 h-5 text-red-500" />
                        Prerequisites
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                        {prerequisites.map((item: string, i: number) => (
                            <div key={i} className="flex items-start gap-3 p-4 bg-black border border-zinc-900">
                                <CheckCircle className="w-5 h-5 text-zinc-600 shrink-0" />
                                <span className="text-sm text-zinc-300 font-medium">{item}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* --- INSTRUCTOR --- */}
            <div className="max-w-4xl mx-auto w-full">
                <div className="border border-zinc-800 bg-[#09090b] p-8 sm:p-12 relative overflow-hidden">
                    <div className="flex flex-col md:flex-row gap-10 items-center relative z-10">
                        <div className="shrink-0 text-center md:text-left">
                            <div className="relative h-40 w-40 mb-4 mx-auto md:mx-0 border border-zinc-700 bg-zinc-900 grayscale hover:grayscale-0 transition-all duration-500">
                                <Image src="/mentor.png" alt="CTO Bhaiya" fill className="object-cover" />
                            </div>
                            <h3 className="text-xl font-black text-white uppercase tracking-wider">CTO Bhaiya</h3>
                            <div className="text-red-500 text-xs font-bold uppercase tracking-widest mt-1">Instructor</div>
                        </div>
                        <div className="space-y-6 text-center md:text-left">
                             <p className="text-zinc-400 text-lg leading-relaxed font-light italic">
                                "I don't teach syntax. I teach how to think like an engineer. This course is designed to break the gap between college theory and production-grade code."
                            </p>
                            <div className="flex flex-wrap justify-center md:justify-start gap-3">
                                {["Ex-CTO", "Engineering Leader", "10+ Years Exp"].map((tag, i) => (
                                    <span key={i} className="px-3 py-1 bg-zinc-900 border border-zinc-800 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- CURRICULUM --- */}
            <div className="flex flex-col gap-10 max-w-4xl mx-auto w-full">
              <div className="text-center">
                <h2 className="text-3xl font-bold text-white tracking-tight uppercase">Syllabus</h2>
                <div className="w-12 h-1 bg-red-600 mx-auto mt-4" />
              </div>
              <CourseAccordion modules={modules} lessons={lessons} />
            </div>

            {/* --- RESOURCES --- */}
            <div className="max-w-4xl mx-auto w-full">
                <h3 className="text-2xl font-bold text-white mb-8 text-center uppercase tracking-tight">Resources</h3>
                <div className="grid sm:grid-cols-3 gap-6">
                    {resources.map((res: any, i: number) => (
                        <Link href={res.link} key={i} target="_blank" className="group block h-full">
                            <div className="h-full p-6 border border-zinc-800 bg-[#09090b] hover:border-red-600/50 hover:bg-zinc-900 transition-all duration-300 flex flex-col items-center text-center group-hover:-translate-y-1">
                                <div className="h-10 w-10 bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-4 group-hover:text-red-500 transition-colors">
                                    {res.type === 'github' ? <Github className="w-5 h-5" /> : 
                                     res.type === 'notes' ? <FileText className="w-5 h-5" /> : 
                                     <MessageSquare className="w-5 h-5" />}
                                </div>
                                <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-wide">{res.title}</h4>
                                <p className="text-xs text-zinc-500">{res.desc}</p>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            {/* --- FAQ --- */}
            <div className="flex flex-col gap-10 max-w-3xl mx-auto w-full pb-10">
               <div className="text-center">
                  <h2 className="text-3xl font-bold text-white tracking-tight uppercase">FAQ</h2>
               </div>
               <FAQAccordion />
            </div>

        </div>
      </Container>
      <Footer />
    </AppShell>
  );
} 