import AppShell from "@/components/ui/AppShell";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import PageHeader from "@/components/ui/PageHeader";
import CourseDetailActions from "@/components/course/CourseDetailActions";
import LessonLink from "@/components/course/LessonLink";
import { getCourseById } from "@/services/courses.service";
import { listLessonsByCourseId, listPublishedLessonsByCourseId } from "@/services/lessons.service";
import { listPublishedModulesByCourseId } from "@/services/modules.service";
import Image from "next/image";

export const dynamic = "force-dynamic";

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

  let firstLessonId: string | null = null;
  for (const module of modules) {
    const moduleLessons = lessons
      .filter((lesson) => lesson.moduleId === module.id)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    if (moduleLessons.length > 0) {
      firstLessonId = moduleLessons[0]?.id ?? null;
      break;
    }
  }

  if (!firstLessonId) {
    firstLessonId = lessons[0]?.id ?? null;
  }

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
              <p className="text-sm font-medium text-foreground">Modules</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Browse modules and jump to any lesson.
              </p>

              {lessonsFetchError || modulesFetchError ? (
                <div className="mt-4 rounded-lg border border-dashed border-border bg-background p-6">
                  <p className="text-sm font-medium text-foreground">Unable to load modules</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    We couldn't reach Firestore (often Code 14 UNAVAILABLE / ETIMEDOUT, or a missing
                    index). Refresh and try again.
                  </p>
                </div>
              ) : modules.length === 0 ? (
                <div className="mt-4 rounded-lg border border-dashed border-border bg-background p-6">
                  <p className="text-sm font-medium text-foreground">No published modules</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    No modules were found for this course yet. Publish modules by setting{" "}
                    <span className="font-medium">isPublished</span> to{" "}
                    <span className="font-medium">true</span>.
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-4">
                  {modules.map((module) => {
                    const moduleLessons = lessons
                      .filter((lesson) => lesson.moduleId === module.id)
                      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

                    return (
                      <div
                        key={module.id}
                        className="rounded-lg border border-border bg-card p-4"
                      >
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-card-foreground">
                            {module.order ?? ""}
                            {module.order ? ". " : ""}
                            {module.title ?? "Module"}
                          </p>
                          <span className="text-xs text-muted-foreground">
                            {moduleLessons.length} lesson(s)
                          </span>
                        </div>

                        {moduleLessons.length === 0 ? (
                          <p className="mt-2 text-sm text-muted-foreground">No lessons yet</p>
                        ) : (
                          <div className="mt-3 space-y-2">
                            {moduleLessons.map((lesson, idx) => (
                              <LessonLink
                                key={lesson.id}
                                href={`/courses/${courseId}/lessons/${lesson.id}`}
                                className="block"
                              >
                                <div className="flex items-center justify-between rounded-lg border border-border bg-background px-4 py-3 hover:bg-accent">
                                  <div className="flex items-center gap-4">
                                    {lesson.thumbnailUrl ? (
                                      <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-md border border-border bg-muted/30">
                                        <Image
                                          src={lesson.thumbnailUrl}
                                          alt={`${lesson.title ?? "Lesson"} thumbnail`}
                                          fill
                                          className="object-cover"
                                        />
                                      </div>
                                    ) : (
                                      <div className="h-14 w-20 shrink-0 rounded-md border border-border bg-muted/30" />
                                    )}

                                    <div>
                                      <p className="text-sm font-medium text-card-foreground">
                                        {idx + 1}. {lesson.title ?? "Lesson"}
                                      </p>
                                      <p className="mt-1 text-sm text-muted-foreground">
                                        {lesson.description ?? ""}
                                      </p>
                                    </div>
                                  </div>
                                  <span className="rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground">
                                    Free
                                  </span>
                                </div>
                              </LessonLink>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {allLessons.length > 0 &&
                  lessons.length === 0 &&
                  allLessons.some((lesson) => lesson.isPublished === false) ? (
                    <div className="rounded-lg border border-dashed border-border bg-background p-6">
                      <p className="text-sm font-medium text-foreground">No published lessons</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Found {allLessons.length} lesson(s) linked to this course, but none are
                        published. Set <span className="font-medium">isPublished</span> to{" "}
                        <span className="font-medium">true</span> on lesson documents.
                      </p>
                    </div>
                  ) : null}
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
