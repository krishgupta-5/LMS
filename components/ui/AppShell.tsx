'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { ToastProvider, ToastContainer } from './Toast';

type AppShellProps = {
  children: React.ReactNode;
};

export default function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const isEditorPage = pathname?.startsWith('/editor');

  return (
    <ToastProvider>
      <div className="relative bg-black text-foreground selection:bg-primary/30 overflow-x-hidden">
        {/* Primary Glow */}
        <div
          className="pointer-events-none absolute left-[-10%] top-[-10%] h-[600px] w-[600px] rounded-full bg-primary/10 blur-[120px] -z-10"
          aria-hidden="true"
        />
        {/* Secondary Accent Glow */}
        <div
          className="pointer-events-none absolute right-[-5%] top-[10%] h-[500px] w-[500px] rounded-full bg-blue-500/10 blur-[100px] -z-10"
          aria-hidden="true"
        />
        {/* Grid Pattern */}
        <div
          className="pointer-events-none absolute inset-0 -z-20 opacity-20"
          style={{
            backgroundImage: `linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
          aria-hidden="true"
        />

        <main className={`relative z-10 ${isEditorPage ? '' : 'pt-20'}`}>{children}</main>
      </div>
      <ToastContainer />
    </ToastProvider>
  );
}
