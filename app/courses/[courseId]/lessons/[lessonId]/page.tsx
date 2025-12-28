import AppShell from "@/components/ui/AppShell";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";

type LessonPageProps = {
  params: { courseId: string; lessonId: string };
};

export default function LessonPage({ params }: LessonPageProps) {
  return (
    <AppShell>
      <Container>
        <div className="mb-6">
          <a
            href={`/courses/${params.courseId}`}
            className="text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            Back to course
          </a>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <main className="lg:col-span-8">
            <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              Lesson
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Course: {params.courseId} • Lesson: {params.lessonId}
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

              <div className="mt-6 space-y-3">
                <Button>Mark complete</Button>
                <Button variant="secondary">Next lesson</Button>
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
