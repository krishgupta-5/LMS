import AppShell from "@/components/ui/AppShell";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import Footer from "@/components/layout/Footer";
import Image from "next/image";

export default function LandingPage() {
  return (
    <AppShell>
      {/* 1. BACKGROUND GLOWS */}
      <div className="fixed top-0 left-0 right-0 h-full bg-[#02040a] -z-50" />
      <div className="fixed top-[-20%] left-1/2 -translate-x-1/2 h-[600px] w-[800px] bg-blue-600/10 blur-[150px] -z-40 pointer-events-none" />

      <Container className="pt-20 sm:pt-32 pb-20">
        
        {/* --- HERO SECTION --- */}
        <div className="flex flex-col items-center text-center gap-8 mb-32">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-green-500/20 bg-green-900/10 px-4 py-1.5 text-xs font-bold text-green-400 uppercase tracking-widest">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              Trusted by 1.5M+ Developers
          </div>

          {/* Title */}
          <div className="space-y-2">
            <h1 className="text-6xl sm:text-8xl font-black text-white leading-[0.9] tracking-tighter uppercase">
              CODE THE <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
                FUTURE
              </span>
            </h1>
          </div>

          {/* Description */}
          <p className="text-xl text-gray-400 leading-relaxed max-w-2xl mx-auto">
            Stop watching tutorials. Start building. We provide the <span className="text-white font-medium">unmatched learning experience</span> with peer reviews, real-world projects, and an alum network that hires.
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4 mt-4 relative z-20">
            <a href="/courses">
              <Button size="md" className="h-12 px-8 text-base font-bold shadow-[0_0_30px_-5px_rgba(59,130,246,0.4)] hover:shadow-[0_0_30px_-5px_rgba(59,130,246,0.6)] bg-white text-black hover:bg-gray-200 border-0">
                Start Learning ↗
              </Button>
            </a>
            <a href="#features">
              <Button variant="secondary" size="md" className="h-12 px-8 text-base font-bold border-white/10 bg-white/5 hover:bg-white/10 text-white backdrop-blur-md">
                Explore Roadmap
              </Button>
            </a>
          </div>
        </div>

        {/* --- TRENDING COURSES SECTION --- */}
        <div className="mb-32">
          <div className="text-center mb-12">
            <h2 className="text-4xl sm:text-5xl font-bold text-white tracking-tight uppercase">Trending <span className="text-gray-500">Now</span></h2>
            <p className="mt-4 text-gray-400 text-lg">
              Fresh insights combined with real-world application.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3 max-w-6xl mx-auto">
            {/* Main Trending Course Card (Large) */}
            <Card className="group relative overflow-hidden p-0 lg:col-span-2 border-white/10 bg-[#0A0A0A] hover:border-white/20 transition-all">
              <div className="absolute inset-0 bg-blue-500/5 opacity-0 transition-opacity group-hover:opacity-100" />
              <div className="flex h-full flex-col p-8 sm:flex-row sm:items-center sm:gap-10">
                <div className="flex-1 space-y-4">
                  <div className="inline-flex items-center rounded border border-blue-500/20 bg-blue-500/10 px-2.5 py-0.5 text-xs font-bold text-blue-400 uppercase tracking-wider">
                    Bestseller
                  </div>
                  <h3 className="text-3xl font-bold text-white group-hover:text-blue-400 transition-colors">DSA Pattern Guide</h3>
                  <p className="text-gray-400 leading-relaxed">
                    Don't memorize code. Master 30+ patterns like Sliding Window and Two Pointers to crack any interview problem.
                  </p>
                  <div className="pt-2 flex items-center gap-4">
                    <a href="/courses/dsa">
                      <Button className="bg-white text-black hover:bg-gray-200 font-bold border-0">View Course</Button>
                    </a>
                    <span className="text-sm text-gray-500 font-mono">120+ Lessons</span>
                  </div>
                </div>
                {/* Visual Graphic */}
                <div className="h-40 w-full sm:h-48 sm:w-48 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-black/40 relative">
                   <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 to-purple-900/20" />
                   <div className="absolute inset-0 flex items-center justify-center text-5xl font-black text-white/10">DSA</div>
                </div>
              </div>
            </Card>

            {/* Secondary Card */}
            <Card className="flex flex-col justify-center p-8 border-white/10 bg-[#0A0A0A] hover:border-white/20 transition-all group">
              <h3 className="text-2xl font-bold text-white group-hover:text-purple-400 transition-colors">System Design</h3>
              <p className="mt-3 text-sm text-gray-400 leading-relaxed">
                Learn how to scale applications from 0 to 1 Million users. Real case studies of Uber, Twitter, and Netflix.
              </p>
              <div className="mt-auto pt-8">
                <Button variant="secondary" fullWidth={false} className="w-full opacity-50 cursor-not-allowed border-white/10 text-gray-400">
                  Coming Soon
                </Button>
              </div>
            </Card>
          </div>
        </div>

        {/* --- FEATURES GRID --- */}
        <div id="features" className="mb-20">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold text-white tracking-tight uppercase">Why <span className="text-gray-500">Babua LMS?</span></h2>
            <p className="mt-4 text-gray-400 max-w-2xl mx-auto">
               A complete ecosystem designed to take you from hello world to hired.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
            {[
              { title: "Mock Interviews", desc: "Practice with engineers from Google & Amazon.", color: "text-blue-400" },
              { title: "Project Reviews", desc: "Get your code reviewed by senior developers.", color: "text-green-400" },
              { title: "Cold Emailing", desc: "Templates that actually get you replies.", color: "text-purple-400" },
              { title: "Weekly Live", desc: "Live Q&A sessions with mentors every weekend.", color: "text-yellow-400" },
              { title: "Hackathons", desc: "Win prizes and get referrals to top startups.", color: "text-red-400" },
              { title: "Peer Network", desc: "Join 5,000+ builders in our Discord.", color: "text-pink-400" },
            ].map((feature, i) => (
              <Card key={i} className="group p-6 border-white/5 bg-[#0A0A0A] hover:bg-white/[0.02] hover:border-white/10 transition-all cursor-default">
                <div className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 ${feature.color} group-hover:scale-110 transition-transform`}>
                   <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15h-2v-6h2v6zm-1-8c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z"/></svg>
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed group-hover:text-gray-400 transition-colors">
                  {feature.desc}
                </p>
              </Card>
            ))}
          </div>
        </div>

      </Container>
      
      <Footer />
    </AppShell>
  );
}