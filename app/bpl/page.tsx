import AppShell from "@/components/ui/AppShell";
import Container from "@/components/ui/Container";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import {
  Zap,
  Trophy,
  Users,
  Code,
  ArrowRight,
  Calendar,
  AlertCircle,
  Upload,
  FileText,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default function BPLPage() {
  return (
    <AppShell>
      {/* --- BACKGROUND GRID --- */}
      <div
        className="fixed inset-0 z-0 pointer-events-none opacity-20"
        style={{
          backgroundImage: `linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)`,
          backgroundSize: "40px 40px",
        }}
      />
      <div className="fixed top-0 left-0 right-0 h-full bg-[#000000] -z-50" />
      <div className="fixed top-[-10%] left-1/2 -translate-x-1/2 h-[600px] w-[900px] bg-red-600/15 blur-[120px] -z-40 pointer-events-none" />

      <Container className="pt-8 sm:pt-16 pb-20 relative z-10">
        {/* --- HERO SECTION --- */}
        <div className="flex flex-col items-center text-center gap-8 mb-24">
          <div className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-950/30 px-4 py-1.5 text-[10px] font-bold text-red-500 uppercase tracking-widest backdrop-blur-md shadow-[0_0_15px_-5px_rgba(220,38,38,0.5)]">
            <Zap className="w-3 h-3 fill-current" />
            BPL Hackathon • Season 1
          </div>

          <div className="space-y-2">
            <h1 className="text-6xl sm:text-8xl md:text-9xl font-black italic tracking-tighter uppercase leading-[0.85] drop-shadow-2xl text-white">
              BABUA <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-b from-red-500 to-red-700">
                PREMIER LEAGUE
              </span>
            </h1>
          </div>

          <p className="text-xl text-zinc-400 leading-relaxed max-w-3xl mx-auto font-medium">
            A product-focused hackathon where you build a real cohort-based LMS.
            Work in teams, think like engineers, and get{" "}
            <span className="text-white">industry exposure</span>.
          </p>

          {/* --- HERO ACTION BUTTONS (3 BUTTONS) --- */}
          <div className="mt-10 flex flex-col md:flex-row gap-4 w-full justify-center items-center">
            {/* 1. JOIN BUTTON (Primary) */}
            <a
              href="https://docs.google.com/forms/d/e/1FAIpQLSfFHCMcs8GO4hMZy7QQuKAUty42T0t93Uc0LskS3-tNnw7CDQ/viewform"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full md:w-auto px-8 py-4 text-sm font-black uppercase italic tracking-wider bg-red-600 text-white hover:bg-red-500 shadow-[0_0_20px_rgba(220,38,38,0.4)] border border-red-500 rounded transform skew-x-[-10deg] transition-all hover:scale-105 hover:-translate-y-1 flex items-center justify-center gap-2 min-w-[200px]"
            >
              <div className="skew-x-[10deg] flex items-center gap-2">
                Join Hackathon <ArrowRight className="w-4 h-4" />
              </div>
            </a>

            {/* 2. SUBMIT PROJECT (Secondary High-Contrast) - UPDATED LINK */}
            <a
              href="https://docs.google.com/forms/d/e/1FAIpQLSenJegpTFriCSISnUViiefgWlD-kFDsHKejZdUe3WVQuKcGUA/closedform"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full md:w-auto px-8 py-4 text-sm font-black uppercase italic tracking-wider bg-white text-black hover:bg-zinc-200 border border-white rounded transform skew-x-[-10deg] transition-all hover:scale-105 hover:-translate-y-1 flex items-center justify-center gap-2 min-w-[200px]"
            >
              <div className="skew-x-[10deg] flex items-center gap-2">
                <Upload className="w-4 h-4" /> Submit Project
              </div>
            </a>

            {/* 3. LEADERBOARD (Tertiary Ghost) */}
            <Link
              href="/bpl/leaderboard"
              className="w-full md:w-auto px-8 py-4 text-sm font-black uppercase italic tracking-wider border border-zinc-700 text-zinc-400 hover:text-white hover:border-white hover:bg-white/5 rounded transform skew-x-[-10deg] transition-all flex items-center justify-center min-w-[200px]"
            >
              <div className="skew-x-[10deg] flex items-center gap-2">
                <Trophy className="w-4 h-4" /> Leaderboard
              </div>
            </Link>
          </div>
        </div>

        {/* --- 1. WHAT IS BPL? --- */}
        <div className="mb-32">
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: "Real Product Problem",
                desc: "Build a real LMS and cohort platform inspired by Babua learning.",
                icon: <Code className="w-6 h-6" />,
              },
              {
                title: "Team Based Hackathon",
                desc: "Participate in a team of 2 and experience real-world collaboration.",
                icon: <Users className="w-6 h-6" />,
              },
              {
                title: "Industry Internship",
                desc: "Top performers get internship opportunities in real industry.",
                icon: <Trophy className="w-6 h-6" />,
              },
            ].map((feature, i) => (
              <div
                key={i}
                className="group relative p-8 border border-zinc-800 bg-[#09090b] rounded-2xl hover:border-red-500/30 transition-all hover:-translate-y-1"
              >
                <div className="h-12 w-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-red-500 mb-6 group-hover:bg-red-600 group-hover:text-white transition-colors shadow-lg">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-2 uppercase tracking-wide">
                  {feature.title}
                </h3>
                <p className="text-zinc-500 leading-relaxed text-sm font-medium group-hover:text-zinc-400">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* --- 2. CURRENT HACKATHON --- */}
        <div
          id="problem"
          className="grid lg:grid-cols-12 gap-12 items-start mb-32"
        >
          <div className="lg:col-span-8">
            <div className="flex items-center gap-4 mb-8">
              <h2 className="text-3xl font-black text-white italic uppercase tracking-tighter">
                Current <span className="text-red-600">Hackathon</span>
              </h2>
              <div className="h-px flex-1 bg-gradient-to-r from-red-900/50 to-transparent"></div>
            </div>

            <div className="rounded-3xl border border-zinc-800 bg-[#09090b] overflow-hidden relative group hover:border-zinc-700 transition-colors">
              <div className="absolute top-0 right-0 p-40 bg-red-600/5 blur-[100px] pointer-events-none group-hover:bg-red-600/10 transition-colors"></div>

              <div className="p-8 md:p-10 relative z-10">
                <div className="flex justify-between items-start mb-6">
                  <div className="inline-flex items-center gap-2 rounded bg-red-500/10 border border-red-500/20 px-3 py-1 text-[10px] font-bold text-red-500 uppercase tracking-widest">
                    <AlertCircle className="w-3 h-3" /> Problem Statement
                  </div>
                </div>

                <h3 className="text-3xl md:text-4xl font-bold text-white mb-6 leading-tight">
                  Build a Cohort-based Learning Management System (LMS)
                </h3>

                <div className="space-y-6 text-zinc-400 leading-relaxed font-medium mb-8">
                  <p>
                    Design and build a cohort-based LMS inspired by Babua’s
                    learning philosophy. The system should focus on structured
                    learning, clean UX, and scalability.
                  </p>

                  <ul className="grid sm:grid-cols-2 gap-3">
                    {[
                      "Cohort creation logic",
                      "Learner progress tracking",
                      "Interactive Dashboard",
                      "Assignment Submission",
                      "Free/Paid Tier Logic",
                      "Admin Controls",
                    ].map((item, i) => (
                      <li key={i} className="flex gap-3 items-center text-sm">
                        <div className="h-1.5 w-1.5 rounded-full bg-red-500 flex-shrink-0" />
                        <span className="text-zinc-300">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* --- PROBLEM ACTIONS & STATS --- */}
                <div className="mt-10 pt-8 border-t border-zinc-800 flex flex-col md:flex-row gap-8 items-start md:items-center justify-between">
                  {/* Stats Grid */}
                  <div className="flex gap-8 md:gap-12">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-1 mb-1">
                        <Calendar className="w-3 h-3" /> Deadline
                      </p>
                      <p className="text-lg font-bold text-white">1 Jan 2026</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-1 mb-1">
                        <Users className="w-3 h-3" /> Team
                      </p>
                      <p className="text-lg font-bold text-white">2 Members</p>
                    </div>
                  </div>

                  {/* View Problem Button - UPDATED LINK */}
                  <a
                    href="https://github.com/team-codebug/babua-dsa-patterns-course/blob/main/BPL-Problem-Statement.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full md:w-auto px-6 py-3 text-xs font-bold uppercase tracking-wider bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700 hover:border-zinc-600 rounded flex items-center justify-center gap-2 transition-all"
                  >
                    <FileText className="w-4 h-4" /> View Full PDF
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar: Rules */}
          <div className="lg:col-span-4 space-y-6">
            <div className="rounded-2xl border border-zinc-800 bg-[#09090b] p-8">
              <h3 className="text-lg font-black italic text-white mb-6 uppercase tracking-wider flex items-center gap-2">
                <Zap className="w-4 h-4 text-red-500" /> Rule Book
              </h3>
              <div className="space-y-6">
                {[
                  { title: "Team Size", desc: "Exactly 2 members per team." },
                  {
                    title: "Original Work",
                    desc: "No copied projects or templates.",
                  },
                  {
                    title: "Submission",
                    desc: "GitHub repository + demo video.",
                  },
                  {
                    title: "Evaluation",
                    desc: "Product thinking, UX, and scalability.",
                  },
                ].map((rule, i) => (
                  <div key={i} className="flex gap-4 group">
                    <div className="text-zinc-600 font-black text-xl group-hover:text-red-500 transition-colors">
                      0{i + 1}
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-sm uppercase tracking-wide">
                        {rule.title}
                      </h4>
                      <p className="text-xs text-zinc-500 mt-1 font-medium">
                        {rule.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-red-900/30 bg-gradient-to-b from-red-950/20 to-black p-8 text-center">
              <h3 className="text-xl font-bold text-white mb-2 italic">
                Ready to Build?
              </h3>
              <p className="text-sm text-zinc-400 mb-6">
                Build real systems. Learn by doing.
              </p>
              <a
                href="https://docs.google.com/forms/d/e/1FAIpQLSfFHCMcs8GO4hMZy7QQuKAUty42T0t93Uc0LskS3-tNnw7CDQ/viewform"
                target="_blank"
                className="block w-full py-3 bg-white text-black hover:bg-zinc-200 font-bold uppercase tracking-wider text-xs rounded transition-colors"
              >
                Join BPL Hackathon
              </a>
            </div>
          </div>
        </div>
      </Container>
      <Footer />
    </AppShell>
  );
}
