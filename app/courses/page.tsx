import AppShell from "@/components/ui/AppShell";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import PageHeader from "@/components/ui/PageHeader";

export default function CoursesPage() {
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
                Courses will appear here once they’re added.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-dashed border-border bg-background p-5">
                  <p className="text-sm font-medium text-foreground">Course card</p>
                  <p className="mt-1 text-sm text-muted-foreground">Title, modules, and progress</p>
                  <div className="mt-4 h-2 w-full rounded-full bg-muted" />
                </div>
                <div className="rounded-lg border border-dashed border-border bg-background p-5">
                  <p className="text-sm font-medium text-foreground">Course card</p>
                  <p className="mt-1 text-sm text-muted-foreground">Title, modules, and progress</p>
                  <div className="mt-4 h-2 w-full rounded-full bg-muted" />
                </div>
              </div>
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
