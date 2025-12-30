import AppShell from "@/components/ui/AppShell";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import CourseDetailActions from "@/components/course/CourseDetailActions";
import { getCourseById } from "@/services/courses.service";
import { listPublishedLessonsByCourseId } from "@/services/lessons.service";
import { listPublishedModulesByCourseId } from "@/services/modules.service";
import Image from "next/image";

export const dynamic = "force-dynamic";

// Helper: Parse HH:MM:SS to seconds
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

  // --- DATA FETCHING WITH ERROR HANDLING ---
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
    console.error("🔥 Firebase Connection Failed. Using Mock Data for UI Preview.", error);
    
    // Fallback Mock Data so UI doesn't break
    course = {
      title: "Data Structures & Algorithms",
      description: "Master the fundamentals of Data Structures and Algorithms with this comprehensive guide.",
      thumbnailUrl: "/course-placeholder.jpeg", // Ensure this image exists in public folder
      language: "Hinglish"
    };
    modules = []; // Empty modules for fallback
    lessons = []; // Empty lessons for fallback
  }

  // If course is still null (e.g. valid connection but ID not found), show 404
  if (!course) return <div className="p-10 text-white">Course not found (ID: {courseId})</div>;

  // 2. Calculate Real Stats
  let firstLessonId: string | null = null;
  if (lessons.length > 0) {
    const sorted = [...lessons].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    firstLessonId = sorted[0].id;
  }

  const totalSeconds = lessons.reduce((acc, curr) => acc + parseDuration(curr.duration), 0);
  const totalHours = Math.floor(totalSeconds / 3600);
  // Use course image or fallback
  const courseImage = course.thumbnailUrl || "/course-placeholder.jpeg"; 

  // Reviews Data
  const REVIEWS = [
    {
      name: "Sahil Mishra",
      role: "Student, PSIT Kanpur",
      initial: "S",
      color: "bg-orange-500/20 text-orange-400",
      text: "Bhaiya, your way of teaching data structures and core tech concepts makes everything so clear and easy to grasp. The real-world connections you bring are amazing."
    },
    {
      name: "Krish Gupta",
      role: "Student, Thapar University",
      initial: "K",
      color: "bg-blue-500/20 text-blue-400",
      text: "Bhaiya, you make data structures and core tech concepts so easy to understand. The way you connect theory with real-world examples keeps learning super engaging."
    },
    {
      name: "Rahul Mongia",
      role: "Software Engineer, NAB",
      initial: "R",
      color: "bg-purple-500/20 text-purple-400",
      text: "CTO Bhaiya channel se seekhna ek next-level experience hai! Unka way of teaching aur clarity unmatched hai. Sab cheezein itne simple aur practical tarike se samjhate hain."
    },
    {
      name: "Shivank Bhardwaj",
      role: "Software Engineer, Bidgely",
      initial: "S",
      color: "bg-green-500/20 text-green-400",
      text: "Learning from CTO Bhaiya has been an incredible experience! The way he breaks down complex tech concepts into practical, real-world examples is phenomenal."
    }
  ];

  return (
    <AppShell>
      <Container className="pt-10 pb-20">
        
        {/* --- MAIN LAYOUT GRID --- */}
        <div className="grid gap-10 lg:grid-cols-3 xl:gap-20">
          
          {/* --- LEFT COLUMN (Main Content) --- */}
          <div className="lg:col-span-2 space-y-12">
            
            {/* 1. Header / Hero Info */}
            <div className="space-y-6">
              
              {/* REMOVED BESTSELLER / UPDATED RECENTLY TAGS */}

              <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
                {course.title}
              </h1>

              <p className="text-lg text-muted-foreground leading-relaxed">
                {course.description}
              </p>

              {/* Course Stats Grid */}
              <div className="flex flex-wrap gap-4 sm:gap-8 border-y border-white/5 py-6">
                <div className="flex items-center gap-2 text-sm text-white">
                  <svg className="h-5 w-5 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  {totalHours > 0 ? `${totalHours}+ Hours Content` : "Self Paced"}
                </div>
                <div className="flex items-center gap-2 text-sm text-white">
                  <svg className="h-5 w-5 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                  {lessons.length}+ Lessons
                </div>
                <div className="flex items-center gap-2 text-sm text-white">
                   <svg className="h-5 w-5 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
                  {course.language || "English / Hindi"}
                </div>
              </div>
            </div>

            {/* 2. Course Modules */}
            <div>
               <h2 className="text-2xl font-bold text-white mb-6">Course Modules</h2>
               <div className="grid gap-4 sm:grid-cols-2">
                  {modules.length > 0 ? (
                    modules.map((module) => (
                      <div key={module.id} className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
                         <div className="h-2 w-2 rounded-full bg-blue-500"></div>
                         <span className="text-sm font-medium text-muted-foreground">{module.title}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-muted-foreground text-sm col-span-2">
                      {lessons.length === 0 ? "Modules loading or not available." : "Modules are being added."}
                    </p>
                  )}
               </div>
            </div>

            {/* 3. Instructor Section */}
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">Your Instructor</h2>
              <Card className="flex flex-col sm:flex-row gap-6 p-6 border-white/5 bg-white/5">
                 <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border-2 border-white/10">
                    <Image 
                      src="/anuj-clone.png" 
                      alt="Anuj Kumar"
                      fill
                      className="object-cover"
                    />
                 </div>
                 <div>
                    <h3 className="text-xl font-bold text-white">Anuj Kumar</h3>
                    <p className="text-sm text-blue-400 mb-2">Ex-Adobe, Intuit | Ex-CTO Monet</p>
                    <p className="text-sm text-muted-foreground leading-relaxed mt-4">
                      From starting with basic programming concepts to leading engineering teams at top-tier companies like Adobe and Intuit, my journey has been driven by one core belief: great technology leaders are built through practical, hands-on learning.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                       <span className="inline-flex items-center rounded-full bg-white/5 px-2.5 py-0.5 text-xs font-medium text-white">
                         1000+ Engineers Mentored
                       </span>
                       <span className="inline-flex items-center rounded-full bg-white/5 px-2.5 py-0.5 text-xs font-medium text-white">
                         9+ Years Experience
                       </span>
                    </div>
                 </div>
              </Card>
            </div>
            
            {/* 4. Success Stories */}
            <div>
               <h2 className="text-2xl font-bold text-white mb-6">Success Stories</h2>
               <div className="grid gap-6 sm:grid-cols-2">
                  {REVIEWS.map((review, index) => (
                    <Card key={index} className="p-6 bg-transparent border-white/10 hover:border-white/20 transition-colors flex flex-col">
                       <div className="flex items-center gap-3 mb-4">
                          <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold ${review.color}`}>
                             {review.initial}
                          </div>
                          <div>
                             <p className="text-sm font-semibold text-white">{review.name}</p>
                             <p className="text-xs text-muted-foreground">{review.role}</p>
                          </div>
                       </div>
                       <div className="mb-3 flex text-yellow-500">
                          {[...Array(5)].map((_, i) => (
                            <svg key={i} className="h-4 w-4 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                          ))}
                       </div>
                       <p className="text-sm text-muted-foreground italic leading-relaxed">
                          "{review.text}"
                       </p>
                    </Card>
                  ))}
               </div>
            </div>

          </div>

          {/* --- RIGHT COLUMN (Sticky Layout) --- */}
          <div className="lg:col-span-1">
             <div className="sticky top-24 space-y-6">
                
                {/* 1. MAIN ENROLLMENT CARD */}
                <Card className="p-6 border-white/10 bg-[#0A0A0A] shadow-2xl shadow-black/50">
                   {/* Preview Image */}
                   <div className="relative mb-6 aspect-video w-full overflow-hidden rounded-lg bg-zinc-900 border border-white/5 group">
                      <Image 
                        src={courseImage} 
                        alt="Preview" 
                        fill 
                        className="object-cover opacity-80 group-hover:scale-105 transition-transform duration-500" 
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                         <div className="h-12 w-12 rounded-full bg-black/50 backdrop-blur-sm border border-white/20 flex items-center justify-center">
                            <svg className="h-5 w-5 text-white ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                         </div>
                      </div>
                      <div className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-xs text-white">Preview</div>
                   </div>

                   {/* Free Label */}
                   <div className="mb-6">
                      <div className="flex items-center gap-2">
                        <span className="text-3xl font-bold text-white">Free</span>
                        <span className="rounded-full bg-green-500/10 px-2 py-0.5 text-xs font-medium text-green-500">
                           Community Edition
                        </span>
                      </div>
                   </div>

                   {/* Action Button */}
                   <div className="mb-4">
                      {/* Only pass courseId if network call succeeded, otherwise buttons might fail too */}
                      <CourseDetailActions 
                        courseId={courseId} 
                        firstLessonId={firstLessonId} 
                      />
                   </div>
                   
                   {/* Features */}
                   <div className="space-y-4 border-t border-white/5 pt-6">
                      <h4 className="text-sm font-semibold text-white">This Course Includes:</h4>
                      <ul className="space-y-3">
                         {[
                           "No Pre-requisite Required",
                           `${totalHours > 0 ? totalHours : 'Self-paced'}+ hours Video Content`,
                           `${lessons.length}+ Practice Questions`,
                           "Community Access",
                           "Completion Certificate"
                         ].map((feat, i) => (
                           <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                              <svg className="h-5 w-5 shrink-0 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                              <span>{feat}</span>
                           </li>
                         ))}
                      </ul>
                   </div>
                </Card>

                {/* 2. CERTIFICATE PREVIEW CARD */}
                <Card className="p-6 border-white/10 bg-gradient-to-br from-white/5 to-white/[0.02]">
                   <h3 className="font-semibold text-white">Official Certificate</h3>
                   <p className="mt-2 text-sm text-muted-foreground">
                      Earn a verified certificate of completion to showcase your skills on LinkedIn.
                   </p>
                   {/* Certificate Visual Placeholder */}
                   <div className="mt-4 relative aspect-[4/3] w-full overflow-hidden rounded border border-white/10 bg-[#0f1115]">
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
                         <div className="mb-2 h-8 w-8 rounded-full bg-white/10 flex items-center justify-center">
                            <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                         </div>
                         <div className="h-2 w-1/2 bg-white/10 rounded mb-2"></div>
                         <div className="h-1.5 w-3/4 bg-white/5 rounded"></div>
                      </div>
                   </div>
                </Card>

                {/* 3. COMMUNITY CARD */}
                <Card className="p-6 border-blue-500/20 bg-blue-500/5 relative overflow-hidden group">
                   <div className="relative z-10">
                     <h3 className="font-semibold text-blue-400">Join the Community</h3>
                     <p className="mt-2 text-sm text-muted-foreground">
                        Stuck on a problem? Join 5,000+ engineers on our Discord server.
                     </p>
                     <button className="mt-4 w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 transition-colors">
                        Join Discord
                     </button>
                   </div>
                   {/* Background Decor */}
                   <div className="absolute -right-6 -bottom-6 h-24 w-24 rounded-full bg-blue-500/20 blur-2xl group-hover:bg-blue-500/30 transition-colors"></div>
                </Card>

             </div>
          </div>

        </div>
      </Container>
    </AppShell>
  );
}