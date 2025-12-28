import AppShell from "@/components/ui/AppShell";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import PageHeader from "@/components/ui/PageHeader";

type CourseDetailPageProps = {
  params: { courseId: string };
};

export default function CourseDetailPage({ params }: CourseDetailPageProps) {
  return (
    <AppShell>
      <Container>
        <PageHeader
          title="Course"
          description={`Course ID: ${params.courseId}`}
          right={
            <Button variant="secondary" fullWidth={false}>
              Continue
            </Button>
          }
        />

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <section className="lg:col-span-8">
            <Card className="p-6">
              <p className="text-sm font-medium text-card-foreground">Overview</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                This section will hold the course summary, prerequisites, and learning
                outcomes.
              </p>

              <div className="mt-6 rounded-lg border border-border bg-muted/50 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Progress
                </p>
                <div className="mt-3 h-2 w-full rounded-full bg-muted">
                  <div className="h-2 w-0 rounded-full bg-primary" />
                </div>
                <p className="mt-2 text-sm text-muted-foreground">0/0 lessons completed</p>
              </div>
            </Card>

            <div className="mt-6">
              <p className="text-sm font-medium text-foreground">Lessons</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Lessons will be listed here with status.
              </p>

              <div className="mt-4 space-y-2">
                <a
                  href={`/courses/${params.courseId}/lessons/lesson-1`}
                  className="block"
                >
                  <div className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-3 hover:bg-accent">
                    <div>
                      <p className="text-sm font-medium text-card-foreground">Lesson</p>
                      <p className="mt-1 text-sm text-muted-foreground">Title and summary</p>
                    </div>
                    <span className="rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                      Pending
                    </span>
                  </div>
                </a>

                <div className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-card-foreground">Lesson</p>
                    <p className="mt-1 text-sm text-muted-foreground">Title and summary</p>
                  </div>
                  <span className="rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                    Completed
                  </span>
                </div>
              </div>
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
                  <dd className="mt-2 text-xl font-semibold text-foreground">—</dd>
                </div>
                <div className="rounded-lg border border-border bg-background p-4">
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Duration
                  </dt>
                  <dd className="mt-2 text-xl font-semibold text-foreground">—</dd>
                </div>
              </dl>
            </Card>

            <Card className="mt-6 p-6">
              <p className="text-sm font-medium text-card-foreground">Next lesson</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                The next recommended lesson will appear here.
              </p>
            </Card>
          </aside>
        </div>
      </Container>
    </AppShell>
  );
}
