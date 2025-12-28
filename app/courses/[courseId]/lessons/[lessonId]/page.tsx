import AppShell from "@/components/ui/AppShell";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import LessonActions from "@/components/course/LessonActions";
import { getCourseById } from "@/services/courses.service";
import { getLessonById, listPublishedLessonsByCourseId } from "@/services/lessons.service";

type LessonPageProps = {
  params: Promise<{ courseId: string; lessonId: string }>;
};

export default async function LessonPage({ params }: LessonPageProps) {
  const { courseId, lessonId } = await params;

  const [courseRes, lessonRes, lessonsRes] = await Promise.allSettled([
    getCourseById(courseId),
    getLessonById(lessonId),
    listPublishedLessonsByCourseId(courseId),
  ]);

  const fetchError =
    courseRes.status === "rejected" ||
    lessonRes.status === "rejected" ||
    lessonsRes.status === "rejected";

  const course = courseRes.status === "fulfilled" ? courseRes.value : null;
  const lesson = lessonRes.status === "fulfilled" ? lessonRes.value : null;
  const lessons = lessonsRes.status === "fulfilled" ? lessonsRes.value : [];

  if (!course) {
    return (
      <AppShell>
        <Container>
          <div className="mb-6">
            <a href="/courses" className="text-sm font-medium text-muted-foreground hover:text-foreground">
              Back to courses
            </a>
          </div>
          <Card className="p-6">
            <p className="text-sm font-medium text-foreground">
              {fetchError ? "Unable to load lesson" : "Course not found"}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {fetchError
                ? "We couldn't reach Firestore. Please refresh and try again."
                : "This course does not exist."}
            </p>
          </Card>
        </Container>
      </AppShell>
    );
  }

  const isLessonInCourse = lessons.some((l) => l.id === lessonId);

  if (!lesson || !isLessonInCourse) {
    return (
      <AppShell>
        <Container>
          <div className="mb-6">
            <a
              href={`/courses/${courseId}`}
              className="text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Back to course
            </a>
          </div>

          <Card className="p-6">
            <p className="text-sm font-medium text-foreground">
              {fetchError ? "Unable to load lesson" : "Lesson not found"}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {fetchError
                ? "We couldn't reach Firestore. Please refresh and try again."
                : "This lesson does not exist or is not part of this course."}
            </p>
          </Card>
        </Container>
      </AppShell>
    );
  }

  const index = lessons.findIndex((l) => l.id === lessonId);
  const nextLessonId = index >= 0 ? lessons[index + 1]?.id ?? null : null;

  return (
    <AppShell>
      <Container>
        <div className="mb-6">
          <a
            href={`/courses/${courseId}`}
            className="text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            Back to course
          </a>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <main className="lg:col-span-8">
            <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              {lesson.title ?? "Lesson"}
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {course.title ?? "Course"}
            </p>

            <Card className="mt-6 overflow-hidden">
              <div className="border-b border-border bg-muted px-4 py-3">
                <p className="text-sm font-medium text-foreground">Video</p>
              </div>
              <div className="aspect-video bg-background">
                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                  Video placeholder
                </div>
              </div>
            </Card>

            <Card className="mt-6 p-6">
              <p className="text-sm font-medium text-card-foreground">Notes</p>
              <div className="mt-3 space-y-3 text-sm leading-7 text-muted-foreground">
                <p>
                  This is a reading-focused layout with an optimal line length.
                  The lesson content will be rendered here.
                </p>
                <p className="text-muted-foreground">
                  Keep sections short, use clear headings, and avoid noise.
                </p>
              </div>
            </Card>
          </main>

          <aside className="lg:col-span-4">
            <Card className="p-6">
              <p className="text-sm font-medium text-card-foreground">Lesson actions</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Mark completion and navigate.
              </p>

              <div className="mt-6">
                <LessonActions
                  courseId={courseId}
                  lessonId={lessonId}
                  nextLessonId={nextLessonId}
                />
              </div>
            </Card>

            <Card className="mt-6 p-6">
              <p className="text-sm font-medium text-card-foreground">Lesson outline</p>
              <div className="mt-4 space-y-2">
                <div className="rounded-md border border-border bg-background px-3 py-2 text-sm text-muted-foreground">
                  Section 1
                </div>
                <div className="rounded-md border border-border bg-background px-3 py-2 text-sm text-muted-foreground">
                  Section 2
                </div>
                <div className="rounded-md border border-border bg-background px-3 py-2 text-sm text-muted-foreground">
                  Section 3
                </div>
              </div>
            </Card>
          </aside>
        </div>
      </Container>
    </AppShell>
  );
}
