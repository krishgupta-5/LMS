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
import Image from "next/image";
import Link from "next/link";

export const dynamic = "force-dynamic";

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

  let course: any = null;
  let modules: any[] = [];
  let lessons: any[] = [];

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
    console.error("Using Mock Data");
    course = {
      title: "Full Stack Web Development",
      description: "Master modern Full Stack Web Development with this complete, project-based YouTube series. From HTML to Backend scaling.",
      thumbnailUrl: "/course-placeholder.jpeg",
      language: "Hinglish",
      launchVideoUrl: "https://www.youtube.com/watch?v=bTnmMc7hHEQ",
      prerequisites: [
        "Basic understanding of how the internet works",
        "A laptop/PC with 4GB+ RAM",
        "Consistency and willingness to code daily",
        "No prior coding experience required (we start from scratch)"
      ],
      resources: [
        { title: "Source Code", type: "github", link: "https://github.com", desc: "Get all the project code." },
        { title: "Handwritten Notes", type: "notes", link: "#", desc: "PDF notes for quick revision." },
        { title: "Discord Server", type: "discord", link: "#", desc: "Join 5000+ other learners." }
      ]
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
  
  const launchVideoUrl = course.launchVideoUrl || "https://www.youtube.com/watch?v=bTnmMc7hHEQ";

  const prerequisites = course.prerequisites || [
    "One programming language (Java, C++, or Python)",
    "Time and space complexity knowledge",
    "Onboarding sheet completion"
  ];

  const resources = course.resources || [
    { title: "Git Repo", type: "github", link: "https://github.com/team-codebug/babua-dsa-patterns-course", desc: "Access project repositories." },
    { title: "Onboarding Sheet", type: "notes", link: "https://github.com/team-codebug/babua-dsa-patterns-course/blob/main/ONBOARDING.md", desc: "Solve the Questions." },
    { title: "DSA Sheet", type: "coding", link: "/practice", desc: "Practice DSA problems and patterns." }
  ];

  return (
    <AppShell>
      <div className="fixed top-0 left-0 right-0 h-[calc(100vh-300px)] bg-[#02040a] pointer-events-none" />
      <div className="fixed top-[-20%] left-1/2 -translate-x-1/2 h-[600px] w-[800px] bg-blue-600/10 blur-[150px] pointer-events-none" />

      <Container className="pt-2 sm:pt-4 pb-20 relative z-10">
        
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

              <div className="flex flex-col sm:flex-row items-center gap-4 mt-4 w-full justify-center">
                 <div className="min-w-[200px]">
                    <CourseDetailActions courseId={courseId} firstLessonId={firstLessonId} />
                 </div>
                 <CourseVideoPlayer videoUrl={launchVideoUrl} />
              </div>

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

            {/* PREREQUISITES */}
            <div className="max-w-4xl mx-auto w-full">
                <div className="rounded-2xl border border-white/10 bg-[#0A0A0A] p-8">
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                        <span className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">⚡</span>
                        Prerequisites
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                        {prerequisites.map((item: string, i: number) => (
                            <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                                <div className="mt-1 h-5 w-5 shrink-0 rounded-full bg-green-500/20 flex items-center justify-center">
                                    <svg className="h-3 w-3 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                                </div>
                                <span className="text-sm text-gray-300">{item}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ✅ INSTRUCTOR SECTION (SHORTENED & PUNCHY BIO) */}
            <div className="w-full">
               <div className="text-center mb-10">
                   <h2 className="text-4xl sm:text-5xl font-bold text-white tracking-tight">Meet the <span className="text-gray-400">Mentor</span></h2>
               </div>
               
               <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0A0A0A] to-[#111] border border-white/10 shadow-2xl max-w-5xl mx-auto">
                  {/* Subtle Glows */}
                  <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/5 blur-[120px] pointer-events-none" />
                  <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-600/5 blur-[120px] pointer-events-none" />

                  <div className="grid md:grid-cols-12 gap-8 items-center p-8 sm:p-12 relative z-10">
                     
                     {/* 1. Mentor Image (Left) */}
                     <div className="md:col-span-4 flex flex-col items-center">
                        <div className="relative h-56 w-56 sm:h-64 sm:w-64 mb-6 filter drop-shadow-[0_0_50px_rgba(59,130,246,0.3)]">
                           <Image 
                              src="/mentor.png" 
                              alt="CTO Bhaiya" 
                              fill 
                              className="object-contain hover:scale-105 transition-transform duration-500" 
                           />
                        </div>
                        <div className="text-center">
                            <h3 className="text-3xl font-black text-white uppercase tracking-tight">CTO Bhaiya</h3>
                            <p className="text-sm text-blue-400 font-bold uppercase tracking-widest mt-1">Ex-CTO • Engineer • Mentor</p>
                        </div>
                     </div>

                     {/* 2. Mentor Stats/Bio (Right) - ✅ UPDATED CONTENT */}
                     <div className="md:col-span-8 space-y-8">
                        <div className="space-y-6 text-gray-300 leading-relaxed">
                            <p className="text-lg font-medium text-white border-l-4 border-blue-500 pl-4">
                                "Great technology leaders are built through practical, hands-on learning combined with real-world industry experience."
                            </p>
                            <p className="text-sm sm:text-base">
                                Former Engineering Leader at <strong className="text-white">Adobe & Intuit</strong>. I have 9+ years of experience building scalable systems for millions of users and mentoring <strong className="text-white">1000+ engineers</strong>.
                            </p>
                            <p className="text-sm sm:text-base">
                                I founded <strong className="text-white">NextGen-CTO</strong> to bridge the gap between coding and leadership, helping engineers master Full Stack, AI/ML, and System Design.
                            </p>
                        </div>

                        {/* Highlighted Credentials Grid */}
                        <div className="grid sm:grid-cols-2 gap-4">
                            {[
                                { title: "Ex-CTO & Founder", subtitle: "NextGen CTO / EdTech", icon: "👑", color: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" },
                                { title: "NIT Surathkal", subtitle: "B.Tech Alumni", icon: "🎓", color: "bg-blue-500/10 text-blue-500 border-blue-500/20" },
                                { title: "Tech Experience", subtitle: "Adobe, Intuit, Monet", icon: "💼", color: "bg-purple-500/10 text-purple-500 border-purple-500/20" },
                                { title: "Content Creator", subtitle: "YouTube Educator", icon: "🎥", color: "bg-red-500/10 text-red-500 border-red-500/20" },
                            ].map((item, i) => (
                                <div key={i} className={`flex items-center gap-4 p-4 rounded-xl border bg-opacity-5 ${item.color.replace('text-', 'border-').split(' ')[2]}`}>
                                    <div className={`h-12 w-12 shrink-0 rounded-lg flex items-center justify-center text-2xl ${item.color.split(' ')[0]} ${item.color.split(' ')[1]}`}>
                                        {item.icon}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-white text-base">{item.title}</h4>
                                        <p className="text-xs text-gray-400 uppercase tracking-wider">{item.subtitle}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                     </div>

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

            {/* RESOURCES */}
            <div className="max-w-4xl mx-auto w-full">
                <h3 className="text-2xl font-bold text-white mb-8 text-center">Course Resources</h3>
                <div className="grid sm:grid-cols-3 gap-6">
                    {resources.map((res: any, i: number) => (
                        <Link href={res.link} key={i} target="_blank" className="group">
                            <div className="h-full p-6 rounded-2xl border border-white/10 bg-[#0A0A0A] hover:bg-white/[0.02] hover:border-white/20 transition-all flex flex-col items-center text-center">
                                <div className={`h-12 w-12 rounded-xl flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform ${
                                    res.type === 'github' ? 'bg-gray-800 text-white' :
                                    res.type === 'notes' ? 'bg-yellow-500/10 text-yellow-500' :
                                    res.type === 'coding' ? 'bg-green-500/10 text-green-500' :
                                    'bg-indigo-500/10 text-indigo-500'
                                }`}>
                                    {res.type === 'github' ? '💻' : res.type === 'notes' ? '📝' : res.type === 'coding' ? '⚔️' : '💬'}
                                </div>
                                <h4 className="text-lg font-bold text-white mb-2">{res.title}</h4>
                                <p className="text-sm text-gray-500 mb-4">{res.desc}</p>
                                <span className="text-xs font-bold text-blue-400 mt-auto group-hover:underline">Access Now →</span>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            {/* FAQ SECTION */}
            <div className="flex flex-col gap-10 max-w-3xl mx-auto w-full pb-20">
               <div className="text-center">
                  <h2 className="text-3xl font-bold text-white tracking-tight">Common <span className="text-gray-400">Questions</span></h2>
               </div>
               <FAQAccordion />
            </div>

        </div>
      </Container>
      <div className="relative z-20">
        <Footer />
      </div>
    </AppShell>
  );
}