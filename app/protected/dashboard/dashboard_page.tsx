"use client";

import { useAuthGuard } from "@/lib/useAuthGuard";
import { logout } from "@/lib/auth";
import Button from "@/components/ui/Button";
import AppShell from "@/components/ui/AppShell";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import PageHeader from "@/components/ui/PageHeader";

export default function DashboardPage() {
  const user = useAuthGuard();

  if (!user) return null;

  return (
    <AppShell>
      <Container>
        <PageHeader
          title="Dashboard"
          description={`Signed in as ${user.email ?? ""}`}
          right={
            <div className="w-full sm:w-auto">
              <Button onClick={logout} variant="secondary" fullWidth={false}>
                Logout
              </Button>
            </div>
          }
        />

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <section className="lg:col-span-7">
            <Card className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-card-foreground">Continue learning</p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    Your next lesson will show up here once courses are added.
                  </p>
                </div>
                <span className="rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                  Coming soon
                </span>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-border bg-background p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Course
                  </p>
                  <p className="mt-2 text-sm font-medium text-foreground">—</p>
                  <p className="mt-1 text-sm text-muted-foreground">Lesson: —</p>
                </div>
                <div className="rounded-lg border border-border bg-background p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Progress
                  </p>
                  <p className="mt-2 text-sm font-medium text-foreground">—%</p>
                  <div className="mt-3 h-2 w-full rounded-full bg-muted">
                    <div className="h-2 w-1/4 rounded-full bg-primary" />
                  </div>
                </div>
              </div>
            </Card>

            <div className="mt-6">
              <p className="text-sm font-medium text-foreground">Your courses</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Course cards will appear here.
              </p>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Card className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-card-foreground">DSA Fundamentals</p>
                      <p className="mt-1 text-sm text-muted-foreground">Patterns, complexity, practice</p>
                    </div>
                    <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
                      0/0
                    </span>
                  </div>
                  <div className="mt-4 h-2 w-full rounded-full bg-muted">
                    <div className="h-2 w-0 rounded-full bg-primary" />
                  </div>
                </Card>
                <Card className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-card-foreground">System Design</p>
                      <p className="mt-1 text-sm text-muted-foreground">Tradeoffs and architecture</p>
                    </div>
                    <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
                      0/0
                    </span>
                  </div>
                  <div className="mt-4 h-2 w-full rounded-full bg-muted">
                    <div className="h-2 w-0 rounded-full bg-primary" />
                  </div>
                </Card>
              </div>
            </div>
          </section>

          <aside className="lg:col-span-5">
            <Card className="p-6">
              <p className="text-sm font-medium text-card-foreground">Progress overview</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                A quick snapshot of your learning.
              </p>

              <dl className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-lg border border-border bg-background p-4">
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Lessons done
                  </dt>
                  <dd className="mt-2 text-xl font-semibold text-foreground">—</dd>
                </div>
                <div className="rounded-lg border border-border bg-background p-4">
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Streak
                  </dt>
                  <dd className="mt-2 text-xl font-semibold text-foreground">—</dd>
                </div>
                <div className="rounded-lg border border-border bg-background p-4">
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Time spent
                  </dt>
                  <dd className="mt-2 text-xl font-semibold text-foreground">—</dd>
                </div>
                <div className="rounded-lg border border-border bg-background p-4">
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Next review
                  </dt>
                  <dd className="mt-2 text-xl font-semibold text-foreground">—</dd>
                </div>
              </dl>
            </Card>

            <Card className="mt-6 p-6">
              <p className="text-sm font-medium text-card-foreground">Quick links</p>
              <div className="mt-4 grid gap-2">
                <a
                  href="/courses"
                  className="rounded-md border border-border bg-background px-3 py-2 text-sm text-muted-foreground hover:bg-accent"
                >
                  Browse courses
                </a>
                <a
                  href="/auth/login"
                  className="rounded-md border border-border bg-background px-3 py-2 text-sm text-muted-foreground hover:bg-accent"
                >
                  Account
                </a>
              </div>
            </Card>
          </aside>
        </div>
      </Container>
    </AppShell>
  );
}
