import AppShell from "@/components/ui/AppShell";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import Footer from "@/components/layout/Footer";
import { getGlobalLeaderboard } from "@/services/progress.service";

export const dynamic = "force-dynamic";

export default async function CommunityPage() {
  const leaderboard = await getGlobalLeaderboard();

  return (
    <AppShell>
      {/* BACKGROUND GLOWS */}
      <div className="fixed top-0 left-0 right-0 h-full bg-[#02040a] -z-50" />
      <div className="fixed top-[-20%] left-1/2 -translate-x-1/2 h-[600px] w-[800px] bg-green-600/10 blur-[150px] -z-40 pointer-events-none" />
      <div className="fixed bottom-0 right-0 h-[500px] w-[500px] bg-blue-600/5 blur-[150px] -z-40 pointer-events-none" />

      <Container className="pt-24 sm:pt-32 pb-20">
        
        {/* HERO */}
        <div className="flex flex-col items-center text-center gap-8 mb-24">
          <div className="inline-flex items-center gap-2 rounded-full border border-green-500/20 bg-green-900/10 px-4 py-1.5 text-xs font-bold text-green-400 uppercase tracking-widest">
            BPL Community • Live
          </div>

          <h1 className="text-5xl sm:text-7xl md:text-8xl font-black text-white leading-[0.9] tracking-tighter uppercase">
            JOIN THE <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-600">
              COMMUNITY
            </span>
          </h1>

          <p className="text-xl text-gray-400 max-w-2xl">
            Learn together, stay accountable, and participate in BPL hackathons
            with the Babua community.
          </p>

          <a
            href="https://chat.whatsapp.com/BTlYJt2pCxj1m3H4aJZOGX"
            target="_blank"
            rel="noreferrer"
          >
            <Button
              size="lg"
              className="bg-[#25D366] hover:bg-[#128C7E] text-black font-bold h-14 px-8 text-lg shadow-[0_0_30px_-5px_rgba(37,211,102,0.4)]"
            >
              Join WhatsApp Community
            </Button>
          </a>
        </div>

        {/* MAIN GRID */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          
          {/* LEFT: FEED */}
          <div className="lg:col-span-8 space-y-12">

            {/* ANNOUNCEMENTS */}
            <section>
              <div className="flex items-center gap-4 mb-6">
                <h2 className="text-2xl font-bold text-white">📢 Announcements</h2>
                <div className="h-px flex-1 bg-white/10"></div>
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl border border-white/10 bg-[#0A0A0A] p-6">
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border text-yellow-400 bg-yellow-500/10 border-yellow-500/20">
                      BPL Update
                    </span>
                    <span className="text-xs text-gray-500">Today</span>
                  </div>

                  <h3 className="text-xl font-bold text-white mb-2">
                    Reminder: Submit before 11 PM today
                  </h3>

                  <p className="text-gray-400 text-sm leading-relaxed">
                    Reminder to submit your product before <b>11 PM today</b>.
                    Those who submit will receive a <b>special gift</b>.
                    <br /><br />
                    We are also planning a <b>free live AI/ML cohort in mid-Feb</b>
                    for participants who made a BPL submission.
                    <br /><br />
                    Make sure you submit whatever you have built so far.
                  </p>
                </div>
              </div>
            </section>

            {/* BPL UPDATES */}
            <section>
              <div className="flex items-center gap-4 mb-6">
                <h2 className="text-2xl font-bold text-white">🏆 BPL Updates</h2>
                <div className="h-px flex-1 bg-white/10"></div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#0A0A0A] p-8">
                <h3 className="text-2xl font-black text-white uppercase">
                  BPL Submissions Open
                </h3>
                <p className="text-gray-400 mt-2">
                  Submit your LMS / cohort product build and get shortlisted
                  for internships and upcoming cohorts.
                </p>
              </div>
            </section>

            {/* NEW COURSES */}
            <section>
              <div className="flex items-center gap-4 mb-6">
                <h2 className="text-2xl font-bold text-white">🚀 New Courses</h2>
                <div className="h-px flex-1 bg-white/10"></div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { title: "AI / ML Fundamentals", level: "Beginner → Intermediate", icon: "🤖" },
                  { title: "System Design Cohort", level: "Intermediate", icon: "🧠" },
                ].map((course, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-4 p-4 rounded-xl border border-white/10 bg-[#0A0A0A] hover:bg-white/5 transition-colors"
                  >
                    <div className="h-12 w-12 rounded-lg bg-white/5 flex items-center justify-center text-2xl">
                      {course.icon}
                    </div>
                    <div>
                      <h4 className="font-bold text-white">{course.title}</h4>
                      <p className="text-xs text-gray-500 mt-0.5">{course.level}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

          </div>

          {/* RIGHT: SIDEBAR */}
          <aside className="lg:col-span-4 space-y-8">
            
            {/* COMMUNITY RULES */}
            <div className="rounded-2xl border border-white/10 bg-[#0A0A0A] p-6">
              <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-6">
                Community Rules
              </h3>
              <ul className="space-y-4 text-sm text-gray-300">
                <li>• Be respectful to all members</li>
                <li>• No spam or self-promotion</li>
                <li>• Help others and collaborate</li>
                <li>• Stay on-topic and constructive</li>
              </ul>
            </div>

            {/* TOP CONTRIBUTORS */}
            <div className="rounded-2xl border border-white/10 bg-[#0A0A0A] p-6">
              <h3 className="text-sm font-bold uppercase tracking-widest text-yellow-500 mb-6">
                Top Contributors
              </h3>

              <div className="space-y-4">
                {leaderboard.length === 0 ? (
                  <div className="text-sm text-gray-500 text-center py-4">
                    No data yet. Start contributing!
                  </div>
                ) : (
                  leaderboard.map((user, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold">
                          {user.rank}
                        </div>
                        <span className="text-sm text-gray-300">
                          {user.displayName}
                        </span>
                      </div>
                      <span className="text-xs font-mono text-gray-500">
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
