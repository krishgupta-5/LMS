import AppShell from "@/components/ui/AppShell";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import Footer from "@/components/layout/Footer";
import Image from "next/image";

export const dynamic = "force-dynamic";

export default function CommunityPage() {
  return (
    <AppShell>
      {/* 1. BACKGROUND GLOWS */}
      <div className="fixed top-0 left-0 right-0 h-full bg-[#02040a] -z-50" />
      <div className="fixed top-[-20%] left-1/2 -translate-x-1/2 h-[600px] w-[800px] bg-green-600/10 blur-[150px] -z-40 pointer-events-none" />
      <div className="fixed bottom-0 right-0 h-[500px] w-[500px] bg-blue-600/5 blur-[150px] -z-40 pointer-events-none" />

      <Container className="pt-24 sm:pt-32 pb-20">
        
        {/* --- HERO SECTION --- */}
        <div className="flex flex-col items-center text-center gap-8 mb-24">
          
          <div className="inline-flex items-center gap-2 rounded-full border border-green-500/20 bg-green-900/10 px-4 py-1.5 text-xs font-bold text-green-400 uppercase tracking-widest">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              2,500+ Active Members
          </div>

          <div className="space-y-2">
            <h1 className="text-5xl sm:text-7xl md:text-8xl font-black text-white leading-[0.9] tracking-tighter uppercase">
              JOIN THE <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-600">
                SQUAD
              </span>
            </h1>
          </div>

          <p className="text-xl text-gray-400 leading-relaxed max-w-2xl mx-auto">
             Don't code alone. Connect with other engineers, find accountability partners, and participate in the <span className="text-white font-bold">Babua Premier League (BPL)</span>.
          </p>

          <div className="mt-4">
            <a href="https://whatsapp.com" target="_blank" rel="noreferrer">
                <Button size="lg" className="bg-[#25D366] hover:bg-[#128C7E] text-black font-bold h-14 px-8 text-lg shadow-[0_0_30px_-5px_rgba(37,211,102,0.4)] border-0">
                    <svg className="w-6 h-6 mr-2" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.463 1.065 2.876 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
                    Join WhatsApp Community
                </Button>
            </a>
          </div>
        </div>

        {/* --- MAIN GRID LAYOUT --- */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            
            {/* LEFT COLUMN: FEED (8 Cols) */}
            <div className="lg:col-span-8 space-y-12">
                
                {/* 1. ANNOUNCEMENTS */}
                <section>
                    <div className="flex items-center gap-4 mb-6">
                        <h2 className="text-2xl font-bold text-white tracking-tight">📢 Announcements</h2>
                        <div className="h-px flex-1 bg-white/10"></div>
                    </div>
                    
                    <div className="space-y-4">
                        {[
                            { title: "Server Maintenance Scheduled", date: "2 hours ago", tag: "System", color: "text-red-400 bg-red-500/10 border-red-500/20", desc: "We will be performing upgrades this Sunday from 2 AM to 4 AM IST." },
                            { title: "Hackathon Registration Open!", date: "1 day ago", tag: "Event", color: "text-purple-400 bg-purple-500/10 border-purple-500/20", desc: "Build the next big thing in EdTech. Prizes worth ₹50,000 up for grabs." },
                        ].map((item, i) => (
                            <div key={i} className="group rounded-2xl border border-white/10 bg-[#0A0A0A] p-6 hover:border-white/20 transition-all">
                                <div className="flex items-center justify-between mb-3">
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${item.color}`}>
                                        {item.tag}
                                    </span>
                                    <span className="text-xs text-gray-500">{item.date}</span>
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">{item.title}</h3>
                                <p className="text-gray-400 text-sm leading-relaxed">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* 2. BPL UPDATES */}
                <section>
                    <div className="flex items-center gap-4 mb-6">
                        <h2 className="text-2xl font-bold text-white tracking-tight">🏆 BPL Updates</h2>
                        <div className="h-px flex-1 bg-white/10"></div>
                    </div>
                    
                    {/* Featured Update Card */}
                    <div className="relative rounded-2xl border border-white/10 bg-[#0A0A0A] overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-r from-yellow-600/10 to-orange-600/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="p-8 relative z-10">
                            <div className="flex items-start justify-between">
                                <div>
                                    <h3 className="text-2xl font-black text-white italic uppercase tracking-wider">Season 4 Winners</h3>
                                    <p className="text-gray-400 mt-2 max-w-md">
                                        Congratulations to <span className="text-yellow-400 font-bold">Team Binary</span> for crushing the final System Design round!
                                    </p>
                                </div>
                                <div className="text-4xl">👑</div>
                            </div>
                            
                            <div className="mt-8 flex gap-4 overflow-x-auto pb-2">
                                {[1,2,3,4].map((i) => (
                                    <div key={i} className="h-12 w-12 rounded-full border-2 border-yellow-500/30 bg-black flex items-center justify-center text-xs font-bold text-gray-500">
                                        U{i}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* 3. NEW COURSES */}
                <section>
                    <div className="flex items-center gap-4 mb-6">
                        <h2 className="text-2xl font-bold text-white tracking-tight">🚀 New Courses</h2>
                        <div className="h-px flex-1 bg-white/10"></div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                        {[
                            { title: "Redis for Beginners", level: "Intermediate", icon: "⚡️" },
                            { title: "Advanced Next.js Patterns", level: "Expert", icon: "▲" }
                        ].map((course, i) => (
                            <div key={i} className="flex items-center gap-4 p-4 rounded-xl border border-white/10 bg-[#0A0A0A] hover:bg-white/5 transition-colors cursor-pointer group">
                                <div className="h-12 w-12 rounded-lg bg-white/5 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                                    {course.icon}
                                </div>
                                <div>
                                    <h4 className="font-bold text-white group-hover:text-blue-400 transition-colors">{course.title}</h4>
                                    <p className="text-xs text-gray-500 mt-0.5">{course.level}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

            </div>

            {/* RIGHT COLUMN: SIDEBAR (4 Cols) */}
            <aside className="lg:col-span-4 space-y-8">
                
                {/* RULES CARD */}
                <div className="rounded-2xl border border-white/10 bg-[#0A0A0A] p-6">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-6">Community Rules</h3>
                    <ul className="space-y-4">
                        {[
                            "Be respectful to all members.",
                            "No spam or self-promotion.",
                            "Use threads for code help.",
                            "Help others to earn XP."
                        ].map((rule, i) => (
                            <li key={i} className="flex gap-3 text-sm text-gray-300">
                                <span className="text-blue-500 font-bold">•</span>
                                {rule}
                            </li>
                        ))}
                    </ul>
                </div>

                {/* TOP CONTRIBUTORS */}
                <div className="rounded-2xl border border-white/10 bg-[#0A0A0A] p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-sm font-bold uppercase tracking-widest text-yellow-500">Top Contributors</h3>
                        <span className="text-[10px] bg-white/5 px-2 py-1 rounded text-gray-400">This Week</span>
                    </div>
                    
                    <div className="space-y-4">
                        {[
                            { name: "Anuj Kumar", xp: "12,400 XP", rank: 1 },
                            { name: "Sarah Smith", xp: "9,200 XP", rank: 2 },
                            { name: "Dev Patel", xp: "8,800 XP", rank: 3 },
                            { name: "You", xp: "1,200 XP", rank: 142, me: true },
                        ].map((user, i) => (
                            <div key={i} className={`flex items-center justify-between p-3 rounded-xl ${user.me ? 'bg-blue-500/10 border border-blue-500/20' : 'bg-transparent'}`}>
                                <div className="flex items-center gap-3">
                                    <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold ${
                                        user.rank === 1 ? 'bg-yellow-500 text-black' : 
                                        user.rank === 2 ? 'bg-gray-300 text-black' : 
                                        user.rank === 3 ? 'bg-orange-600 text-white' : 
                                        'bg-white/10 text-gray-400'
                                    }`}>
                                        {user.rank}
                                    </div>
                                    <span className={`text-sm font-medium ${user.me ? 'text-blue-400' : 'text-gray-300'}`}>
                                        {user.name} {user.me && "(Me)"}
                                    </span>
                                </div>
                                <span className="text-xs font-mono text-gray-500">{user.xp}</span>
                            </div>
                        ))}
                    </div>
                </div>

            </aside>

        </div>
      </Container>
      <Footer />
    </AppShell>
  );
}