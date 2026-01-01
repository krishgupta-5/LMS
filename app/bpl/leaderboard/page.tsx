"use client";

import { useState } from "react";
import AppShell from "@/components/ui/AppShell";
import Container from "@/components/ui/Container";
import Footer from "@/components/layout/Footer";
import Image from "next/image";

// --- MOCK DATA ---
const LEADERBOARD_DATA = [
  { rank: 1, teamName: "Code Mavericks", project: "Decentralized Lending", points: 98, avatar: "🦁" },
  { rank: 2, teamName: "Pixel Pioneers", project: "AI Resume Builder", points: 95, avatar: "🚀" },
  { rank: 3, teamName: "Bug Bashers", project: "Real-time Collab Tool", points: 92, avatar: "🐞" },
  { rank: 4, teamName: "Null Pointers", project: "E-Commerce Microservices", points: 88, avatar: "💾" },
  { rank: 5, teamName: "Git Push Force", project: "Healthcare CRM", points: 85, avatar: "🏥" },
  { rank: 6, teamName: "CSS Surgeons", project: "3D Portfolio Generator", points: 82, avatar: "🎨" },
  { rank: 7, teamName: "Backend Boys", project: "Custom Database Engine", points: 80, avatar: "⚙️" },
  { rank: 8, teamName: "Script Kiddies", project: "Discord Bot for Schools", points: 78, avatar: "🤖" },
];

export default function LeaderboardPage() {
  // Toggle this to TRUE to simulate the "Results Announced" state
  const [resultsLive, setResultsLive] = useState(false);

  // Helper class to blur data if results aren't live yet
  const blurClass = resultsLive ? "" : "blur-[6px] select-none opacity-60 transition-all duration-700";

  return (
    <AppShell>
      {/* BACKGROUND GLOWS */}
      <div className="fixed top-0 left-0 right-0 h-full bg-[#02040a] -z-50" />
      <div className="fixed top-[-20%] left-1/2 -translate-x-1/2 h-[600px] w-[800px] bg-yellow-600/10 blur-[150px] -z-40 pointer-events-none" />
      
      <Container className="pt-2 sm:pt-4 pb-20 relative">
        
        {/* --- DEV TOGGLE (For Demo/Hackathon Judges) --- */}
        <div className="absolute top-4 right-4 z-50">
            <button 
                onClick={() => setResultsLive(!resultsLive)}
                className="text-[10px] uppercase tracking-widest font-bold text-white/20 hover:text-white border border-white/5 px-3 py-1 rounded-full hover:bg-white/10 transition-all"
            >
                {resultsLive ? "Hide Results" : "Simulate Results"}
            </button>
        </div>

        {/* --- HEADER --- */}
        <div className="text-center mb-16 relative z-10">
             <div className="inline-flex items-center gap-2 rounded-full border border-yellow-500/20 bg-yellow-900/10 px-4 py-1.5 text-xs font-bold text-yellow-400 uppercase tracking-widest mb-6">
                Season 1 Results
            </div>
            
            <h1 className="text-5xl sm:text-7xl font-black text-white tracking-tighter uppercase mb-4">
                Hall of <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">Fame</span>
            </h1>
            
            {/* Status Indicator */}
            {!resultsLive ? (
                <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-xl animate-pulse">
                    <div className="h-2 w-2 bg-yellow-500 rounded-full animate-ping" />
                    <span className="text-gray-400 text-sm font-medium">Judges are calculating final scores...</span>
                </div>
            ) : (
                <p className="text-gray-400 text-lg animate-in fade-in slide-in-from-bottom-2">
                    Congratulations to all the winners! 🏆
                </p>
            )}
        </div>

        {/* --- TOP 3 PODIUM --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end max-w-5xl mx-auto mb-24 px-4 relative z-10">
            
            {/* Rank 2 */}
            <div className="order-2 md:order-1 relative group">
                <div className="bg-[#0A0A0A] border border-white/10 rounded-3xl p-6 text-center relative overflow-hidden">
                    <div className="absolute top-0 inset-x-0 h-1 bg-gray-400"></div>
                    <div className="text-6xl mb-4 grayscale opacity-80">{LEADERBOARD_DATA[1].avatar}</div>
                    
                    <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Rank 2</div>
                    
                    {/* Blurring Data */}
                    <h3 className={`text-2xl font-bold text-white mb-1 ${blurClass}`}>{LEADERBOARD_DATA[1].teamName}</h3>
                    <p className={`text-sm text-gray-500 mb-4 ${blurClass}`}>{LEADERBOARD_DATA[1].project}</p>
                    
                    <div className={`inline-block bg-white/5 rounded-lg px-3 py-1 text-xl font-black text-gray-300 ${blurClass}`}>
                        {LEADERBOARD_DATA[1].points} PTS
                    </div>
                </div>
            </div>

            {/* Rank 1 */}
            <div className="order-1 md:order-2 relative group z-10 -mt-12 md:-mt-0">
                <div className="absolute inset-0 bg-yellow-500/20 blur-[60px] -z-10 rounded-full opacity-50"></div>
                <div className="bg-[#0f0f12] border border-yellow-500/30 rounded-3xl p-8 pt-12 text-center shadow-2xl shadow-yellow-900/20 relative overflow-hidden">
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 text-5xl animate-bounce drop-shadow-[0_0_20px_rgba(250,204,21,0.8)]">👑</div>
                    <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-yellow-600 via-yellow-400 to-yellow-600"></div>
                    
                    <div className="text-7xl mb-6 mt-4 opacity-100">{LEADERBOARD_DATA[0].avatar}</div>
                    <div className="text-sm font-bold text-yellow-500 uppercase tracking-widest mb-2">Champion</div>
                    
                    {/* Blurring Data */}
                    <h3 className={`text-3xl font-black text-white mb-1 ${blurClass}`}>{LEADERBOARD_DATA[0].teamName}</h3>
                    <p className={`text-sm text-gray-400 mb-6 ${blurClass}`}>{LEADERBOARD_DATA[0].project}</p>
                    
                    <div className={`inline-block bg-yellow-500 text-black rounded-xl px-6 py-2 text-3xl font-black shadow-lg shadow-yellow-500/20 ${blurClass}`}>
                        {LEADERBOARD_DATA[0].points} PTS
                    </div>
                </div>
            </div>

            {/* Rank 3 */}
            <div className="order-3 relative group">
                <div className="bg-[#0A0A0A] border border-white/10 rounded-3xl p-6 text-center relative overflow-hidden">
                    <div className="absolute top-0 inset-x-0 h-1 bg-orange-700"></div>
                    <div className="text-6xl mb-4 grayscale opacity-80">{LEADERBOARD_DATA[2].avatar}</div>
                    
                    <div className="text-xs font-bold text-orange-700 uppercase tracking-widest mb-2">Rank 3</div>
                    
                    {/* Blurring Data */}
                    <h3 className={`text-2xl font-bold text-white mb-1 ${blurClass}`}>{LEADERBOARD_DATA[2].teamName}</h3>
                    <p className={`text-sm text-gray-500 mb-4 ${blurClass}`}>{LEADERBOARD_DATA[2].project}</p>
                    
                    <div className={`inline-block bg-white/5 rounded-lg px-3 py-1 text-xl font-black text-orange-700 ${blurClass}`}>
                        {LEADERBOARD_DATA[2].points} PTS
                    </div>
                </div>
            </div>
        </div>

        {/* --- FULL LIST --- */}
        <div className="max-w-4xl mx-auto rounded-3xl border border-white/10 bg-[#0A0A0A] overflow-hidden relative z-10">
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
                            {/* Blurring Name */}
                            <span className={`font-bold text-white text-base ${blurClass}`}>{team.teamName}</span>
                        </div>
                        <div className={`col-span-3 text-sm text-gray-400 ${blurClass}`}>
                            {team.project}
                        </div>
                        <div className={`col-span-2 text-right font-bold text-white text-lg ${blurClass}`}>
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