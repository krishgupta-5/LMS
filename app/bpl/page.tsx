import AppShell from "@/components/ui/AppShell";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import Footer from "@/components/layout/Footer";
import Link from "next/link"; 

export const dynamic = "force-dynamic";

export default function BPLPage() {
  return (
    <AppShell>
      {/* 1. BACKGROUND GLOWS */}
      <div className="fixed top-0 left-0 right-0 h-full bg-[#02040a] -z-50" />
      <div className="fixed top-[-20%] left-1/2 -translate-x-1/2 h-[600px] w-[800px] bg-yellow-600/10 blur-[150px] -z-40 pointer-events-none" />
      <div className="fixed bottom-0 left-0 h-[500px] w-[500px] bg-orange-600/5 blur-[150px] -z-40 pointer-events-none" />

      <Container className="pt-2 sm:pt-4">
        
        {/* --- HERO SECTION --- */}
        <div className="flex flex-col items-center text-center gap-8 mb-24">
          
          <div className="inline-flex items-center gap-2 rounded-full border border-yellow-500/20 bg-yellow-900/10 px-4 py-1.5 text-xs font-bold text-yellow-400 uppercase tracking-widest">
            BPL Hackathon • Live
          </div>

          <div className="space-y-2">
            <h1 className="text-5xl sm:text-7xl md:text-8xl font-black text-white leading-[0.9] tracking-tighter uppercase">
              BABUA <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">
                PREMIER LEAGUE
              </span>
            </h1>
          </div>

          <p className="text-xl text-gray-400 leading-relaxed max-w-3xl mx-auto">
            A product-focused hackathon where you build a real cohort-based LMS.
            Work in teams, think like engineers, and get industry exposure.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-4 w-full sm:w-auto justify-center">
            <Button 
              size="lg" 
              className="w-full sm:w-auto h-14 px-8 text-lg font-bold bg-yellow-500 text-black hover:bg-yellow-400 shadow-[0_0_30px_-5px_rgba(234,179,8,0.4)] border border-yellow-500 rounded-xl"
            >
              <a href="https://docs.google.com/forms/d/e/1FAIpQLSfFHCMcs8GO4hMZy7QQuKAUty42T0t93Uc0LskS3-tNnw7CDQ/viewform">Join Hackathon</a>
            </Button>
            
            <Link 
                href="/bpl/leaderboard"
                className="w-full sm:w-auto inline-flex items-center justify-center h-14 px-8 text-lg font-bold border border-white/10 text-white hover:bg-white/5 rounded-xl transition-all"
            >
                View Leaderboard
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
                icon: "🧩",
              },
              {
                title: "Team Based Hackathon",
                desc: "Participate in a team of 2 and experience real-world collaboration.",
                icon: "👥",
              },
              {
                title: "Industry Internship",
                desc: "Top performers get internship opportunities in real industry.",
                icon: "🚀",
              },
            ].map((feature, i) => (
              <Card
                key={i}
                className="p-8 border-white/10 bg-[#0A0A0A] hover:border-yellow-500/30 transition-all group"
              >
                <div className="h-14 w-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-400 leading-relaxed">
                  {feature.desc}
                </p>
              </Card>
            ))}
          </div>
        </div>

        {/* --- 2. CURRENT HACKATHON --- */}
        <div id="problem" className="grid lg:grid-cols-12 gap-12 items-start mb-32">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-4 mb-8">
              <h2 className="text-3xl font-black text-white uppercase tracking-tight">
                Current Hackathon
              </h2>
              <div className="h-px flex-1 bg-white/10"></div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-[#0A0A0A] overflow-hidden relative">
              <div className="absolute top-0 right-0 p-32 bg-yellow-500/10 blur-[100px] pointer-events-none"></div>
              
              <div className="p-8 md:p-10 relative z-10">
                <div className="inline-flex items-center gap-2 mb-6 rounded bg-yellow-500/10 border border-yellow-500/20 px-3 py-1 text-xs font-bold text-yellow-500 uppercase tracking-widest">
                  Problem Statement
                </div>

                <h3 className="text-2xl font-bold text-white mb-4">
                  Build a Cohort-based Learning Management System (LMS)
                </h3>

                <div className="space-y-4 text-gray-400 leading-relaxed">
                  <p>
                    Design and build a cohort-based LMS inspired by Babua’s learning philosophy.
                    The system should focus on structured learning, clean UX, and scalability.
                  </p>

                  <ul className="space-y-2 mt-4">
                    <li className="flex gap-3">
                      <span className="text-yellow-500 font-bold">✓</span>
                      <span className="text-gray-300">
                        Cohort creation and learner progress tracking
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-yellow-500 font-bold">✓</span>
                      <span className="text-gray-300">
                        Dashboard for learners and cohorts
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-yellow-500 font-bold">✓</span>
                      <span className="text-gray-300">
                        Free learning with optional paid services
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="mt-8 pt-8 border-t border-white/5 flex flex-wrap gap-8">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-gray-500">
                      Deadline
                    </p>
                    <p className="text-xl font-bold text-white mt-1">
                      1 Jan 2026, 11:00 PM
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-gray-500">
                      Team Size
                    </p>
                    <p className="text-xl font-bold text-white mt-1">
                      2 Members
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-gray-500">
                      Prize
                    </p>
                    <p className="text-xl font-bold text-yellow-500 mt-1">
                      Internship in Real Industry
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar: Rules */}
          <div className="lg:col-span-4 space-y-8">
            <div className="rounded-2xl border border-white/10 bg-[#0A0A0A] p-8">
              <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-wider">
                Rule Book
              </h3>
              <div className="space-y-6">
                {[
                  { title: "Team Size", desc: "Exactly 2 members per team." },
                  { title: "Original Work", desc: "No copied projects or templates." },
                  { title: "Submission", desc: "GitHub repository + demo video." },
                  { title: "Evaluation", desc: "Product thinking, UX, and scalability." },
                ].map((rule, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="text-yellow-500 font-bold text-lg">
                      {i + 1}.
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-sm">
                        {rule.title}
                      </h4>
                      <p className="text-xs text-gray-500 mt-1">
                        {rule.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-yellow-900/20 to-black p-8 text-center">
              <h3 className="text-xl font-bold text-white mb-2">
                Ready to Build?
              </h3>
              <p className="text-sm text-gray-400 mb-6">
                Build real systems. Learn by doing.
              </p>
              <Button fullWidth className="bg-white text-black hover:bg-gray-200 font-bold">
                <a href="https://docs.google.com/forms/d/e/1FAIpQLSfFHCMcs8GO4hMZy7QQuKAUty42T0t93Uc0LskS3-tNnw7CDQ/viewform">Join BPL Hackathon</a>
              </Button>
            </div>
          </div>
        </div>

      </Container>
      <Footer />
    </AppShell>
  );
}
