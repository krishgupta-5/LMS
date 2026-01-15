import AppShell from "@/components/ui/AppShell";
import Container from "@/components/ui/Container";
import Footer from "@/components/layout/Footer";
import { getGlobalLeaderboard } from "@/services/progress.service";
import { Megaphone, Trophy, Rocket, Users, MessageCircle, Star, AlertCircle, Send, Crown, Lock, Calendar, Code, ExternalLink, Activity } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CommunityPage() {
  const leaderboard = await getGlobalLeaderboard();
  
  console.log("Leaderboard data received:", leaderboard);
  console.log("First user data:", leaderboard[0]);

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

      <Container className="pt-12 sm:pt-20 pb-32 relative z-10">
        
        {/* --- HERO SECTION --- */}
        <div className="flex flex-col items-center text-center gap-10 mb-32">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-950/30 px-5 py-2 text-[11px] font-bold text-red-500 uppercase tracking-widest backdrop-blur-md shadow-[0_0_15px_-5px_rgba(220,38,38,0.5)]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
            Babua Community • Live
          </div>

          {/* Title */}
          <h1 className="text-6xl sm:text-8xl md:text-9xl font-black italic tracking-tighter uppercase leading-[0.85] drop-shadow-2xl text-white">
            JOIN THE <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-b from-red-500 to-red-700">
              COMMUNITY
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-xl text-zinc-400 max-w-2xl font-medium leading-relaxed">
            Learn together, stay accountable, and participate in hackathons
            with the <span className="text-white">Babua Community</span>.
          </p>

          {/* --- ACTION BUTTONS --- */}
          <div className="flex flex-col sm:flex-row gap-6 w-full max-w-lg justify-center mt-4">
            
            {/* WhatsApp Button (Warning: Full) */}
            <div className="relative group w-full">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 bg-yellow-500 text-black text-[10px] font-black uppercase px-2 py-1 rounded shadow-lg flex items-center gap-1 whitespace-nowrap border border-yellow-400">
                   <AlertCircle className="w-3 h-3" /> Group Full
                </div>
                <a
                    href="https://chat.whatsapp.com/BTlYJt2pCxj1m3H4aJZOGX"
                    target="_blank"
                    rel="noreferrer"
                    className="w-full flex items-center justify-center gap-3 px-8 py-4 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-400 font-black uppercase italic tracking-wider text-sm rounded transform skew-x-[-10deg] transition-all opacity-80 hover:opacity-100"
                >
                    <div className="skew-x-[10deg] flex items-center gap-2">
                        <MessageCircle className="w-5 h-5" />
                        WhatsApp
                    </div>
                </a>
            </div>

            {/* Telegram Button (Primary + Coming Soon) */}
            <div className="relative group w-full">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 bg-blue-500 text-white text-[10px] font-black uppercase px-2 py-1 rounded shadow-lg flex items-center gap-1 whitespace-nowrap animate-pulse border border-blue-400">
                   <Lock className="w-3 h-3" /> Coming Soon
                </div>
                <button
                    type="button"
                    title="Coming Soon!"
                    className="w-full cursor-not-allowed flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-500 text-white font-black uppercase italic tracking-wider text-sm rounded transform skew-x-[-10deg] shadow-[0_0_30px_rgba(59,130,246,0.4)]"
                >
                    <div className="skew-x-[10deg] flex items-center gap-2">
                        <Send className="w-5 h-5 fill-current" />
                        Join Telegram
                    </div>
                </button>
                <p className="absolute -bottom-6 w-full text-center text-[10px] text-zinc-500 font-mono">
                    *Redirecting to Telegram soon
                </p>
            </div>
          </div>
        </div>

        {/* --- MAIN GRID --- */}
        <div className="grid gap-16 lg:grid-cols-12 lg:items-start">
          
          {/* RIGHT: LEADERBOARD & EVENTS (Sidebar) */}
          <aside className="lg:col-span-4 lg:order-2 space-y-8 sticky top-24">
            
            {/* 1. RANK BOARD */}
            <div className="rounded-3xl border border-red-500/30 bg-[#0a0a0a] relative overflow-hidden shadow-2xl shadow-red-900/20">
              <div className="absolute top-0 right-0 p-24 bg-red-600/10 blur-[80px] pointer-events-none"></div>
              
              {/* Header */}
              <div className="p-6 border-b border-red-500/10 bg-gradient-to-r from-red-950/20 to-transparent">
                  <h3 className="text-sm font-black uppercase tracking-widest text-red-500 flex items-center gap-2">
                    <Crown className="w-4 h-4 fill-current" /> Top Contributors
                  </h3>
              </div>

              {/* List */}
              <div className="p-4 space-y-3 relative z-10">
                {leaderboard.length === 0 ? (
                  <div className="text-sm text-zinc-500 text-center py-12 border border-dashed border-zinc-800 rounded-xl">
                    <Trophy className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    No champions yet.<br/>Start contributing!
                  </div>
                ) : (
                  leaderboard.map((user, i) => {
                    // Dynamic Styles for Top 3
                    let rankStyle = "bg-zinc-900/50 border-zinc-800 text-zinc-500";
                    let rankIcon = null;
                    let textStyle = "text-zinc-300";

                    if (i === 0) { // Gold
                        rankStyle = "bg-yellow-500/10 border-yellow-500/50 shadow-[0_0_15px_rgba(234,179,8,0.1)]";
                        textStyle = "text-yellow-500";
                        rankIcon = <Crown className="w-3 h-3 text-yellow-500 fill-current" />;
                    } else if (i === 1) { // Silver
                        rankStyle = "bg-slate-300/10 border-slate-300/40";
                        textStyle = "text-slate-300";
                    } else if (i === 2) { // Bronze
                        rankStyle = "bg-orange-600/10 border-orange-600/40";
                        textStyle = "text-orange-400";
                    }

                    return (
                        <div
                        key={i}
                        className={`flex items-center justify-between p-3 rounded-xl border transition-transform hover:scale-[1.02] ${rankStyle}`}
                        >
                        <div className="flex items-center gap-4">
                            <div className={`h-8 w-8 rounded-lg flex items-center justify-center text-xs font-black bg-black/40 border border-white/5 ${textStyle}`}>
                                {rankIcon || `#${user.rank}`}
                            </div>
                            <div className="flex flex-col">
                                <span className={`text-sm font-bold truncate max-w-[120px] ${i < 3 ? 'text-white' : 'text-zinc-400'}`}>
                                    {user.displayName}
                                </span>
                            </div>
                        </div>
                        <span className={`text-xs font-black uppercase tracking-wider ${textStyle}`}>
                            {user.xp} XP
                        </span>
                        </div>
                    );
                  })
                )}
              </div>
              
              {/* Footer of Card */}
              <div className="p-4 border-t border-zinc-800 bg-zinc-900/30 text-center">
                  <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">
                    Updates every 24h
                  </p>
              </div>
            </div>

            {/* 2. UPCOMING EVENTS */}
            <div className="rounded-2xl border border-zinc-800 bg-[#09090b] p-6">
               <h3 className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-6 flex items-center gap-2">
                <Calendar className="w-4 h-4" /> Upcoming Events
               </h3>
               <div className="space-y-4">
                    <div className="flex gap-4 items-start pb-4 border-b border-zinc-800">
                        <div className="bg-zinc-800 text-zinc-400 rounded-lg p-2 text-center min-w-[50px]">
                            <span className="block text-xs font-bold uppercase">Jan</span>
                            <span className="block text-xl font-black text-white">15</span>
                        </div>
                        <div>
                            <h4 className="text-white font-bold text-sm">BPL Submission Deadline</h4>
                            <p className="text-xs text-red-400 mt-1 font-medium">11:00 PM Tonight</p>
                        </div>
                    </div>
                    <div className="flex gap-4 items-start">
                         <div className="bg-zinc-800 text-zinc-400 rounded-lg p-2 text-center min-w-[50px]">
                            <span className="block text-xs font-bold uppercase">Feb</span>
                            <span className="block text-xl font-black text-white">10</span>
                        </div>
                        <div>
                            <h4 className="text-white font-bold text-sm">Live AI/ML Cohort</h4>
                            <p className="text-xs text-zinc-500 mt-1 font-medium">Zoom Call • Free</p>
                        </div>
                    </div>
               </div>
            </div>

            {/* 3. COMMUNITY RULES */}
            <div className="rounded-2xl border border-zinc-800 bg-[#09090b] p-8">
              <h3 className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-6 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" /> Community Rules
              </h3>
              <ul className="space-y-4 text-sm font-medium text-zinc-400">
                {[
                    "Be respectful to all members",
                    "No spam or self-promotion",
                    "Help others and collaborate",
                    "Stay on-topic and constructive"
                ].map((rule, i) => (
                    <li key={i} className="flex gap-3 items-center">
                        <div className="w-1 h-1 rounded-full bg-red-600 shrink-0" />
                        {rule}
                    </li>
                ))}
              </ul>
            </div>

          </aside>

          {/* LEFT: FEED (Announcements, Projects, Courses) */}
          <div className="lg:col-span-8 lg:order-1 space-y-16">

            {/* ANNOUNCEMENTS */}
            <section>
              <div className="flex items-center gap-4 mb-8">
                <div className="p-2 bg-red-600 rounded text-white shadow-lg shadow-red-600/20"><Megaphone className="w-5 h-5" /></div>
                <h2 className="text-3xl font-black italic text-white uppercase tracking-tight">Announcements</h2>
                <div className="h-px flex-1 bg-gradient-to-r from-zinc-800 to-transparent"></div>
              </div>

              <div className="rounded-3xl border border-zinc-800 bg-[#09090b] p-8 relative overflow-hidden group hover:border-red-500/30 transition-colors">
                <div className="absolute top-0 right-0 p-32 bg-red-600/5 blur-[80px] pointer-events-none group-hover:bg-red-600/10 transition-colors"></div>
                
                <div className="relative z-10">
                    <div className="flex items-center justify-between mb-6">
                        <span className="inline-flex items-center gap-2 px-3 py-1 rounded bg-red-500/10 border border-red-500/20 text-[10px] font-bold uppercase tracking-widest text-red-500">
                            <AlertCircle className="w-3 h-3" /> Important Update
                        </span>
                        <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Today</span>
                    </div>

                    <h3 className="text-2xl sm:text-3xl font-bold text-white mb-6">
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
                        <p className="italic text-zinc-500 mt-4 border-l-2 border-zinc-700 pl-4">
                            "Make sure you submit whatever you have built so far."
                        </p>
                    </div>
                </div>
              </div>
            </section>

             {/* PROJECT SPOTLIGHT */}
            <section>
                <div className="flex items-center gap-4 mb-8">
                    <div className="p-2 bg-zinc-800 rounded text-zinc-400"><Star className="w-5 h-5" /></div>
                    <h2 className="text-3xl font-black italic text-white uppercase tracking-tight">Project Spotlight</h2>
                    <div className="h-px flex-1 bg-gradient-to-r from-zinc-800 to-transparent"></div>
                </div>

                <div className="rounded-2xl border border-zinc-800 bg-[#09090b] p-1 overflow-hidden">
                    <div className="bg-zinc-900/50 p-6 md:p-8 rounded-xl flex flex-col md:flex-row gap-8 items-center">
                         <div className="w-full md:w-1/3 aspect-video bg-zinc-800 rounded-lg border border-zinc-700 flex items-center justify-center relative overflow-hidden group">
                             <div className="absolute inset-0 bg-gradient-to-tr from-red-600/20 to-transparent opacity-50"></div>
                             <Code className="w-12 h-12 text-zinc-600 group-hover:text-red-500 transition-colors" />
                         </div>
                         <div className="flex-1">
                             <div className="flex justify-between items-start mb-2">
                                <h3 className="text-xl font-bold text-white">Babua LMS Dashboard</h3>
                                <span className="px-2 py-0.5 rounded bg-green-500/10 text-green-500 border border-green-500/20 text-[10px] font-bold uppercase tracking-wider">Winner</span>
                             </div>
                             <p className="text-sm text-zinc-400 mb-6 leading-relaxed">
                                 A clean, scalable LMS built with Next.js and Postgres. Features cohort management, assignment tracking, and dark mode.
                             </p>
                             <div className="flex gap-4">
                                 <button className="text-xs font-bold uppercase tracking-wider text-white hover:text-red-500 flex items-center gap-2 transition-colors">
                                     <ExternalLink className="w-3 h-3" /> View Demo
                                 </button>
                                 <button className="text-xs font-bold uppercase tracking-wider text-zinc-500 hover:text-white flex items-center gap-2 transition-colors">
                                     <Code className="w-3 h-3" /> Source Code
                                 </button>
                             </div>
                         </div>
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

              <div className="grid sm:grid-cols-2 gap-6">
                {[
                  { title: "AI / ML Fundamentals", level: "Beginner → Intermediate", icon: "🤖", color: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
                  { title: "System Design Cohort", level: "Intermediate", icon: "🧠", color: "text-purple-400 bg-purple-500/10 border-purple-500/20" },
                ].map((course, i) => (
                  <div
                    key={i}
                    className="group flex items-center gap-5 p-6 rounded-2xl border border-zinc-800 bg-[#09090b] hover:border-red-500/30 hover:-translate-y-1 transition-all"
                  >
                    <div className={`h-16 w-16 rounded-2xl flex items-center justify-center text-3xl border ${course.color}`}>
                      {course.icon}
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-lg group-hover:text-red-500 transition-colors">{course.title}</h4>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mt-2">{course.level}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

          </div>
        </div>
      </Container>
      <Footer />
    </AppShell>
  );
}