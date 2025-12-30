import AppShell from "@/components/ui/AppShell";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import Footer from "@/components/layout/Footer";
import Image from "next/image";
import { listPublishedCourses } from "@/services/courses.service";

export const dynamic = "force-dynamic";

export default async function CoursesPage() {
  const courses = await listPublishedCourses();

  return (
    <AppShell>
      {/* 1. BACKGROUND GLOWS */}
      <div className="fixed top-0 left-0 right-0 h-full bg-[#02040a] -z-50" />
      <div className="fixed top-[-20%] left-1/2 -translate-x-1/2 h-[600px] w-[800px] bg-blue-600/10 blur-[150px] -z-40 pointer-events-none" />

      <Container className="pt-20 sm:pt-32 pb-20">
        
        {/* --- HERO SECTION --- */}
        <div className="flex flex-col items-center text-center gap-8 mb-24">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-900/10 px-4 py-1.5 text-xs font-bold text-blue-400 uppercase tracking-widest">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </span>
              Structured Learning Paths
          </div>

          {/* Title - SINGLE LINE */}
          <div className="space-y-2">
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black text-white tracking-tighter uppercase">
              EXPLORE{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
                COHORTS
              </span>
            </h1>
          </div>

          {/* Description */}
          <p className="text-xl text-gray-400 leading-relaxed max-w-2xl mx-auto">
             Master modern tech stacks with our <span className="text-white font-medium">project-based curriculum</span>. From fundamentals to system design, we have got you covered.
          </p>

          {/* Visual Filters */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
            {["All Cohorts", "Full Stack", "DSA", "System Design"].map((filter, i) => (
              <button
                key={filter}
                className={`rounded-full border px-6 py-2.5 text-xs font-bold uppercase tracking-wider transition-all ${
                  i === 0
                    ? "border-white/20 bg-white text-black hover:bg-gray-200"
                    : "border-white/10 bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white hover:border-white/20"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* --- COURSE GRID --- */}
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 max-w-7xl mx-auto">
          {courses.length === 0 ? (
            <div className="col-span-full py-32 text-center border border-dashed border-white/10 rounded-3xl bg-white/[0.02]">
              <div className="mx-auto h-20 w-20 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-6">
                <svg className="h-8 w-8 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
              </div>
              <h3 className="text-xl font-bold text-white">No cohorts active</h3>
              <p className="text-gray-500 mt-2">New batches are starting soon.</p>
            </div>
          ) : (
            courses.map((course) => {
               const imageSrc = course.thumbnailUrl || "/course-placeholder.jpeg";

               return (
                <a key={course.id} href={`/courses/${course.id}`} className="group block h-full">
                    <Card className="relative h-full overflow-hidden border-white/10 bg-[#0A0A0A] p-0 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_0_40px_-10px_rgba(0,0,0,0.7)] hover:border-white/20">
                    
                    {/* Course Thumbnail */}
                    <div className="relative h-64 w-full overflow-hidden bg-gray-900 border-b border-white/5">
                        <Image
                            src={imageSrc}
                            alt={course.title ?? "Course Cover"}
                            fill
                            className="object-cover transition-transform duration-700 group-hover:scale-105 opacity-90 group-hover:opacity-100"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent opacity-60" />
                        
                        {/* Badge */}
                        <div className="absolute left-5 top-5">
                            <span className={`inline-flex items-center gap-1.5 rounded bg-black/50 backdrop-blur-md px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white border border-white/10`}>
                                <span className={`h-1.5 w-1.5 rounded-full ${
                                    course.difficulty === 'Beginner' ? 'bg-green-400' : 
                                    course.difficulty === 'Advanced' ? 'bg-red-400' : 
                                    'bg-blue-400'
                                }`}></span>
                                {course.difficulty || "All Levels"}
                            </span>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-8 pt-6">
                        <h3 className="text-2xl font-bold text-white group-hover:text-blue-400 transition-colors line-clamp-1">
                          {course.title ?? "Untitled Course"}
                        </h3>
                        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-gray-400">
                          {course.description ?? "Master the skills required to crack top product companies."}
                        </p>
                        
                        <div className="mt-8 flex items-center justify-between border-t border-white/5 pt-5">
                            <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                                <span>Self Paced</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs font-bold text-white group-hover:translate-x-1 transition-transform">
                                View Details
                                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                            </div>
                        </div>
                    </div>
                    </Card>
                </a>
               );
            })
          )}
        </div>
      </Container>
      <Footer />
    </AppShell>
  );
}