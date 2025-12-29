import AppShell from "@/components/ui/AppShell";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import PageHeader from "@/components/ui/PageHeader";
import { listPublishedCourses } from "@/services/courses.service";

export const dynamic = "force-dynamic";

export default async function CoursesPage() {
  const courses = await listPublishedCourses();

  return (
    <AppShell>
      <Container>
        <PageHeader
          title="Courses"
          description="Browse available learning paths."
        />

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <section className="lg:col-span-8">
            <Card className="p-6">
              <p className="text-sm font-medium text-card-foreground">All courses</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Free courses you can start right away.
              </p>

              {courses.length === 0 ? (
                <div className="mt-6 rounded-lg border border-dashed border-border bg-background p-6">
                  <p className="text-sm font-medium text-foreground">No published courses yet</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    When you publish a course in Firestore (isPublished=true), it will appear
                    here.
                  </p>
                </div>
              ) : (
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {courses.map((course) => (
                    <a key={course.id} href={`/courses/${course.id}`} className="block">
                      <div className="group rounded-lg border border-border bg-card p-5 hover:bg-accent">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-medium text-card-foreground group-hover:text-accent-foreground">
                              {course.title ?? "Untitled course"}
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground group-hover:text-accent-foreground/80">
                              {course.description ?? ""}
                            </p>
                          </div>

                          <span className="shrink-0 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground">
                            Free
                          </span>
                        </div>

                        <div className="mt-4 flex items-center gap-2">
                          {course.difficulty ? (
                            <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
                              {course.difficulty}
                            </span>
                          ) : null}
                          <span className="text-xs text-muted-foreground">
                            View course
                          </span>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </Card>
          </section>

          <aside className="lg:col-span-4">
            <Card className="p-6">
              <p className="text-sm font-medium text-card-foreground">Filters</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Difficulty, topic, and status filters will live here.
              </p>
              <div className="mt-6 space-y-2">
                <div className="h-10 rounded-md border border-dashed border-border bg-background" />
                <div className="h-10 rounded-md border border-dashed border-border bg-background" />
                <div className="h-10 rounded-md border border-dashed border-border bg-background" />
              </div>
            </Card>
          </aside>
        </div>
      </Container>
    </AppShell>
  );
}
