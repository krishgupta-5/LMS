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

      <Container className="pt-24 sm:pt-32 pb-20">
        
        {/* --- HERO SECTION --- */}
        <div className="flex flex-col items-center text-center gap-8 mb-24">
          
          <div className="inline-flex items-center gap-2 rounded-full border border-yellow-500/20 bg-yellow-900/10 px-4 py-1.5 text-xs font-bold text-yellow-400 uppercase tracking-widest">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-yellow-500"></span>
              </span>
              Season 5 Registration Open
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
             The ultimate coding showdown. <span className="text-white font-bold">Draft your team, build real-world products, and win glory.</span> This isn't just a hackathon; it's a war for code supremacy.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-4 w-full sm:w-auto justify-center">
            {/* 1. Register Button */}
            {/* Added 'rounded-xl' and 'border border-yellow-500' to match the link's structure perfectly */}
            <Button 
                size="lg" 
                className="w-full sm:w-auto h-14 px-8 text-lg font-bold bg-yellow-500 text-black hover:bg-yellow-400 shadow-[0_0_30px_-5px_rgba(234,179,8,0.4)] border border-yellow-500 rounded-xl"
            >
                Register Team
            </Button>
            
            {/* 2. Leaderboard Link */}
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
                    { title: "Real Projects", desc: "No toy apps. Build scalable systems that solve real problems.", icon: "🏗️" },
                    { title: "Team Drafts", desc: "Form squads of 4. Roles: Frontend, Backend, DevOps, Design.", icon: "⚔️" },
                    { title: "Cash Prizes", desc: "Total prize pool of ₹1,00,000 for the winning alliance.", icon: "💰" },
                ].map((feature, i) => (
                    <Card key={i} className="p-8 border-white/10 bg-[#0A0A0A] hover:border-yellow-500/30 transition-all group">
                        <div className="h-14 w-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform">
                            {feature.icon}
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                        <p className="text-gray-400 leading-relaxed">{feature.desc}</p>
                    </Card>
                ))}
            </div>
        </div>

        {/* --- 2. CURRENT HACKATHON (The Problem) --- */}
        <div className="grid lg:grid-cols-12 gap-12 items-start mb-32">
            <div className="lg:col-span-8">
                <div className="flex items-center gap-4 mb-8">
                    <h2 className="text-3xl font-black text-white uppercase tracking-tight">Current Season: <span className="text-yellow-500">FinTech Revolution</span></h2>
                    <div className="h-px flex-1 bg-white/10"></div>
                </div>

                {/* Problem Statement Card */}
                <div className="rounded-3xl border border-white/10 bg-[#0A0A0A] overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-32 bg-yellow-500/10 blur-[100px] pointer-events-none"></div>
                    
                    <div className="p-8 md:p-10 relative z-10">
                        <div className="inline-flex items-center gap-2 mb-6 rounded bg-yellow-500/10 border border-yellow-500/20 px-3 py-1 text-xs font-bold text-yellow-500 uppercase tracking-widest">
                            Problem Statement
                        </div>
                        
                        <h3 className="text-2xl font-bold text-white mb-4">Build a Decentralized Peer-to-Peer Lending Platform</h3>
                        
                        <div className="space-y-4 text-gray-400 leading-relaxed">
                            <p>
                                Traditional banking is slow. Your task is to build a platform where users can lend and borrow money directly using Smart Contracts or a robust centralized ledger.
                            </p>
                            <ul className="space-y-2 mt-4">
                                <li className="flex gap-3"><span className="text-yellow-500 font-bold">✓</span> <span className="text-gray-300">Must handle concurrent transactions safely.</span></li>
                                <li className="flex gap-3"><span className="text-yellow-500 font-bold">✓</span> <span className="text-gray-300">Include a credit scoring algorithm based on user history.</span></li>
                                <li className="flex gap-3"><span className="text-yellow-500 font-bold">✓</span> <span className="text-gray-300">Real-time dashboard for interest tracking.</span></li>
                            </ul>
                        </div>

                        <div className="mt-8 pt-8 border-t border-white/5 flex flex-wrap gap-8">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-widest text-gray-500">Deadline</p>
                                <p className="text-xl font-bold text-white mt-1">Oct 25, 11:59 PM</p>
                            </div>
                            <div>
                                <p className="text-xs font-bold uppercase tracking-widest text-gray-500">Tech Stack</p>
                                <p className="text-xl font-bold text-white mt-1">Open Choice</p>
                            </div>
                            <div>
                                <p className="text-xs font-bold uppercase tracking-widest text-gray-500">Prize</p>
                                <p className="text-xl font-bold text-yellow-500 mt-1">₹50,000</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Sidebar: Rules */}
            <div className="lg:col-span-4 space-y-8">
                 <div className="rounded-2xl border border-white/10 bg-[#0A0A0A] p-8">
                    <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-wider">Rule Book</h3>
                    <div className="space-y-6">
                        {[
                            { title: "Team Size", desc: "Minimum 2, Maximum 4 members." },
                            { title: "Originality", desc: "No pre-built templates. 0% Plagiarism." },
                            { title: "Submission", desc: "GitHub Repo + Deployed Link required." },
                            { title: "Demo", desc: "3-minute video pitch or live demo." }
                        ].map((rule, i) => (
                            <div key={i} className="flex gap-4">
                                <div className="text-yellow-500 font-bold text-lg">{i + 1}.</div>
                                <div>
                                    <h4 className="font-bold text-white text-sm">{rule.title}</h4>
                                    <p className="text-xs text-gray-500 mt-1">{rule.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                 </div>

                 <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-yellow-900/20 to-black p-8 text-center">
                    <h3 className="text-xl font-bold text-white mb-2">Ready to Compete?</h3>
                    <p className="text-sm text-gray-400 mb-6">Slots are filling up fast.</p>
                    <Button fullWidth className="bg-white text-black hover:bg-gray-200 font-bold">
                        Join BPL Season 5
                    </Button>
                 </div>
            </div>
        </div>

      </Container>
      <Footer />
    </AppShell>
  );
}