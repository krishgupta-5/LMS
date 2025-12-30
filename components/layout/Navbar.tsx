"use client";

import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/components/layout/AuthProvider";
import { logout } from "@/lib/auth";
import Container from "@/components/ui/Container";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import Link from "next/link";

// Reusable Menu Item Component
function MenuItem({ href, onClick, children, icon }: { href: string; onClick?: () => void; children: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:bg-white/5 hover:text-white"
    >
      {icon && <span className="text-muted-foreground/70">{icon}</span>}
      {children}
    </Link>
  );
}

export default function Navbar() {
  const { user } = useAuth();
  const authLoading = user === undefined;
  const [isOpen, setIsOpen] = useState(false);
  
  // Refs to detect clicks
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      // If menu is closed, do nothing
      if (!isOpen) return;

      const target = event.target as Node;

      // If click is inside the menu OR on the toggle button, do nothing
      if (
        (menuRef.current && menuRef.current.contains(target)) ||
        (buttonRef.current && buttonRef.current.contains(target))
      ) {
        return;
      }

      // Otherwise, close the menu
      setIsOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  async function handleLogout() {
    await logout();
    setIsOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 bg-[#02040a] border-b border-white/5">
      <Container className="relative py-4">
        <div className="flex items-center justify-between">
          
          {/* --- LEFT: LOGO --- */}
          <Link 
            href="/" 
            className="flex items-center gap-2 text-xl font-bold tracking-tight text-white hover:opacity-90 transition-opacity"
            onClick={() => setIsOpen(false)}
          >
             <span className="text-2xl">⚡️</span> 
             Babua LMS
          </Link>

          {/* --- RIGHT: ACTIONS --- */}
          <div className="flex items-center gap-4">
            <ThemeToggle />

            {/* Menu Trigger Button */}
            <button
              ref={buttonRef} // Added Ref here to prevent conflict
              onClick={() => setIsOpen(!isOpen)}
              className="group relative z-50 flex h-10 w-10 items-center justify-center text-white transition-all hover:scale-105 active:scale-95 focus:outline-none"
              aria-label="Toggle Menu"
            >
              {isOpen ? (
                 <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              ) : (
                 <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" /></svg>
              )}
            </button>
          </div>
        </div>

        {/* --- FLOATING MENU --- */}
        <div 
          ref={menuRef}
          className={`
            absolute top-16 z-40 origin-top rounded-xl border border-white/10 bg-[#0A0A0A]/95 p-2 shadow-2xl shadow-black/50 backdrop-blur-xl transition-all duration-200 ease-in-out
            
            /* MOBILE STYLES: Centered */
            left-1/2 w-[90vw] max-w-sm -translate-x-1/2
            
            /* DESKTOP STYLES (md and up): Align Right */
            md:left-auto md:right-0 md:w-64 md:translate-x-0

            ${isOpen ? "scale-100 opacity-100 visible translate-y-0" : "scale-95 opacity-0 invisible -translate-y-2"}
          `}
        >
          <div className="flex flex-col gap-1">
            
            {/* Public Links */}
            <MenuItem href="/courses" onClick={() => setIsOpen(false)} icon={
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
            }>
              Courses
            </MenuItem>
            
            <MenuItem href="/practice" onClick={() => setIsOpen(false)} icon={
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            }>
              Practice
            </MenuItem>
            
            <MenuItem href="/hackathons" onClick={() => setIsOpen(false)} icon={
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            }>
              Hackathons
            </MenuItem>
            
            <MenuItem href="/community" onClick={() => setIsOpen(false)} icon={
               <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
            }>
              Community
            </MenuItem>

            <div className="my-1 h-px bg-white/10" />

            {/* Auth Links */}
            {authLoading ? (
              <div className="px-4 py-2 text-sm text-muted-foreground">Loading...</div>
            ) : user === null ? (
              <>
                <MenuItem href="/auth/login" onClick={() => setIsOpen(false)} icon={
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" /></svg>
                }>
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
                <MenuItem href="/protected/dashboard" onClick={() => setIsOpen(false)} icon={
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                }>
                  Dashboard
                </MenuItem>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium text-red-400 transition-all hover:bg-white/5 hover:text-red-300"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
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