import AppShell from "@/components/ui/AppShell";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import Image from "next/image";

export default function LandingPage() {
  return (
    <AppShell>
      {/* 1. BACKGROUND GLOWS */}
      <div className="fixed top-0 left-0 right-0 h-full bg-[#02040a] -z-50" />
      <div className="fixed top-[-20%] left-1/2 -translate-x-1/2 h-[600px] w-[800px] bg-blue-600/10 blur-[150px] -z-40 pointer-events-none" />

      <Container className="pt-8 pb-20">
        
        {/* --- 1. HERO SECTION --- */}
        <div className="flex flex-col items-center text-center gap-8 mb-24">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-900/10 px-4 py-1.5 text-xs font-bold text-blue-400 uppercase tracking-widest">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </span>
              Next Cohort Starting Soon
          </div>

          {/* Title */}
          <div className="space-y-2">
            <h1 className="text-5xl sm:text-7xl font-black text-white leading-[0.95] tracking-tighter uppercase max-w-5xl mx-auto">
              Learn Together. <br />
              Build <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">Discipline</span>. <br />
              Grow For Real.
            </h1>
          </div>

          {/* Description */}
          <p className="text-xl text-gray-400 leading-relaxed max-w-2xl mx-auto">
            A community-first platform. No fake promises. No noisy content.<br/>
            Just structured learning, peer accountability, and real-world clarity.
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4 mt-4 relative z-20">
            <Link href="/auth/signup">
              <Button size="md" className="h-12 px-8 text-base font-bold shadow-[0_0_30px_-5px_rgba(59,130,246,0.4)] hover:shadow-[0_0_30px_-5px_rgba(59,130,246,0.6)] bg-white text-black hover:bg-gray-200 border-0">
                Join Free Cohort ↗
              </Button>
            </Link>
            <Link href="/courses">
              <Button variant="secondary" size="md" className="h-12 px-8 text-base font-bold border-white/10 bg-white/5 hover:bg-white/10 text-white backdrop-blur-md">
                Explore Curriculum
              </Button>
            </Link>
          </div>
        </div>

        {/* --- 2. WHAT IS A COHORT? --- */}
        <div className="mb-24">
            <div className="text-center mb-12">
               <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight uppercase">Why <span className="text-blue-500">Cohort Based?</span></h2>
               <p className="mt-4 text-gray-400 max-w-xl mx-auto">Most learners fail because learning alone is boring and lacks direction.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto items-center">
                {[
                    { title: "Structured Plan", sub: "Time-bound goals", icon: "📅" },
                    { title: "Accountability", sub: "Learn with peers", icon: "🤝" },
                    { title: "Real Growth", sub: "Zero fluff content", icon: "🚀" }
                ].map((step, i) => (
                    <div key={i} className="flex flex-col items-center gap-4 p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all text-center">
                        <div className="text-4xl mb-2">{step.icon}</div>
                        <div>
                            <h3 className="text-xl font-bold text-white">{step.title}</h3>
                            <p className="text-sm text-gray-500 mt-1">{step.sub}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* --- 3. PLATFORM HIGHLIGHTS (Formerly Features) --- */}
        <div className="mb-24">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold text-white tracking-tight uppercase">Everything You <span className="text-gray-500">Get</span></h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
            {[
              { 
                title: "Free Content", 
                desc: "Complete DSA & Dev roadmap access without paywalls.", 
                color: "text-green-400",
                icon: "📚"
              },
              { 
                title: "Live Peer Groups", 
                desc: "Find your coding buddy and build projects together.", 
                color: "text-blue-400",
                icon: "👥"
              },
              { 
                title: "Weekly Targets", 
                desc: "Don't get lost. Know exactly what to study this week.", 
                color: "text-yellow-400",
                icon: "🎯"
              },
              { 
                title: "Mock Interviews", 
                desc: "Practice with seniors from top product companies.", 
                color: "text-purple-400",
                icon: "🎤"
              },
              { 
                title: "Resume Reviews", 
                desc: "Get your profile reviewed before applying.", 
                color: "text-pink-400",
                icon: "📄"
              },
              { 
                title: "Hackathons", 
                desc: "Compete in the Babua Premier League (BPL).", 
                color: "text-red-400",
                icon: "🏆"
              },
            ].map((feature, i) => (
              <Card key={i} className="group p-6 border-white/5 bg-[#0A0A0A] hover:bg-white/[0.02] hover:border-white/10 transition-all cursor-default flex flex-col gap-4">
                <div className={`h-10 w-10 flex items-center justify-center rounded-lg bg-white/5 text-2xl group-hover:scale-110 transition-transform`}>
                   {feature.icon}
                </div>
                <div>
                    <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
                    <p className="text-sm text-gray-500 leading-relaxed group-hover:text-gray-400 transition-colors">
                    {feature.desc}
                    </p>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* --- 4. INSTRUCTOR SECTION --- */}
        <div className="mb-24">
           <div className="max-w-5xl mx-auto bg-gradient-to-br from-[#0A0A0A] to-[#111] border border-white/10 rounded-3xl p-8 sm:p-12 relative overflow-hidden">
              {/* Glow */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-[100px] pointer-events-none" />
              
              <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
                 
                 {/* Image */}
                 <div className="shrink-0 relative">
                    <div className="h-48 w-48 sm:h-56 sm:w-56 rounded-full border-4 border-white/5 overflow-hidden shadow-2xl">
                        {/* Replace with your instructor image in public folder */}
                        <Image src="/mentor.png" alt="CTO Bhaiya" width={300} height={300} className="object-cover h-full w-full" />
                    </div>
                    <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-[#0A0A0A] border border-white/10 px-4 py-1 rounded-full text-xs font-bold text-white whitespace-nowrap shadow-lg">
                        CTO Bhaiya
                    </div>
                 </div>

                 {/* Bio */}
                 <div className="flex-1 text-center md:text-left space-y-6">
                    <div>
                        <h2 className="text-3xl font-bold text-white mb-2">Meet the Instructor</h2>
                        <p className="text-gray-400 text-lg">"I focus on real interview problem-solving, not just theory. My goal is to bridge the gap between college and industry expectations."</p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        {[
                            { label: "NIT Surathkal", sub: "B.Tech Alumni", icon: "🎓" },
                            { label: "Ex-CTO", sub: "Engineering Leader", icon: "🧠" },
                            { label: "CEO", sub: "NextGen CTO", icon: "🚀" },
                            { label: "Experience", sub: "Adobe, Intuit, Monet", icon: "💼" },
                            { label: "YouTube", sub: "CTO Bhaiya", icon: "📺" },
                        ].map((stat, i) => (
                            <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/5 text-left">
                                <div className="text-xl mb-1">{stat.icon}</div>
                                <div className="text-sm font-bold text-white">{stat.label}</div>
                                <div className="text-[10px] text-gray-500 uppercase">{stat.sub}</div>
                            </div>
                        ))}
                    </div>
                 </div>
              </div>
           </div>
        </div>

        {/* --- 5. REVENUE MODEL (Transparent) --- */}
        <div className="mb-24 text-center max-w-2xl mx-auto">
             <h2 className="text-2xl font-bold text-white mb-6">Transparent Pricing Model</h2>
             <div className="p-1 rounded-2xl bg-gradient-to-r from-blue-500/20 to-purple-500/20">
                 <div className="bg-[#0A0A0A] rounded-xl p-8 border border-white/10">
                     <h3 className="text-3xl font-black text-white mb-2">FREE</h3>
                     <p className="text-gray-400 mb-6">For Learning & Community</p>
                     <ul className="space-y-3 text-sm text-gray-300 text-left mx-auto max-w-xs mb-8">
                        <li className="flex gap-2"><span>✅</span> Access to all courses</li>
                        <li className="flex gap-2"><span>✅</span> Join cohort discussions</li>
                        <li className="flex gap-2"><span>✅</span> Participate in BPL Hackathons</li>
                     </ul>
                     <p className="text-xs text-gray-500 italic border-t border-white/10 pt-4">
                        * Optional paid services available only for 1:1 mentorship & career support.
                     </p>
                 </div>
             </div>
        </div>

        {/* --- 6. FAQ --- */}
        <div className="mb-24 max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold text-white text-center mb-10">Common Questions</h2>
            <div className="space-y-4">
                {[
                    { q: "Is this really free?", a: "Yes. The learning content, cohort access, and community are 100% free. We only charge for optional personalized career services." },
                    { q: "Do I get a certificate?", a: "No. Certificates don't get you hired. Skills do. We focus on building projects that you can show on your resume." },
                    { q: "Who is this for?", a: "Engineering students and early professionals who want structured learning without the fluff." },
                ].map((faq, i) => (
                    <details key={i} className="group p-4 rounded-xl bg-white/5 border border-white/5 open:bg-white/[0.08] transition-all">
                        <summary className="font-bold text-white cursor-pointer flex justify-between items-center list-none">
                            {faq.q}
                            <span className="text-gray-500 group-open:rotate-180 transition-transform">▼</span>
                        </summary>
                        <p className="mt-4 text-sm text-gray-400 leading-relaxed">
                            {faq.a}
                        </p>
                    </details>
                ))}
            </div>
        </div>

        {/* --- 7. FINAL CTA --- */}
        <div className="text-center py-12 border-t border-white/5">
             <h2 className="text-3xl font-bold text-white mb-6">Ready to stop learning alone?</h2>
             <Link href="/auth/signup">
                <Button size="lg" className="px-10 h-14 text-lg bg-white text-black hover:bg-gray-200 font-bold border-0 shadow-2xl shadow-blue-500/20">
                    Join the Cohort Now
                </Button>
             </Link>
             <p className="mt-4 text-sm text-gray-500">No credit card required. Starts immediately.</p>
        </div>

      </Container>
      
      <Footer />
    </AppShell>
  );
}