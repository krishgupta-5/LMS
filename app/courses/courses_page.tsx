import AppShell from "@/components/ui/AppShell";
import Container from "@/components/ui/Container";
import Footer from "@/components/layout/Footer";
import { listPublishedCourses } from "@/services/courses.service";
import CourseFilterSystem from "@/components/course/CourseFilterSystem";

export const dynamic = "force-dynamic";

export default async function CoursesPage() {
  const rawCourses = await listPublishedCourses();

  // Serialize Firestore timestamps
  const courses = rawCourses.map((course: any) => ({
    ...course,
    createdAt: course.createdAt?.toDate
      ? course.createdAt.toDate().toISOString()
      : course.createdAt?.seconds
      ? new Date(course.createdAt.seconds * 1000).toISOString()
      : null,
    updatedAt: course.updatedAt?.toDate
      ? course.updatedAt.toDate().toISOString()
      : null,
  }));

  return (
    <AppShell>
      {/* BACKGROUND */}
      <div className="fixed top-0 left-0 right-0 h-full bg-[#02040a] -z-50" />
      <div className="fixed top-[-20%] left-1/2 -translate-x-1/2 h-[600px] w-[800px] bg-blue-600/10 blur-[150px] -z-40 pointer-events-none" />

      <Container className="pt-2 sm:pt-4 pb-20">
        
        {/* --- HERO SECTION --- */}
        <div className="flex flex-col items-center text-center gap-8 mb-24">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-900/10 px-4 py-1.5 text-xs font-bold text-blue-400 uppercase tracking-widest">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            Live • Guided • Outcome-focused
          </div>

          {/* Title */}
          <div className="space-y-2">
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black text-white tracking-tighter uppercase">
              BABUA{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
                COHORTS
              </span>
            </h1>
          </div>

          {/* Description */}
          <p className="text-xl text-gray-400 leading-relaxed max-w-2xl mx-auto">
            Guided learning experiences with structure, deadlines, and accountability.
            Learn together, build fast, and finish what you start.
          </p>
        </div>

        {/* COHORT GRID */}
        <CourseFilterSystem courses={courses} />
      </Container>

      <Footer />
    </AppShell>
  );
}
