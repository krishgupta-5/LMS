import AppShell from "@/components/ui/AppShell";
import Container from "@/components/ui/Container";
import Footer from "@/components/layout/Footer";
import { getGlobalLeaderboard } from "@/services/progress.service";
import { Megaphone, Trophy, Rocket, Users, MessageCircle, Star, AlertCircle, ExternalLink } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function CommunityPage() {
  const leaderboard = await getGlobalLeaderboard();

  return (
    <AppShell>
      {/* --- BACKGROUND GRID --- */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-20" 
             style={{ 
                 backgroundImage: `linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)`, 
                 backgroundSize: '40px 40px' 
             }} 
      />
      <div className="fixed top-0 left-0 right-0 h-full bg-[#000000] -z-50" />
      <div className="fixed top-[-10%] left-1/2 -translate-x-1/2 h-[600px] w-[900px] bg-red-600/15 blur-[120px] -z-40 pointer-events-none" />

      <Container className="pt-8 sm:pt-16 pb-20 relative z-10">
        
        {/* --- HERO SECTION --- */}
        <div className="flex flex-col items-center text-center gap-8 mb-24">
          <div className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-950/30 px-4 py-1.5 text-[10px] font-bold text-red-500 uppercase tracking-widest backdrop-blur-md shadow-[0_0_15px_-5px_rgba(220,38,38,0.5)]">
            <Users className="w-3 h-3 fill-current" />
            BPL Community • Live
          </div>

          <h1 className="text-6xl sm:text-8xl md:text-9xl font-black italic tracking-tighter uppercase leading-[0.85] drop-shadow-2xl text-white">
            JOIN THE <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-b from-red-500 to-red-700">
              COMMUNITY
            </span>
          </h1>

          <p className="text-xl text-zinc-400 max-w-2xl font-medium leading-relaxed">
            Learn together, stay accountable, and participate in BPL hackathons
            with the Babua community.
          </p>

          <a
            href="https://chat.whatsapp.com/BTlYJt2pCxj1m3H4aJZOGX"
            target="_blank"
            rel="noreferrer"
            className="group relative inline-flex items-center gap-3 px-8 py-4 bg-[#25D366] hover:bg-[#1fae53] text-black font-black uppercase italic tracking-wider text-sm rounded transform skew-x-[-10deg] transition-all hover:scale-105 shadow-[0_0_20px_rgba(37,211,102,0.4)]"
          >
            <div className="skew-x-[10deg] flex items-center gap-2">
                <MessageCircle className="w-5 h-5 fill-black" />
                Join WhatsApp Community
            </div>
          </a>
        </div>

        {/* --- MAIN GRID --- */}
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          
          {/* LEFT: FEED */}
          <div className="lg:col-span-8 space-y-16">

            {/* ANNOUNCEMENTS */}
            <section>
              <div className="flex items-center gap-4 mb-8">
                <div className="p-2 bg-red-600 rounded text-white"><Megaphone className="w-5 h-5" /></div>
                <h2 className="text-3xl font-black italic text-white uppercase tracking-tight">Announcements</h2>
                <div className="h-px flex-1 bg-gradient-to-r from-zinc-800 to-transparent"></div>
              </div>

              <div className="rounded-3xl border border-zinc-800 bg-[#09090b] p-8 relative overflow-hidden group hover:border-red-500/30 transition-colors">
                <div className="absolute top-0 right-0 p-32 bg-red-600/5 blur-[80px] pointer-events-none group-hover:bg-red-600/10 transition-colors"></div>
                
                <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4">
                        <span className="inline-flex items-center gap-2 px-3 py-1 rounded bg-red-500/10 border border-red-500/20 text-[10px] font-bold uppercase tracking-widest text-red-500">
                            <AlertCircle className="w-3 h-3" /> Important Update
                        </span>
                        <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Today</span>
                    </div>

                    <h3 className="text-2xl font-bold text-white mb-4">
                        Reminder: Submit before 11 PM today
                    </h3>

                    <div className="text-zinc-400 text-sm leading-loose font-medium space-y-4">
                        <p>
                            Reminder to submit your product before <strong className="text-white">11 PM today</strong>.
                            Those who submit will receive a <strong className="text-red-400">special gift</strong>.
                        </p>
                        <p>
                            We are also planning a <strong className="text-white">free live AI/ML cohort in mid-Feb</strong> for participants who made a BPL submission.
                        </p>
                        <p className="italic text-zinc-500">
                            Make sure you submit whatever you have built so far.
                        </p>
                    </div>
                </div>
              </div>
            </section>

            {/* BPL UPDATES */}
            <section>
              <div className="flex items-center gap-4 mb-8">
                <div className="p-2 bg-zinc-800 rounded text-zinc-400"><Trophy className="w-5 h-5" /></div>
                <h2 className="text-3xl font-black italic text-white uppercase tracking-tight">BPL Updates</h2>
                <div className="h-px flex-1 bg-gradient-to-r from-zinc-800 to-transparent"></div>
              </div>

              <div className="rounded-2xl border border-zinc-800 bg-[#09090b] p-8 hover:bg-zinc-900/50 transition-all flex items-center gap-6">
                <div className="h-16 w-16 rounded-full bg-yellow-500/10 flex items-center justify-center text-yellow-500 border border-yellow-500/20 shrink-0">
                    <Trophy className="w-8 h-8" />
                </div>
                <div>
                    <h3 className="text-xl font-black text-white uppercase italic">
                    BPL Submissions Open
                    </h3>
                    <p className="text-zinc-400 mt-2 text-sm font-medium">
                    Submit your LMS / cohort product build and get shortlisted
                    for internships and upcoming cohorts.
                    </p>
                </div>
                <div className="ml-auto">
                    <ArrowIcon />
                </div>
              </div>
            </section>

            {/* NEW COURSES */}
            <section>
              <div className="flex items-center gap-4 mb-8">
                <div className="p-2 bg-zinc-800 rounded text-zinc-400"><Rocket className="w-5 h-5" /></div>
                <h2 className="text-3xl font-black italic text-white uppercase tracking-tight">New Courses</h2>
                <div className="h-px flex-1 bg-gradient-to-r from-zinc-800 to-transparent"></div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { title: "AI / ML Fundamentals", level: "Beginner → Intermediate", icon: "🤖", color: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
                  { title: "System Design Cohort", level: "Intermediate", icon: "🧠", color: "text-purple-400 bg-purple-500/10 border-purple-500/20" },
                ].map((course, i) => (
                  <div
                    key={i}
                    className="group flex items-center gap-5 p-5 rounded-2xl border border-zinc-800 bg-[#09090b] hover:border-red-500/30 hover:-translate-y-1 transition-all"
                  >
                    <div className={`h-14 w-14 rounded-xl flex items-center justify-center text-2xl border ${course.color}`}>
                      {course.icon}
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-lg group-hover:text-red-500 transition-colors">{course.title}</h4>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mt-1">{course.level}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

          </div>

          {/* RIGHT: SIDEBAR */}
          <aside className="lg:col-span-4 space-y-8">
            
            {/* COMMUNITY RULES */}
            <div className="rounded-3xl border border-zinc-800 bg-[#09090b] p-8">
              <h3 className="text-sm font-black uppercase tracking-widest text-zinc-500 mb-6 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" /> Community Rules
              </h3>
              <ul className="space-y-4 text-sm font-medium text-zinc-300">
                {[
                    "Be respectful to all members",
                    "No spam or self-promotion",
                    "Help others and collaborate",
                    "Stay on-topic and constructive"
                ].map((rule, i) => (
                    <li key={i} className="flex gap-3 items-center">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0" />
                        {rule}
                    </li>
                ))}
              </ul>
            </div>

            {/* TOP CONTRIBUTORS */}
            <div className="rounded-3xl border border-red-500/20 bg-gradient-to-b from-red-950/10 to-black p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-20 bg-red-600/10 blur-[60px] pointer-events-none"></div>
              
              <h3 className="text-sm font-black uppercase tracking-widest text-red-500 mb-6 flex items-center gap-2 relative z-10">
                <Star className="w-4 h-4 fill-current" /> Top Contributors
              </h3>

              <div className="space-y-3 relative z-10">
                {leaderboard.length === 0 ? (
                  <div className="text-sm text-zinc-500 text-center py-8 border border-dashed border-zinc-800 rounded-xl">
                    No data yet. Start contributing!
                  </div>
                ) : (
                  leaderboard.map((user, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-zinc-800 hover:border-red-500/40 transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-black border ${i === 0 ? 'bg-yellow-500 text-black border-yellow-500' : 'bg-zinc-800 text-zinc-400 border-zinc-700'}`}>
                          {user.rank}
                        </div>
                        <span className="text-sm font-bold text-white group-hover:text-red-400 transition-colors">
                          {user.displayName}
                        </span>
                      </div>
                      <span className="text-xs font-black uppercase tracking-wider text-zinc-500 group-hover:text-white transition-colors">
                        {user.xp} XP
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </aside>
        </div>
      </Container>

      <Footer />
    </AppShell>
  );
}

function ArrowIcon() {
    return (
        <svg className="w-5 h-5 text-zinc-600 -rotate-45" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
    )
}