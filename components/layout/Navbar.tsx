"use client";

import { useState } from "react";
import { useAuth } from "@/components/layout/AuthProvider";
import { logout } from "@/lib/auth";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import Link from "next/link";

function NavItem({
  href,
  children,
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground"
    >
      {children}
    </Link>
  );
}

export default function Navbar() {
  const user = useAuth();
  const authLoading = user === undefined;
  const [open, setOpen] = useState(false);

  function handleNav() {
    setOpen(false);
  }

  async function handleLogout() {
    await logout();
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur">
      <Container className="py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-4">
            <Link href="/" className="text-sm font-semibold tracking-tight text-foreground">
              Babua LMS
            </Link>

            <nav className="hidden items-center gap-1 sm:flex">
              <NavItem href="/courses">Courses</NavItem>
              <span
                className="rounded-md px-2 py-1.5 text-sm text-muted-foreground/60"
                aria-disabled="true"
                title="Community is coming soon"
              >
                Community
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <nav className="hidden items-center gap-1 sm:flex">
              {authLoading || user === null ? (
                <>
                  <NavItem href="/auth/login">Login</NavItem>
                  <Link
                    href="/auth/signup"
                    className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                  >
                    Sign up
                  </Link>
                </>
              ) : (
                <>
                  <NavItem href="/protected/dashboard">Dashboard</NavItem>
                  <Button variant="secondary" fullWidth={false} onClick={handleLogout}>
                    Logout
                  </Button>
                </>
              )}
            </nav>

            <ThemeToggle />

            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground sm:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-5 w-5"
                >
                  <path d="M18 6 6 18" />
                  <path d="M6 6l12 12" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-5 w-5"
                >
                  <path d="M4 6h16" />
                  <path d="M4 12h16" />
                  <path d="M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </Container>

      {open ? (
        <div className="border-t border-border bg-background sm:hidden">
          <Container className="py-3">
            <div className="flex flex-col gap-1">
              <NavItem href="/courses" onClick={handleNav}>
                Courses
              </NavItem>
              <span
                className="rounded-md px-2 py-1.5 text-sm text-muted-foreground/60"
                aria-disabled="true"
              >
                Community
              </span>

              <div className="my-2 h-px bg-border" />

              {authLoading || user === null ? (
                <>
                  <NavItem href="/auth/login" onClick={handleNav}>
                    Login
                  </NavItem>
                  <Link
                    href="/auth/signup"
                    onClick={handleNav}
                    className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                  >
                    Sign up
                  </Link>
                </>
              ) : (
                <>
                  <NavItem href="/protected/dashboard" onClick={handleNav}>
                    Dashboard
                  </NavItem>
                  <Button
                    variant="secondary"
                    fullWidth={true}
                    onClick={handleLogout}
                    className="justify-start"
                  >
                    Logout
                  </Button>
                </>
              )}
            </div>
          </Container>
        </div>
      ) : null}
    </header>
  );
}