import AppShell from "@/components/ui/AppShell";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";

export default function LandingPage() {
  return (
    <AppShell>
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <section className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-foreground" />
              Practical curriculum for engineers
            </div>

            <h1 className="mt-6 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Learn Computer Science.
              <br />
              <span className="text-muted-foreground">The right way.</span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              Babua LMS is structured learning for DSA, System Design, and core CS
              fundamentals.
              <span className="text-foreground"> No certificates.</span>
              <span className="text-foreground"> No paywalls.</span>
              <span className="text-foreground"> Just skills.</span>
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a href="/auth/signup" className="sm:w-auto">
                <Button fullWidth={false} size="md">
                  Start learning
                </Button>
              </a>
              <a
                href="/auth/login"
                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent"
              >
                Already have an account?
              </a>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              <Card className="p-5">
                <p className="text-sm font-medium text-card-foreground">DSA + Patterns</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Clear progression. Strong fundamentals. Interview-relevant.
                </p>
              </Card>
              <Card className="p-5">
                <p className="text-sm font-medium text-card-foreground">System Design</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Practical tradeoffs and real-world architecture.
                </p>
              </Card>
            </div>
          </section>

          <aside className="lg:col-span-5">
            <Card className="p-6">
              <p className="text-sm font-medium text-card-foreground">What you get</p>
              <div className="mt-4 space-y-3">
                <div className="flex gap-3">
                  <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-foreground" />
                  <p className="text-sm leading-6 text-muted-foreground">
                    A calm, structured curriculum designed for consistency.
                  </p>
                </div>
                <div className="flex gap-3">
                  <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-foreground" />
                  <p className="text-sm leading-6 text-muted-foreground">
                    Lesson-focused learning with space for notes and revision.
                  </p>
                </div>
                <div className="flex gap-3">
                  <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-foreground" />
                  <p className="text-sm leading-6 text-muted-foreground">
                    No distractions—built for daily use.
                  </p>
                </div>
              </div>

              <div className="mt-6 rounded-lg border border-border bg-muted/50 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Next up
                </p>
                <p className="mt-2 text-sm font-medium text-foreground">
                  Continue learning (coming inside dashboard)
                </p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Once you log in, you’ll see your progress and next lesson.
                </p>
              </div>
            </Card>
          </aside>
        </div>
      </Container>
    </AppShell>
  );
}
