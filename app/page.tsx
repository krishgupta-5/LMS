import AppShell from '@/components/ui/AppShell';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import Image from 'next/image';
import { Code, Zap, Trophy, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  return (
    <AppShell>
      {/* --- BACKGROUND LAYER --- */}
      <div className="fixed inset-0 z-0 bg-black">
        {/* Grid Pattern */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />
        {/* Radial Fade (Vignette) */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_10%,#000_90%)]" />
      </div>

      {/* --- MAIN CONTENT --- */}
      {/* Reduced padding from pt-20 to pt-12 to remove top whitespace */}
      <main className="relative z-10 flex flex-col items-center justify-center px-4 pt-20 pb-16 min-h-screen">
        {/* 1. HERO SECTION */}
        <div className="text-center max-w-5xl w-full">
          {/* Badge - Reduced bottom margin (mb-6) */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-red-900/50 bg-red-950/20 text-red-400 text-xs font-bold uppercase tracking-widest mb-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            FREE EDUCATION • REAL SKILLS • REAL OUTCOMES
          </div>

          {/* Logo Container - Medium size (KEPT AS REQUESTED) */}
          <div className="relative w-48 h-48 md:w-64 md:h-64 mx-auto mb-8 animate-in zoom-in-50 duration-700">
            <div className="absolute inset-0 bg-orange-600/30 blur-[80px] rounded-full" />
            <div className="relative w-full h-full">
              <Image
                src="/logo_gif-s5Eujut_.gif"
                alt="Babua LMS Logo"
                fill
                className="object-contain drop-shadow-2xl"
                unoptimized
              />
            </div>
          </div>

          {/* Headline - Medium size (KEPT AS REQUESTED) + Fixed 'S' cut with pr-2 */}
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-white mb-8 leading-[0.9] px-4">
            BABUA{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500 pr-2">
              LMS
            </span>
          </h1>

          {/* Subheadline - Medium size */}
          <p className="text-xl md:text-2xl text-zinc-400 font-light mb-8">
            Learn. Practice. Build. Get Job-Ready.
          </p>

          {/* Description - Medium size and bottom margin */}
          <p className="text-zinc-400 text-base md:text-lg mb-12 max-w-3xl mx-auto leading-relaxed">
            A cohort-based learning platform focused on structured learning, daily practice, and
            measurable progress.
            <br className="hidden md:block" />
            <span className="text-zinc-300 font-medium">
              No fake promises. No shortcuts. Learn for free — pay only if you need guidance.
            </span>
          </p>

          {/* CTA Buttons - Reduced size and spacing */}
          <div className="flex flex-col items-center justify-center gap-4 mb-16 pr-4">
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/courses" className="w-full sm:w-auto">
                <button className="w-full sm:w-auto px-6 py-3 text-sm font-black uppercase italic tracking-wider bg-red-600 text-white hover:bg-red-500 shadow-[0_0_30px_rgba(220,38,38,0.5)] border border-red-500 rounded transform skew-x-[-10deg] transition-all hover:scale-105 hover:-translate-y-1 flex items-center justify-center gap-2 min-w-[200px]">
                  <div className="skew-x-[10deg] flex items-center gap-2 whitespace-nowrap">
                    Start Learning Free <ArrowRight className="w-4 h-4" />
                  </div>
                </button>
              </Link>

              <Link href="/practice" className="w-full sm:w-auto">
                <button className="w-full sm:w-auto px-6 py-3 text-sm font-black uppercase italic tracking-wider bg-white text-black hover:bg-zinc-200 border border-white rounded transform skew-x-[-10deg] transition-all hover:scale-105 hover:-translate-y-1 flex items-center justify-center gap-2 min-w-[200px]">
                  <div className="skew-x-[10deg] flex items-center gap-2 whitespace-nowrap">
                    <Code className="w-4 h-4" /> Practice in Arena
                  </div>
                </button>
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </AppShell>
  );
}
