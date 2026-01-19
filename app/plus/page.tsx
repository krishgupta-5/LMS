import AppShell from '@/components/ui/AppShell';
import Footer from '@/components/layout/Footer';
import BookNowButton from '@/components/ui/BookNowButton';
import Link from 'next/link';
import {
  Target,
  FileText,
  Crown,
  Briefcase,
  Trophy,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Zap,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default function BabuaPlusPage() {
  return (
    <AppShell>
      {/* --- BACKGROUND LAYER (Matches Landing Page) --- */}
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
      <main className="relative z-10 flex flex-col items-center justify-start pt-8 pb-0 min-h-screen">
        {/* =========================================
            SECTION 1: HERO
           ========================================= */}
        <div className="text-center max-w-5xl w-full px-4 mb-8 md:mb-12">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-yellow-500/30 bg-yellow-900/10 text-yellow-500 text-[10px] md:text-xs font-bold uppercase tracking-widest mb-6">
            <span className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
            CAREER SUPPORT PROGRAM
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl md:text-8xl font-black tracking-tighter text-white mb-6 leading-none">
            BABUA{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-600">
              PLUS
            </span>
          </h1>

          {/* Subheadline */}
          <p className="text-lg md:text-2xl text-zinc-400 font-light mb-8 max-w-2xl mx-auto">
            Practical guidance for students and early professionals.
          </p>

          {/* Description */}
          <p className="text-zinc-500 text-sm md:text-base mb-12 max-w-3xl mx-auto leading-relaxed">
            Get expert help with interviews, resumes, job applications, and career clarity.
            <br />
            <span className="text-zinc-300 font-medium">
              Only when you need it — no forced subscriptions, no long-term lock-ins.
            </span>
          </p>
        </div>

        {/* =========================================
            SECTION 2: FEATURE GRID
           ========================================= */}
        <div className="w-full max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-6 mb-24">
          {/* 1. MOCK INTERVIEWS */}
          <div className="group relative p-8 bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden hover:border-yellow-500/50 hover:shadow-[0_0_30px_-10px_rgba(234,179,8,0.2)] transition-all duration-300 flex flex-col">
            <div className="absolute top-0 right-0 p-32 bg-yellow-500/5 blur-[80px] group-hover:bg-yellow-500/10 transition-colors pointer-events-none" />

            <div className="relative z-10 flex flex-col h-full">
              <div className="w-14 h-14 bg-yellow-500/10 rounded-xl flex items-center justify-center mb-6 border border-yellow-500/20 group-hover:scale-110 transition-transform">
                <Target className="w-7 h-7 text-yellow-500" />
              </div>

              <h3 className="text-2xl font-bold text-white mb-3">Mock Interviews</h3>
              <p className="text-zinc-400 mb-8 leading-relaxed flex-1">
                Simulate real technical interviews in a focused environment. Get clear feedback on
                your problem-solving approach, communication, and code quality — so you walk into
                real interviews with confidence.
              </p>

              <div className="flex items-center justify-between pt-6 border-t border-zinc-800">
                <div>
                  <span className="block text-xs text-zinc-500 font-bold uppercase tracking-wider mb-1">
                    Price
                  </span>
                  <span className="text-2xl font-black text-white">
                    ₹99 <span className="text-sm font-medium text-zinc-600">/ session</span>
                  </span>
                </div>
                <BookNowButton href="/plus/book/mock-interview" />
              </div>
            </div>
          </div>

          {/* 2. RESUME REVIEW */}
          <div className="group relative p-8 bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden hover:border-amber-500/50 hover:shadow-[0_0_30px_-10px_rgba(245,158,11,0.2)] transition-all duration-300 flex flex-col">
            <div className="absolute top-0 right-0 p-32 bg-amber-500/5 blur-[80px] group-hover:bg-amber-500/10 transition-colors pointer-events-none" />

            <div className="relative z-10 flex flex-col h-full">
              <div className="w-14 h-14 bg-amber-500/10 rounded-xl flex items-center justify-center mb-6 border border-amber-500/20 group-hover:scale-110 transition-transform">
                <FileText className="w-7 h-7 text-amber-500" />
              </div>

              <h3 className="text-2xl font-bold text-white mb-3">Resume & Project Review</h3>
              <p className="text-zinc-400 mb-8 leading-relaxed flex-1">
                Not getting callbacks? We review your resume and projects line-by-line and explain
                exactly what recruiters expect — and what you should fix.
              </p>

              <div className="flex items-center justify-between pt-6 border-t border-zinc-800">
                <div>
                  <span className="block text-xs text-zinc-500 font-bold uppercase tracking-wider mb-1">
                    Price
                  </span>
                  <span className="text-2xl font-black text-white">
                    ₹99 <span className="text-sm font-medium text-zinc-600">/ review</span>
                  </span>
                </div>
                <BookNowButton href="/plus/book/resume-review" />
              </div>
            </div>
          </div>

          {/* 3. WEEKLY GUIDANCE (FEATURED - SPANS 2 COLS) */}
          <div className="md:col-span-2 relative p-1 bg-gradient-to-br from-yellow-600 to-amber-800 rounded-2xl">
            <div className="absolute inset-0 bg-yellow-500 blur-xl opacity-20"></div>
            <div className="relative h-full bg-zinc-950 rounded-xl p-8 md:p-12 overflow-hidden">
              {/* Background accent */}
              <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-yellow-500/10 blur-[100px] rounded-full pointer-events-none" />

              <div className="flex flex-col md:flex-row gap-10 items-center relative z-10">
                <div className="flex-1">
                  <div className="inline-flex items-center gap-2 mb-4 rounded bg-yellow-500/10 border border-yellow-500/20 px-3 py-1 text-xs font-bold text-yellow-400 uppercase tracking-widest">
                    <Crown className="w-3 h-3" /> Most Popular
                  </div>
                  <h3 className="text-3xl md:text-4xl font-black text-white mb-4">
                    Weekly Career Guidance
                  </h3>
                  <p className="text-lg text-zinc-400 mb-8 leading-relaxed">
                    Ongoing support for students who feel stuck or overwhelmed. Get clarity on what
                    to learn, how to apply, and how to grow — one practical step at a time.
                  </p>

                  <div className="grid sm:grid-cols-2 gap-4 mb-8">
                    {[
                      'Weekly live guidance sessions',
                      'Personalized learning & career roadmap',
                      'Access to a focused private community',
                      'Priority resume & profile reviews',
                    ].map((item, i) => (
                      <div
                        key={i}
                        className="flex gap-3 text-sm text-zinc-300 font-medium items-center"
                      >
                        <CheckCircle2 className="w-4 h-4 text-yellow-500 flex-shrink-0" /> {item}
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-6">
                    <BookNowButton href="/plus/book/weekly-guidance" variant="featured" size="lg">
                      Subscribe Now
                    </BookNowButton>
                    <div>
                      <span className="block text-2xl font-black text-white">
                        ₹299 <span className="text-sm font-medium text-zinc-500">/ month</span>
                      </span>
                      <span className="text-xs text-zinc-500 font-medium">Cancel anytime</span>
                    </div>
                  </div>
                </div>

                {/* Visual Graphic */}
                <div className="hidden md:flex w-64 h-64 bg-zinc-900 border border-zinc-800 rounded-2xl items-center justify-center relative shadow-2xl rotate-3">
                  <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/20 to-transparent rounded-2xl" />
                  <div className="text-center">
                    <div className="w-20 h-20 bg-yellow-500 rounded-full mx-auto flex items-center justify-center mb-4 shadow-lg">
                      <Crown className="w-10 h-10 text-black" />
                    </div>
                    <div className="font-black text-2xl text-white uppercase tracking-widest">
                      Babua
                    </div>
                    <div className="font-bold text-xs text-yellow-500 uppercase tracking-[0.4em]">
                      Guidance
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4. LIVE JOB APPLY */}
          <div className="group relative p-8 bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden hover:border-green-500/50 hover:shadow-[0_0_30px_-10px_rgba(34,197,94,0.2)] transition-all duration-300 flex flex-col">
            <div className="absolute top-0 right-0 p-32 bg-green-500/5 blur-[80px] group-hover:bg-green-500/10 transition-colors pointer-events-none" />

            <div className="relative z-10 flex flex-col h-full">
              <div className="w-14 h-14 bg-green-500/10 rounded-xl flex items-center justify-center mb-6 border border-green-500/20 group-hover:scale-110 transition-transform">
                <Briefcase className="w-7 h-7 text-green-500" />
              </div>

              <h3 className="text-2xl font-bold text-white mb-3">Live Job Apply Sessions</h3>
              <p className="text-zinc-400 mb-8 leading-relaxed flex-1">
                Watch real job applications happen live. Learn how to apply on LinkedIn and career
                pages, write effective cold DMs, and follow up properly — without guessing.
              </p>

              <div className="flex items-center justify-between pt-6 border-t border-zinc-800">
                <div>
                  <span className="block text-xs text-zinc-500 font-bold uppercase tracking-wider mb-1">
                    Price
                  </span>
                  <span className="text-2xl font-black text-white">
                    ₹199 <span className="text-sm font-medium text-zinc-600">/ session</span>
                  </span>
                </div>
                <BookNowButton href="/plus/book/live-job-apply" />
              </div>
            </div>
          </div>

          {/* 5. SPONSORED HACKATHONS */}
          <div className="group relative p-8 bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden hover:border-red-500/50 hover:shadow-[0_0_30px_-10px_rgba(239,68,68,0.2)] transition-all duration-300 flex flex-col">
            <div className="absolute top-0 right-0 p-32 bg-red-500/5 blur-[80px] group-hover:bg-red-500/10 transition-colors pointer-events-none" />

            <div className="relative z-10 flex flex-col h-full">
              <div className="w-14 h-14 bg-red-500/10 rounded-xl flex items-center justify-center mb-6 border border-red-500/20 group-hover:scale-110 transition-transform">
                <Trophy className="w-7 h-7 text-red-500" />
              </div>

              <h3 className="text-2xl font-bold text-white mb-3">Sponsored Hackathons</h3>
              <p className="text-zinc-400 mb-8 leading-relaxed flex-1">
                Build real projects, collaborate with serious learners, and get noticed. Hackathons
                help you grow faster, showcase skills, and stand out beyond resumes.
              </p>

              <div className="flex items-center justify-between pt-6 border-t border-zinc-800">
                <div>
                  <span className="text-xs text-red-400 font-bold uppercase tracking-widest mb-1 block">
                    Prize Pool
                  </span>
                  <span className="text-2xl font-black text-white">₹1L+</span>
                </div>
                <BookNowButton href="/bpl" className="flex items-center gap-2">
                  View BPL <ArrowRight className="w-4 h-4" />
                </BookNowButton>
              </div>
            </div>
          </div>
        </div>

        {/* --- TRUST FOOTER --- */}
        <div className="text-center mb-20 px-4">
          <p className="text-zinc-500 text-sm font-medium">
            Babua Plus is built for real outcomes. No hidden charges. No pressure. Pay only for what
            you need.
          </p>
        </div>
      </main>
      <Footer />
    </AppShell>
  );
}
