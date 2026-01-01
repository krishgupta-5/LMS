import AppShell from "@/components/ui/AppShell";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import Footer from "@/components/layout/Footer";
import Link from "next/link";

export default function LandingPage() {
  return (
    <AppShell>
      {/* 1. BACKGROUND GLOWS */}
      <div className="fixed top-0 left-0 right-0 h-full bg-[#02040a] -z-50" />
      <div className="fixed top-[-20%] left-1/2 -translate-x-1/2 h-[600px] w-[800px] bg-blue-600/10 blur-[150px] -z-40 pointer-events-none" />

      <Container className="pt-2 sm:pt-4 pb-20">
        
        {/* --- HERO SECTION --- */}
        <div className="flex flex-col items-center text-center gap-8 mb-16">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-green-500/20 bg-green-900/10 px-4 py-1.5 text-xs font-bold text-green-400 uppercase tracking-widest">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              Pattern-Based Learning
          </div>

          {/* Title */}
          <div className="space-y-2">
            <h1 className="text-5xl sm:text-7xl font-black text-white leading-[0.95] tracking-tighter uppercase max-w-4xl mx-auto">
              Learn DSA the way <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
                Engineers
              </span> actually use it
            </h1>
          </div>

          {/* Description */}
          <p className="text-xl text-gray-400 leading-relaxed max-w-2xl mx-auto">
            Pattern-based DSA. <span className="text-white font-bold">Free forever.</span> No paywalls. No certificates. Just pure skills.
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4 mt-4 relative z-20">
            <Link href="/courses">
              <Button size="md" className="h-12 px-8 text-base font-bold shadow-[0_0_30px_-5px_rgba(59,130,246,0.4)] hover:shadow-[0_0_30px_-5px_rgba(59,130,246,0.6)] bg-white text-black hover:bg-gray-200 border-0">
                Explore Free Courses ↗
              </Button>
            </Link>
            <a href="https://www.youtube.com/@CodingwithCTOBhaiya" target="_blank" rel="noreferrer">
              <Button variant="secondary" size="md" className="h-12 px-8 text-base font-bold border-white/10 bg-white/5 hover:bg-white/10 text-white backdrop-blur-md">
                Watch on YouTube
              </Button>
            </a>
          </div>
        </div>

        {/* --- HOW IT WORKS --- */}
        <div className="mb-24 text-center">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto items-center">
                {[
                    { title: "1. Learn", sub: "Master Patterns", icon: "📚" },
                    { title: "2. Practice", sub: "Solve Problems", icon: "⚔️" },
                    { title: "3. Compete", sub: "Join BPL", icon: "🏆" }
                ].map((step, i) => (
                    <div key={i} className="flex flex-col items-center gap-3 relative group">
                        <div className="h-16 w-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform duration-300 shadow-[0_0_20px_-5px_rgba(255,255,255,0.1)]">
                            {step.icon}
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-white">{step.title}</h3>
                            <p className="text-sm text-gray-500">{step.sub}</p>
                        </div>
                        {/* Connector Arrow (Desktop Only) */}
                        {i !== 2 && (
                            <div className="hidden md:block absolute top-8 -right-1/2 w-full text-gray-700">
                                →
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>

        {/* --- WHAT YOU LEARN --- */}
        <div className="mb-24">
          <div className="text-center mb-12">
            <h2 className="text-4xl sm:text-5xl font-bold text-white tracking-tight uppercase">What You <span className="text-gray-500">Learn</span></h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-3 max-w-6xl mx-auto">
            {/* 1. DSA Patterns */}
            <Card className="flex flex-col p-8 border-white/10 bg-[#0A0A0A] hover:border-blue-500/30 transition-all group">
               <div className="h-12 w-12 rounded-lg bg-blue-500/10 flex items-center justify-center mb-6 text-2xl group-hover:scale-110 transition-transform">🧩</div>
              <h3 className="text-2xl font-bold text-white group-hover:text-blue-400 transition-colors">DSA Patterns</h3>
              <p className="mt-3 text-sm text-gray-400 leading-relaxed">
                Don't memorize code. Master 30+ patterns like Sliding Window and Two Pointers.
              </p>
              <div className="mt-auto pt-6">
                 <Link href="/courses/dsa" className="text-sm font-bold text-white hover:text-blue-400 underline decoration-gray-700 underline-offset-4">Start Learning →</Link>
              </div>
            </Card>

             {/* 2. System Design */}
            <Card className="flex flex-col p-8 border-white/10 bg-[#0A0A0A] hover:border-purple-500/30 transition-all group">
              <div className="h-12 w-12 rounded-lg bg-purple-500/10 flex items-center justify-center mb-6 text-2xl group-hover:scale-110 transition-transform">🏗️</div>
              <h3 className="text-2xl font-bold text-white group-hover:text-purple-400 transition-colors">System Design</h3>
              <p className="mt-3 text-sm text-gray-400 leading-relaxed">
                Scale from 0 to 1 Million users. HLD & LLD case studies of real apps.
              </p>
               <div className="mt-auto pt-6">
                 <Link href="/courses/system-design" className="text-sm font-bold text-white hover:text-purple-400 underline decoration-gray-700 underline-offset-4">Start Learning →</Link>
              </div>
            </Card>

             {/* 3. Core CS */}
            <Card className="flex flex-col p-8 border-white/10 bg-[#0A0A0A] hover:border-white/20 transition-all group opacity-60">
              <div className="h-12 w-12 rounded-lg bg-gray-500/10 flex items-center justify-center mb-6 text-2xl">⚡</div>
              <h3 className="text-2xl font-bold text-white">Core CS</h3>
              <p className="mt-3 text-sm text-gray-400 leading-relaxed">
                OS, DBMS, and CN. The foundational subjects for interview rounds.
              </p>
              <div className="mt-auto pt-6">
                <span className="text-xs font-bold text-gray-500 border border-white/10 px-2 py-1 rounded">COMING SOON</span>
              </div>
            </Card>
          </div>
        </div>

        {/* --- ADDED: WHY BABUA LMS (FEATURES GRID) --- */}
        <div id="features" className="mb-24">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold text-white tracking-tight uppercase">Why <span className="text-gray-500">Babua LMS?</span></h2>
            <p className="mt-4 text-gray-400 max-w-2xl mx-auto">
               A complete ecosystem designed to take you from hello world to hired.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
            {[
              { 
                title: "Mock Interviews", 
                desc: "Practice with engineers from Google & Amazon.", 
                color: "text-blue-400",
                path: "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2 M23 21v-2a4 4 0 00-3-3.87 M16 3.13a4 4 0 010 7.75" // Users
              },
              { 
                title: "Project Reviews", 
                desc: "Get your code reviewed by senior developers.", 
                color: "text-green-400",
                path: "M16 18l6-6-6-6 M8 6l-6 6 6 6" // Code
              },
              { 
                title: "Cold Emailing", 
                desc: "Templates that actually get you replies.", 
                color: "text-purple-400",
                path: "M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" // Mail
              },
              { 
                title: "Weekly Live", 
                desc: "Live Q&A sessions with mentors every weekend.", 
                color: "text-yellow-400",
                path: "M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" // Video
              },
              { 
                title: "Hackathons", 
                desc: "Win prizes and get referrals to top startups.", 
                color: "text-red-400",
                path: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" // Star
              },
              { 
                title: "Peer Network", 
                desc: "Join 5,000+ builders in our Discord.", 
                color: "text-pink-400",
                path: "M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" // Chat
              },
            ].map((feature, i) => (
              <Card key={i} className="group p-6 border-white/5 bg-[#0A0A0A] hover:bg-white/[0.02] hover:border-white/10 transition-all cursor-default">
                <div className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 ${feature.color} group-hover:scale-110 transition-transform`}>
                   <svg className="h-5 w-5 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                      <path d={feature.path} />
                   </svg>
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed group-hover:text-gray-400 transition-colors">
                  {feature.desc}
                </p>
              </Card>
            ))}
          </div>
        </div>

        {/* --- OUR PHILOSOPHY (Formerly Why Babua) --- */}
        <div className="mb-24">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight uppercase">Our <span className="text-gray-500">Philosophy</span></h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 max-w-6xl mx-auto">
            {[
              { title: "Free-First Learning", desc: "Education should be accessible. No hidden paywalls for courses.", color: "text-green-400" },
              { title: "Interview Relevant", desc: "No academic fluff. Only what gets you hired.", color: "text-blue-400" },
              { title: "Community Driven", desc: "Growth powered by peers, not just instructors.", color: "text-purple-400" },
              { title: "YouTube Backed", desc: "Video guidance and visuals for every complex topic.", color: "text-red-400" },
            ].map((feature, i) => (
              <Card key={i} className="group p-6 border-white/5 bg-[#0A0A0A] hover:bg-white/[0.02] hover:border-white/10 transition-all cursor-default">
                <div className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 ${feature.color} group-hover:scale-110 transition-transform`}>
                   <svg className="h-5 w-5 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" /></svg>
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed group-hover:text-gray-400 transition-colors">
                  {feature.desc}
                </p>
              </Card>
            ))}
          </div>
        </div>

        {/* --- BPL HIGHLIGHT --- */}
        <div className="mb-24">
             <Card className="group relative overflow-hidden p-0 max-w-6xl mx-auto border-white/10 bg-[#0A0A0A] hover:border-yellow-500/30 transition-all">
              <div className="absolute inset-0 bg-yellow-500/5 opacity-0 transition-opacity group-hover:opacity-100" />
              <div className="flex h-full flex-col p-8 sm:flex-row sm:items-center sm:gap-10">
                <div className="flex-1 space-y-4">
                  <div className="inline-flex items-center rounded border border-yellow-500/20 bg-yellow-500/10 px-2.5 py-0.5 text-xs font-bold text-yellow-400 uppercase tracking-wider">
                    New Season
                  </div>
                  <h3 className="text-4xl font-black text-white italic tracking-tighter uppercase">Babua Premier League</h3>
                  <p className="text-gray-400 leading-relaxed text-lg">
                    Real problem statements. Short hackathons. Massive industry exposure. Stop coding in a silo and start competing.
                  </p>
                  <div className="pt-4">
                    <Link href="/bpl">
                      <Button className="bg-yellow-500 text-black hover:bg-yellow-400 font-bold border-0 shadow-[0_0_20px_-5px_rgba(234,179,8,0.4)]">
                        Join the Hackathon
                      </Button>
                    </Link>
                  </div>
                </div>
                {/* Visual Graphic */}
                <div className="h-40 w-full sm:h-48 sm:w-48 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-black/40 relative flex items-center justify-center">
                   <div className="text-6xl">🏆</div>
                </div>
              </div>
            </Card>
        </div>

        {/* --- OPTIONAL SUPPORT --- */}
        <div className="mb-16">
             <div className="text-center mb-12">
                <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">Optional Support <span className="text-gray-500 text-2xl block mt-1 font-normal">(When You Need It)</span></h2>
                <p className="text-gray-500 mt-2">Learning is free. These services are optional premium add-ons.</p>
             </div>

             <div className="grid gap-6 md:grid-cols-3 max-w-5xl mx-auto">
                 <Card className="p-6 border-white/5 bg-[#0A0A0A] text-center">
                    <div className="text-3xl mb-4">🤝</div>
                    <h3 className="text-lg font-bold text-white">Mentor Connect</h3>
                    <p className="text-sm text-gray-500 mt-2">1:1 Guidance with seniors.</p>
                 </Card>
                 <Card className="p-6 border-white/5 bg-[#0A0A0A] text-center">
                    <div className="text-3xl mb-4">🎤</div>
                    <h3 className="text-lg font-bold text-white">Mock Interviews</h3>
                    <p className="text-sm text-gray-500 mt-2">Real feedback, no sugarcoating.</p>
                 </Card>
                 <Card className="p-6 border-white/5 bg-[#0A0A0A] text-center">
                    <div className="text-3xl mb-4">🗺️</div>
                    <h3 className="text-lg font-bold text-white">Career Guidance</h3>
                    <p className="text-sm text-gray-500 mt-2">Resume reviews & roadmaps.</p>
                 </Card>
             </div>
             
             <div className="flex justify-center mt-8">
                 <Link href="/login">
                    <Button variant="secondary" className="border-white/10 text-gray-300">
                        Check Availability in Dashboard
                    </Button>
                 </Link>
             </div>
        </div>

        {/* --- COMMUNITY CTA --- */}
        <div className="text-center py-12 border-t border-white/5">
             <h2 className="text-2xl font-bold text-white mb-6">Join the Community</h2>
             <div className="flex flex-wrap items-center justify-center gap-4">
                <a href="#" className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#25D366]/10 text-[#25D366] font-bold border border-[#25D366]/20 hover:bg-[#25D366]/20 transition-all">
                    <span>📱</span> Join WhatsApp
                </a>
                <a href="#" className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FF0000]/10 text-[#FF0000] font-bold border border-[#FF0000]/20 hover:bg-[#FF0000]/20 transition-all">
                    <span>▶</span> Watch on YouTube
                </a>
             </div>
        </div>

      </Container>
      
      <Footer />
    </AppShell>
  );
}