import AppShell from "@/components/ui/AppShell";
import Container from "@/components/ui/Container";
import CourseDetailActions from "@/components/course/CourseDetailActions";
import CourseVideoPlayer from "@/components/course/CourseVideoPlayer"; 
import CourseAccordion from "@/components/course/CourseAccordion";
import FAQAccordion from "@/components/course/FAQAccordion"; // ✅ 1. IMPORT THIS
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

export default async function CourseDetailPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;

  let course: any = null;
  let modules: any[] = [];
  let lessons: any[] = [];

  try {
    const [fetchedCourse, fetchedModules, fetchedLessons] = await Promise.all([
      getCourseById(courseId),
      listPublishedModulesByCourseId(courseId),
      listPublishedLessonsByCourseId(courseId),
    ]);
    course = fetchedCourse;
    modules = fetchedModules;
    lessons = fetchedLessons;
  } catch (error) {
    console.error("Using Mock Data");
    course = {
      title: "Full Stack Web Development",
      description: "Master modern Full Stack Web Development with this complete, project-based YouTube series. From HTML to Backend scaling.",
      thumbnailUrl: "/course-placeholder.jpeg",
      language: "Hinglish",
      // ✅ Added the Launch Video URL here
      launchVideoUrl: "https://www.youtube.com/watch?v=bTnmMc7hHEQ" 
    };
    modules = [
        { id: '1', title: 'Web Fundamentals' },
        { id: '2', title: 'HTML5 & CSS3 Deep Dive' },
        { id: '3', title: 'JavaScript Mastery' },
        { id: '4', title: 'React & Redux Toolkit' },
        { id: '5', title: 'Backend with Node.js' },
        { id: '6', title: 'Database Design (SQL/NoSQL)' },
        { id: '7', title: 'System Design & Scaling' },
    ]; 
    lessons = Array(45).fill({}); 
  }

  if (!course) return <div className="p-20 text-center text-white">Course not found.</div>;

  let firstLessonId: string | null = null;
  if (lessons.length > 0) {
    const sorted = [...lessons].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    firstLessonId = sorted[0].id;
  }
  const totalSeconds = lessons.reduce((acc, curr) => acc + parseDuration(curr.duration), 0);
  const totalHours = Math.floor(totalSeconds / 3600) || 40; 
  
  // Use course.launchVideoUrl if available, otherwise fallback
  const launchVideoUrl = course.launchVideoUrl || "https://www.youtube.com/watch?v=bTnmMc7hHEQ";

  return (
    <AppShell>
      <div className="fixed top-0 left-0 right-0 h-full bg-[#02040a] pointer-events-none" />
      <div className="fixed top-[-20%] left-1/2 -translate-x-1/2 h-[600px] w-[800px] bg-blue-600/10 blur-[150px] pointer-events-none" />

      <Container className="pt-20 pb-32 relative z-10">
        
        <div className="max-w-5xl mx-auto flex flex-col gap-24">
            
            {/* HERO SECTION */}
            <div className="flex flex-col items-center text-center gap-8">
              
              <div className="inline-flex items-center gap-2 rounded-full border border-red-500/20 bg-red-500/10 px-4 py-1.5 text-xs font-bold text-red-400 uppercase tracking-widest">
                 <svg className="h-3 w-3 fill-current" viewBox="0 0 24 24"><path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/></svg>
                 Free YouTube Series
              </div>

              <h1 className="text-6xl sm:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400 tracking-tighter uppercase leading-[0.9]">
                {course.title}
              </h1>

              <p className="text-xl text-gray-400 leading-relaxed max-w-2xl mx-auto">
                {course.description}
              </p>

              {/* ACTION BUTTONS */}
              <div className="flex flex-col sm:flex-row items-center gap-4 mt-4 w-full justify-center">
                 <div className="min-w-[200px]">
                    <CourseDetailActions 
                        courseId={courseId} 
                        firstLessonId={firstLessonId} 
                    />
                 </div>
                 
                 {/* ✅ NEW: Watch Trailer Button */}
                 <CourseVideoPlayer videoUrl={launchVideoUrl} />
              </div>

              {/* Stats Row */}
              <div className="flex flex-wrap items-center justify-center gap-12 pt-8 border-t border-white/5 w-full mt-4">
                 <div className="text-center">
                    <div className="text-4xl font-bold text-white">{totalHours}+</div>
                    <div className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1">Hours Content</div>
                 </div>
                 <div className="h-12 w-px bg-white/10 hidden sm:block"></div>
                 <div className="text-center">
                    <div className="text-4xl font-bold text-white">{modules.length}</div>
                    <div className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1">Modules</div>
                 </div>
                 <div className="h-12 w-px bg-white/10 hidden sm:block"></div>
                 <div className="text-center">
                    <div className="text-4xl font-bold text-white">{course.language || "Hinglish"}</div>
                    <div className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1">Language</div>
                 </div>
              </div>
            </div>

            {/* ... (Instructor & Curriculum sections remain the same) ... */}
            
            {/* INSTRUCTOR SECTION */}
            <div className="w-full">
               <div className="text-center mb-10">
                   <h2 className="text-4xl sm:text-5xl font-bold text-white tracking-tight">Meet the <span className="text-gray-400">Instructor</span></h2>
               </div>
               <div className="relative overflow-hidden rounded-3xl bg-[#0A0A0A] border border-white/5 shadow-2xl max-w-4xl mx-auto">
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 h-64 w-64 bg-blue-500/10 blur-[100px] pointer-events-none"></div>
                  <div className="flex flex-col items-center p-10 sm:p-14 text-center">
                     <div className="relative h-40 w-40 sm:h-48 sm:w-48 mb-8 rounded-full border-4 border-white/5 shadow-2xl">
                        <Image src="/anuj-clone.png" alt="Anuj Kumar" fill className="object-cover rounded-full" />
                     </div>
                     <h3 className="text-4xl font-bold text-white mb-2">Anuj Kumar</h3>
                     <p className="text-lg font-medium text-orange-400 mb-6">Ex-Amazon, Urban Company</p>
                     <p className="text-xl text-gray-400 leading-relaxed max-w-2xl mx-auto mb-8">
                        "I don't teach syntax; I teach how to think like an engineer. My goal is to bridge the gap between college and industry expectations."
                     </p>
                  </div>
               </div>
            </div>

            {/* CURRICULUM SECTION */}
            <div className="flex flex-col gap-10 max-w-4xl mx-auto w-full">
              <div className="text-center">
                <h2 className="text-4xl sm:text-5xl font-bold text-white tracking-tight">Course <span className="text-gray-400">Content</span></h2>
              </div>
              <CourseAccordion modules={modules} lessons={lessons} />
            </div>

            {/* FAQ SECTION */}
            <div className="flex flex-col gap-10 max-w-3xl mx-auto w-full pb-20">
               <div className="text-center">
                  <h2 className="text-3xl font-bold text-white tracking-tight">Common <span className="text-gray-400">Questions</span></h2>
               </div>
               
               {/* ✅ 2. USE THE INTERACTIVE COMPONENT HERE */}
               <FAQAccordion />
               
            </div>

        </div>
      </Container>
    </AppShell>
  );
}