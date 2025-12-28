import Container from "@/components/ui/Container";
import { ThemeToggle } from "./ThemeToggle";

type AppShellProps = {
  children: React.ReactNode;
};

export default function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur">
        <Container className="py-3">
          <div className="flex items-center justify-between">
            <a
              href="/"
              className="text-sm font-semibold tracking-tight text-foreground"
            >
              Babua LMS
            </a>
            <nav className="flex items-center gap-3">
              <a
                href="/protected/dashboard"
                className="rounded-md px-2 py-1 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              >
                Dashboard
              </a>
              <a
                href="/auth/login"
                className="rounded-md px-2 py-1 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              >
                Login
              </a>
              <ThemeToggle />
            </nav>
          </div>
        </Container>
      </header>
      <main className="py-10 sm:py-12">
        {children}
      </main>
    </div>
  );
}
