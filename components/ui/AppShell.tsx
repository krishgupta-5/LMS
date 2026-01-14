import React from "react";
import { ToastProvider, ToastContainer } from "./Toast";

type AppShellProps = {
  children: React.ReactNode;
};

export default function AppShell({ children }: AppShellProps) {
  return (
    <ToastProvider>
      <div className="relative bg-[#0a0a0c] text-foreground selection:bg-primary/30 overflow-x-hidden">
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
        {/* Subtle Grid Pattern */}
        <div
          className="pointer-events-none absolute inset-0 -z-20 opacity-[0.03] [mask-image:radial-gradient(ellipse_at_center,black,transparent)] bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:44px_44px]"
          aria-hidden="true"
        />
        
        <main className="relative z-10 pt-20">
          {children}
        </main>
      </div>
      <ToastContainer />
    </ToastProvider>
  );
}