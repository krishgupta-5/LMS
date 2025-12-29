import AppShell from "@/components/ui/AppShell";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import LessonActions from "@/components/course/LessonActions";
import { getCourseById } from "@/services/courses.service";
import { getLessonById, listPublishedLessonsByCourseId } from "@/services/lessons.service";

export const dynamic = "force-dynamic";

function getYouTubeEmbedUrl(rawUrl?: string) {
  if (!rawUrl) return null;

  try {
    const url = new URL(rawUrl);
    const host = url.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }

    if (host === "youtube.com" || host === "m.youtube.com") {
      if (url.pathname === "/watch") {
        const id = url.searchParams.get("v");
        return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
      }

      if (url.pathname.startsWith("/embed/")) {
        const id = url.pathname.split("/embed/")[1]?.split("/")[0];
        return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
      }
    }
  } catch {
    // ignore
  }

  return null;
}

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
                {getYouTubeEmbedUrl(lesson.youtubeUrl) ? (
                  <iframe
                    className="h-full w-full"
                    src={getYouTubeEmbedUrl(lesson.youtubeUrl) ?? undefined}
                    title={lesson.title ?? "Lesson video"}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                    Video unavailable
                  </div>
                )}
              </div>
            </Card>

            <Card className="mt-6 p-6">
              <p className="text-sm font-medium text-card-foreground">Practice</p>
              {lesson.questions && lesson.questions.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {lesson.questions.map((q, idx) => (
                    <a
                      key={`${q.leetcodeUrl ?? q.title ?? "question"}-${idx}`}
                      href={q.leetcodeUrl ?? "#"}
                      target="_blank"
                      rel="noreferrer"
                      className="block rounded-lg border border-border bg-background px-4 py-3 hover:bg-accent"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-card-foreground">
                            {q.title ?? "LeetCode Problem"}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {q.leetcodeId ? `LeetCode #${q.leetcodeId}` : null}
                          </p>
                        </div>
                        {q.difficulty ? (
                          <span className="shrink-0 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground">
                            {q.difficulty}
                          </span>
                        ) : null}
                      </div>
                    </a>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">No practice questions yet.</p>
              )}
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
