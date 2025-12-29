import AppShell from "@/components/ui/AppShell";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import Image from "next/image";

export default function LandingPage() {
  return (
    <AppShell>
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <section className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-foreground" />
              Trusted by builders who learn daily
            </div>

            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
              Consistent learning,
              <br />
              <span className="text-muted-foreground">real skills.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              A focused LMS for DSA patterns and practical CS fundamentals. Learn in small steps,
              practice with curated questions, and track progress when you log in.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a href="/courses" className="sm:w-auto">
                <Button fullWidth={false} size="md">
                  Browse courses
                </Button>
              </a>
              <a href="/auth/login" className="sm:w-auto">
                <Button variant="secondary" fullWidth={false} size="md">
                  Login
                </Button>
              </a>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              <Card className="p-5">
                <p className="text-sm font-medium text-card-foreground">Pattern-first curriculum</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Modules designed around repeatable problem-solving frameworks.
                </p>
              </Card>
              <Card className="p-5">
                <p className="text-sm font-medium text-card-foreground">Practice that sticks</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Each lesson can include LeetCode questions and clear next steps.
                </p>
              </Card>
            </div>
          </section>

          <aside className="lg:col-span-5">
            <Card className="p-6">
              <p className="text-sm font-medium text-card-foreground">Hero</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                A quick visual preview of the instructor.
              </p>

              <div className="mt-5 overflow-hidden rounded-xl border border-border bg-muted/30">
                <div className="relative aspect-[16/10] w-full">
                  <Image
                    src="/anuj-clone.png"
                    alt="Hero image"
                    fill
                    priority
                    className="object-contain"
                  />
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-border bg-background/60 p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Modules
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Structured learning paths
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-background/60 p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Progress
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Save completion & streaks
                  </p>
                </div>
              </div>
            </Card>
          </aside>
        </div>

        <div className="mt-14">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="text-sm font-medium text-foreground">Why Babua LMS</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                A simple, modern learning experience—no noise.
              </p>
            </div>
            <a
              href="/courses"
              className="text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              See courses
            </a>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            <Card className="p-6">
              <p className="text-sm font-medium text-card-foreground">Stay consistent</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Bite-sized lessons you can finish even on busy days.
              </p>
            </Card>
            <Card className="p-6">
              <p className="text-sm font-medium text-card-foreground">Real-world prep</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Patterns that map directly to interview problem sets.
              </p>
            </Card>
            <Card className="p-6">
              <p className="text-sm font-medium text-card-foreground">Focused UI</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Clean navigation and a theme that stays consistent across pages.
              </p>
            </Card>
          </div>
        </div>
      </Container>
    </AppShell>
  );
}
