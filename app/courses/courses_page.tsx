import AppShell from "@/components/ui/AppShell";
import Button from "@/components/ui/Button";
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
      <Container className="pt-8 sm:pt-12">
        
        {/* --- HEADER SECTION --- */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Explore Courses
            </h1>
            <p className="mt-2 text-muted-foreground">
              Premium, pattern-based learning paths for engineering excellence.
            </p>
          </div>
          
          {/* Visual Filters (Mock Functionality) */}
          <div className="flex flex-wrap gap-2">
            {["All Courses", "DSA", "System Design", "Web Dev"].map((filter, i) => (
              <button
                key={filter}
                className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-all ${
                  i === 0
                    ? "border-primary/50 bg-primary/10 text-primary"
                    : "border-white/5 bg-white/5 text-muted-foreground hover:bg-white/10 hover:text-white"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* --- COURSE GRID --- */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.length === 0 ? (
            <div className="col-span-full py-20 text-center">
              <div className="mx-auto h-16 w-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                <svg className="h-8 w-8 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
              </div>
              <h3 className="mt-4 text-lg font-semibold text-white">No courses published yet</h3>
              <p className="text-muted-foreground">Check back soon for new content.</p>
            </div>
          ) : (
            courses.map((course) => (
              <a key={course.id} href={`/courses/${course.id}`} className="group block h-full">
                <Card className="relative h-full overflow-hidden border-white/5 bg-white/5 p-0 transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-[0_0_30px_-10px_rgba(249,115,22,0.3)]">
                  
                  {/* Course Thumbnail */}
                  <div className="relative h-48 w-full overflow-hidden bg-gradient-to-br from-gray-900 to-black">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent opacity-50" />
                    
                    {/* Badge */}
                    <div className="absolute left-4 top-4">
                      <span className={`rounded px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md ${
                        course.difficulty === 'Beginner' ? 'bg-green-500/20 border border-green-500/30' : 
                        course.difficulty === 'Advanced' ? 'bg-red-500/20 border border-red-500/30' : 
                        'bg-blue-500/20 border border-blue-500/30'
                      }`}>
                        {course.difficulty || "All Levels"}
                      </span>
                    </div>

                    {/* Course Image - Use placeholder for DSA course */}
                    <div className="relative h-full w-full">
                      {course.id === 'dsa' ? (
                        <Image
                          src="/course-placeholder.jpeg"
                          alt={course.title ?? "Course Cover"}
                          fill
                          className="object-cover"
                          priority
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <h3 className="text-4xl font-black tracking-tighter text-white/5 group-hover:scale-110 transition-transform duration-500">
                            {course.title?.substring(0, 3).toUpperCase() ?? "LMS"}
                          </h3>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-white group-hover:text-primary transition-colors">
                      {course.title ?? "Untitled Course"}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                      {course.description ?? "No description available."}
                    </p>
                    
                    <div className="mt-6 flex items-center justify-between border-t border-white/5 pt-4">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                        <span>Modules included</span>
                      </div>
                      <span className="text-xs font-semibold text-primary group-hover:translate-x-1 transition-transform">
                        Start Now →
                      </span>
                    </div>
                  </div>
                </Card>
              </a>
            ))
          )}
        </div>
      </Container>
      <Footer />
    </AppShell>
  );
}