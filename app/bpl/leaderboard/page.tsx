import AppShell from "@/components/ui/AppShell";
import Container from "@/components/ui/Container";
import Footer from "@/components/layout/Footer";
import Image from "next/image";

// --- MOCK DATA FOR LEADERBOARD ---
const LEADERBOARD_DATA = [
  {
    rank: 1,
    teamName: "Code Mavericks",
    project: "Decentralized Lending",
    members: ["Alice", "Bob", "Charlie", "Dave"],
    stack: ["Solidity", "Next.js", "Polygon"],
    points: 98,
    avatar: "🦁"
  },
  {
    rank: 2,
    teamName: "Pixel Pioneers",
    project: "AI Resume Builder",
    members: ["Eve", "Frank", "Grace"],
    stack: ["OpenAI API", "Python", "React"],
    points: 95,
    avatar: "🚀"
  },
  {
    rank: 3,
    teamName: "Bug Bashers",
    project: "Real-time Collab Tool",
    members: ["Heidi", "Ivan", "Judy"],
    stack: ["Socket.io", "Redis", "Node.js"],
    points: 92,
    avatar: "🐞"
  },
  { rank: 4, teamName: "Null Pointers", project: "E-Commerce Microservices", points: 88, avatar: "💾" },
  { rank: 5, teamName: "Git Push Force", project: "Healthcare CRM", points: 85, avatar: "🏥" },
  { rank: 6, teamName: "CSS Surgeons", project: "3D Portfolio Generator", points: 82, avatar: "🎨" },
  { rank: 7, teamName: "Backend Boys", project: "Custom Database Engine", points: 80, avatar: "⚙️" },
  { rank: 8, teamName: "Script Kiddies", project: "Discord Bot for Schools", points: 78, avatar: "🤖" },
];

export default function LeaderboardPage() {
  return (
    <AppShell>
      {/* BACKGROUND GLOWS */}
      <div className="fixed top-0 left-0 right-0 h-full bg-[#02040a] -z-50" />
      <div className="fixed top-[-20%] left-1/2 -translate-x-1/2 h-[600px] w-[800px] bg-yellow-600/10 blur-[150px] -z-40 pointer-events-none" />
      
      <Container className="pt-24 sm:pt-32 pb-20">
        
        {/* --- HEADER --- */}
        <div className="text-center mb-20">
             <div className="inline-flex items-center gap-2 rounded-full border border-yellow-500/20 bg-yellow-900/10 px-4 py-1.5 text-xs font-bold text-yellow-400 uppercase tracking-widest mb-6">
                Season 5 Results
            </div>
            <h1 className="text-5xl sm:text-7xl font-black text-white tracking-tighter uppercase mb-4">
                Hall of <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">Fame</span>
            </h1>
            <p className="text-gray-400 text-lg">Celebrating the top builders of the BPL Hackathon.</p>
        </div>

        {/* --- TOP 3 PODIUM --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end max-w-5xl mx-auto mb-20 px-4">
            
            {/* Rank 2 */}
            <div className="order-2 md:order-1 relative group">
                <div className="absolute inset-0 bg-gray-400/10 blur-3xl -z-10 rounded-full opacity-50"></div>
                <div className="bg-[#0A0A0A] border border-white/10 rounded-3xl p-6 text-center transform hover:-translate-y-2 transition-transform duration-500 relative overflow-hidden">
                    <div className="absolute top-0 inset-x-0 h-1 bg-gray-400"></div>
                    <div className="text-6xl mb-4 grayscale group-hover:grayscale-0 transition-all">{LEADERBOARD_DATA[1].avatar}</div>
                    <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Rank 2</div>
                    <h3 className="text-2xl font-bold text-white mb-1">{LEADERBOARD_DATA[1].teamName}</h3>
                    <p className="text-sm text-gray-500 mb-4">{LEADERBOARD_DATA[1].project}</p>
                    <div className="inline-block bg-white/5 rounded-lg px-3 py-1 text-xl font-black text-gray-300">
                        {LEADERBOARD_DATA[1].points} PTS
                    </div>
                </div>
            </div>

            {/* Rank 1 */}
            <div className="order-1 md:order-2 relative group z-10 -mt-12 md:-mt-0">
                <div className="absolute inset-0 bg-yellow-500/20 blur-[60px] -z-10 rounded-full"></div>
                <div className="bg-[#0f0f12] border border-yellow-500/30 rounded-3xl p-8 text-center transform scale-105 hover:scale-110 transition-transform duration-500 shadow-2xl shadow-yellow-900/20 relative overflow-hidden">
                     {/* Crown Icon */}
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-4xl animate-bounce">👑</div>
                    
                    <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-yellow-600 via-yellow-400 to-yellow-600"></div>
                    <div className="text-7xl mb-6 mt-4">{LEADERBOARD_DATA[0].avatar}</div>
                    <div className="text-sm font-bold text-yellow-500 uppercase tracking-widest mb-2">Champion</div>
                    <h3 className="text-3xl font-black text-white mb-1">{LEADERBOARD_DATA[0].teamName}</h3>
                    <p className="text-sm text-gray-400 mb-6">{LEADERBOARD_DATA[0].project}</p>
                    <div className="inline-block bg-yellow-500 text-black rounded-xl px-6 py-2 text-3xl font-black shadow-lg shadow-yellow-500/20">
                        {LEADERBOARD_DATA[0].points} PTS
                    </div>
                </div>
            </div>

            {/* Rank 3 */}
            <div className="order-3 relative group">
                <div className="absolute inset-0 bg-orange-700/10 blur-3xl -z-10 rounded-full opacity-50"></div>
                <div className="bg-[#0A0A0A] border border-white/10 rounded-3xl p-6 text-center transform hover:-translate-y-2 transition-transform duration-500 relative overflow-hidden">
                    <div className="absolute top-0 inset-x-0 h-1 bg-orange-700"></div>
                    <div className="text-6xl mb-4 grayscale group-hover:grayscale-0 transition-all">{LEADERBOARD_DATA[2].avatar}</div>
                    <div className="text-xs font-bold text-orange-700 uppercase tracking-widest mb-2">Rank 3</div>
                    <h3 className="text-2xl font-bold text-white mb-1">{LEADERBOARD_DATA[2].teamName}</h3>
                    <p className="text-sm text-gray-500 mb-4">{LEADERBOARD_DATA[2].project}</p>
                    <div className="inline-block bg-white/5 rounded-lg px-3 py-1 text-xl font-black text-orange-700">
                        {LEADERBOARD_DATA[2].points} PTS
                    </div>
                </div>
            </div>
        </div>

        {/* --- FULL LIST --- */}
        <div className="max-w-4xl mx-auto rounded-3xl border border-white/10 bg-[#0A0A0A] overflow-hidden">
            <div className="grid grid-cols-12 gap-4 p-4 border-b border-white/10 bg-white/[0.02] text-xs font-bold text-gray-500 uppercase tracking-wider">
                <div className="col-span-2 text-center">Rank</div>
                <div className="col-span-5">Team Details</div>
                <div className="col-span-3">Project</div>
                <div className="col-span-2 text-right">Points</div>
            </div>

            <div className="divide-y divide-white/5">
                {LEADERBOARD_DATA.slice(3).map((team) => (
                    <div key={team.rank} className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-white/[0.02] transition-colors group">
                        <div className="col-span-2 text-center font-black text-xl text-gray-600 group-hover:text-white transition-colors">
                            #{team.rank}
                        </div>
                        <div className="col-span-5 flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-white/5 flex items-center justify-center text-xl">
                                {team.avatar}
                            </div>
                            <span className="font-bold text-white text-base">{team.teamName}</span>
                        </div>
                        <div className="col-span-3 text-sm text-gray-400">
                            {team.project}
                        </div>
                        <div className="col-span-2 text-right font-bold text-white text-lg">
                            {team.points}
                        </div>
                    </div>
                ))}
            </div>
        </div>

      </Container>
      <Footer />
    </AppShell>
  );
}