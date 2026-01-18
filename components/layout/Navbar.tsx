"use client";

import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/components/layout/AuthProvider";
import Container from "@/components/ui/Container";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import Link from "next/link";
import { GraduationCap } from "lucide-react";

// Reusable Menu Item Component
function MenuItem({
  href,
  onClick,
  children,
  icon,
  className,
}: {
  href: string;
  onClick?: () => void;
  children: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-all hover:bg-white/5 ${className || "text-muted-foreground hover:text-white"}`}
    >
      {/* Only apply opacity if it's NOT a custom colored item */}
      {icon && (
        <span className={className ? "" : "text-muted-foreground/70"}>
          {icon}
        </span>
      )}
      {children}
    </Link>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const authLoading = user === undefined;
  const [isOpen, setIsOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (!isOpen) return;
      const target = event.target as Node;
      if (
        (menuRef.current && menuRef.current.contains(target)) ||
        (buttonRef.current && buttonRef.current.contains(target))
      ) {
        return;
      }
      setIsOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  async function handleLogout() {
    await logout();
    setIsOpen(false);
    // Redirect to login page after logout
    window.location.href = "/auth/login";
  }

  return (
    // ✅ CHANGED: Decreased opacity to /30 and increased blur to xl for "Glass" effect
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#02040a]/30 backdrop-blur-xl border-b border-white/5 transition-all">
      <Container className="relative py-3 max-w-6xl">
        <div className="flex items-center justify-between">
          {/* --- LEFT: LOGO --- */}
          <Link
            href="/"
            className="flex items-center gap-2 text-xl font-bold tracking-tight text-white hover:opacity-90 transition-opacity"
            onClick={() => setIsOpen(false)}
          >
            <div className="h-10 w-10 rounded-full bg-zinc-800 flex items-center justify-center">
              <GraduationCap className="h-6 w-6 text-red-500" />
            </div>
            Babua <span className="text-red-500">LMS</span>
          </Link>

          {/* --- RIGHT: ACTIONS --- */}
          <div className="flex items-center gap-4">
            {/* Menu Trigger Button */}
            <button
              ref={buttonRef}
              onClick={() => setIsOpen(!isOpen)}
              className="group relative z-50 flex h-10 w-10 items-center justify-center text-white transition-all hover:scale-105 active:scale-95 focus:outline-none"
              aria-label="Toggle Menu"
            >
              {isOpen ? (
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              ) : (
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16m-7 6h7"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* --- FLOATING MENU --- */}
        <div
          ref={menuRef}
          className={`
            /* ✅ CHANGED: Lowered opacity to /80 for glass effect on menu too */
            absolute top-16 z-40 origin-top rounded-xl border border-white/10 bg-[#0A0A0A]/80 p-2 shadow-2xl shadow-black/50 backdrop-blur-2xl transition-all duration-200 ease-in-out
            
            /* MOBILE STYLES */
            left-1/2 w-[90vw] max-w-sm -translate-x-1/2
            
            /* DESKTOP STYLES */
            md:left-auto md:right-0 md:w-64 md:translate-x-0

            ${isOpen ? "scale-100 opacity-100 visible translate-y-0" : "scale-95 opacity-0 invisible -translate-y-2"}
          `}
        >
          <div className="flex flex-col gap-1">
            <MenuItem
              href="/courses"
              onClick={() => setIsOpen(false)}
              icon={
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              }
            >
              Courses
            </MenuItem>

            <MenuItem
              href="/practice"
              onClick={() => setIsOpen(false)}
              icon={
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
            >
              Practice
            </MenuItem>

            <MenuItem
              href="/bpl"
              onClick={() => setIsOpen(false)}
              icon={
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              }
            >
              About BPL
            </MenuItem>

            <MenuItem
              href="/community"
              onClick={() => setIsOpen(false)}
              icon={
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              }
            >
              Community
            </MenuItem>

            {/* Star SVG Icon */}
            <MenuItem
              href="/plus"
              onClick={() => setIsOpen(false)}
              icon={
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                  />
                </svg>
              }
            >
              Babua Plus
            </MenuItem>

            <div className="my-1 h-px bg-white/10" />

            {/* Auth Links */}
            {authLoading ? (
              <div className="px-4 py-2 text-sm text-muted-foreground">
                Loading...
              </div>
            ) : user === null ? (
              <>
                <MenuItem
                  href="/auth/login"
                  onClick={() => setIsOpen(false)}
                  icon={
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                    </svg>
                  }
                >
                  Login
                </MenuItem>
                <Link
                  href="/auth/signup"
                  onClick={() => setIsOpen(false)}
                  className="mt-2 block w-full rounded-md bg-white px-3 py-2 text-center text-sm font-bold text-black hover:bg-white/90"
                >
                  Sign Up Free
                </Link>
              </>
            ) : (
              <>
                <MenuItem
                  href="/protected/dashboard"
                  onClick={() => setIsOpen(false)}
                  icon={
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                  }
                >
                  Dashboard
                </MenuItem>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium text-red-400 transition-all hover:bg-white/5 hover:text-red-300"
                >
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </Container>
    </header>
  );
}
