import AppShell from "@/components/ui/AppShell";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import PageHeader from "@/components/ui/PageHeader";
import CourseDetailActions from "@/components/course/CourseDetailActions";
import { getCourseById } from "@/services/courses.service";
import { listLessonsByCourseId, listPublishedLessonsByCourseId } from "@/services/lessons.service";
import { listPublishedModulesByCourseId } from "@/services/modules.service";

type CourseDetailPageProps = {
  params: Promise<{ courseId: string }>;
};

export default async function CourseDetailPage({ params }: CourseDetailPageProps) {
  const { courseId } = await params;

  const [courseRes, lessonsRes, allLessonsRes, modulesRes] = await Promise.allSettled([
    getCourseById(courseId),
    listPublishedLessonsByCourseId(courseId),
    listLessonsByCourseId(courseId),
    listPublishedModulesByCourseId(courseId),
  ]);

  const lessonsFetchError =
    lessonsRes.status === "rejected" || allLessonsRes.status === "rejected";
  const modulesFetchError = modulesRes.status === "rejected";

  const fetchError =
    courseRes.status === "rejected" ||
    lessonsRes.status === "rejected" ||
    allLessonsRes.status === "rejected" ||
    modulesRes.status === "rejected";

  const course = courseRes.status === "fulfilled" ? courseRes.value : null;
  const lessons = lessonsRes.status === "fulfilled" ? lessonsRes.value : [];
  const allLessons = allLessonsRes.status === "fulfilled" ? allLessonsRes.value : [];
  const modules = modulesRes.status === "fulfilled" ? modulesRes.value : [];

  if (!course) {
    return (
      <AppShell>
        <Container>
          <PageHeader
            title={fetchError ? "Unable to load course" : "Course not found"}
            description={
              fetchError
                ? "We couldn't reach Firestore. Please check your connection and try again."
                : "This course does not exist."
            }
          />
          <Card className="mt-6 p-6">
            {fetchError ? (
              <p className="text-sm text-muted-foreground">
                Firestore request failed (often Code 14 UNAVAILABLE / ETIMEDOUT). Refresh and try
                again.
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                If you believe this is a mistake, check the course ID or publish the course in
                Firestore.
              </p>
            )}
          </Card>
        </Container>
      </AppShell>
    );
  }

  const firstLessonId = lessons[0]?.id ?? null;

  return (
    <AppShell>
      <Container>
        <PageHeader
          title={course.title ?? "Course"}
          description={course.description ?? ""}
          right={<CourseDetailActions courseId={courseId} firstLessonId={firstLessonId} />}
        />

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <section className="lg:col-span-8">
            <Card className="p-6">
              <p className="text-sm font-medium text-card-foreground">Overview</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {course.description ?? "This course is ready to start. Lessons are listed below."}
              </p>

              <div className="mt-6 rounded-lg border border-border bg-muted/50 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Access
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  You can browse lessons without an account. Login to track progress.
                </p>
              </div>
            </Card>

            <div className="mt-6">
              <p className="text-sm font-medium text-foreground">Lessons</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Start from lesson 1 or jump to any lesson.
              </p>

              {lessonsFetchError ? (
                <div className="mt-4 rounded-lg border border-dashed border-border bg-background p-6">
                  <p className="text-sm font-medium text-foreground">Unable to load lessons</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    We couldn't reach Firestore (often Code 14 UNAVAILABLE / ETIMEDOUT, or a missing
                    index). Refresh and try again.
                  </p>
                </div>
              ) : lessons.length === 0 ? (
                <div className="mt-4 rounded-lg border border-dashed border-border bg-background p-6">
                  <p className="text-sm font-medium text-foreground">No published lessons</p>
                  {allLessons.length === 0 ? (
                    <p className="mt-1 text-sm text-muted-foreground">
                      No lessons were found for this course yet. Lessons can be linked either by
                      setting <span className="font-medium">courseId</span> on lesson documents, or
                      by setting <span className="font-medium">moduleId</span> to one of this
                      course's modules.
                    </p>
                  ) : (
                    <p className="mt-1 text-sm text-muted-foreground">
                      Found {allLessons.length} lesson(s) for this course, but none are published.
                      Set <span className="font-medium">isPublished</span> to{" "}
                      <span className="font-medium">true</span> on those lesson documents.
                    </p>
                  )}
                  <div className="mt-3 rounded-md border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
                    Lesson visibility rules: <span className="font-medium">isPublished</span> is
                    treated as published unless it is explicitly set to{" "}
                    <span className="font-medium">false</span>. Linking: lessons can match this
                    course by <span className="font-medium">courseId</span> =={" "}
                    <span className="font-medium">{courseId}</span> or by
                    <span className="font-medium"> moduleId</span> in this course's modules.
                  </div>
                </div>
              ) : (
                <div className="mt-4 space-y-2">
                  {lessons.map((lesson, idx) => (
                    <a
                      key={lesson.id}
                      href={`/courses/${courseId}/lessons/${lesson.id}`}
                      className="block"
                    >
                      <div className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-3 hover:bg-accent">
                        <div>
                          <p className="text-sm font-medium text-card-foreground">
                            {idx + 1}. {lesson.title ?? "Lesson"}
                          </p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {lesson.description ?? ""}
                          </p>
                        </div>
                        <span className="rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground">
                          Free
                        </span>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </section>

          <aside className="lg:col-span-4">
            <Card className="p-6">
              <p className="text-sm font-medium text-card-foreground">Course structure</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Modules, estimated time, and resources.
              </p>

              <dl className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-lg border border-border bg-background p-4">
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Lessons
                  </dt>
                  <dd className="mt-2 text-xl font-semibold text-foreground">
                    {lessonsFetchError ? "—" : lessons.length}
                  </dd>
                </div>
                <div className="rounded-lg border border-border bg-background p-4">
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Modules
                  </dt>
                  <dd className="mt-2 text-xl font-semibold text-foreground">
                    {modulesFetchError ? "—" : modules.length}
                  </dd>
                </div>
              </dl>
            </Card>

            <Card className="mt-6 p-6">
              <p className="text-sm font-medium text-card-foreground">Difficulty</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {course.difficulty ? course.difficulty : "Not specified"}
              </p>
            </Card>
          </aside>
        </div>
      </Container>
    </AppShell>
  );
}
