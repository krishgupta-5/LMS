'use client';

import { useState, useEffect } from 'react';
import AppShell from '@/components/ui/AppShell';
import Container from '@/components/ui/Container';
import Footer from '@/components/layout/Footer';
import { Trophy, Crown, Medal, ExternalLink, Timer, Users, Star, Heart } from 'lucide-react';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

// Match the type from Admin Dashboard
interface LeaderboardTeam {
  rank: number;
  displayName?: string;
  teamName: string;
  members: string;
  score: number;
  xp?: number;
  photoURL?: string;
  projectLink?: string;
}

export const dynamic = 'force-dynamic';

export default function LeaderboardPage() {
  const [teams, setTeams] = useState<LeaderboardTeam[]>([]);
  const [loading, setLoading] = useState(true);

  // Toggle this to TRUE to simulate the "Results Announced" state
  const [resultsLive, setResultsLive] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        // Fetch from the specific Hackathon Results document
        const docRef = doc(db, 'hackathon', 'results');
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          const sortedTeams = data.teams
            ? data.teams.sort((a: LeaderboardTeam, b: LeaderboardTeam) => a.rank - b.rank)
            : [];
          setTeams(sortedTeams);
          setResultsLive(data.resultsLive || false);
        } else {
          setTeams([]);
          setResultsLive(false);
        }
      } catch (error) {
        console.error('Failed to fetch leaderboard:', error);
        setResultsLive(false);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  // Helper class to blur data if results aren't live yet
  const blurClass = resultsLive
    ? ""
    : "blur-[8px] select-none opacity-50 grayscale transition-all duration-700";

  if (loading) {
    return (
      <AppShell>
        <Container className="pt-8 sm:pt-16 pb-20">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-zinc-400 animate-pulse">Loading results...</div>
          </div>
        </Container>
      </AppShell>
    );
  }

  // Split Top 3 and Rest
  const topThree = teams.filter(t => t.rank <= 3);
  const restOfTeams = teams.filter(t => t.rank > 3);

  // Helper to get Top 3 by specific rank (since array index might not match rank if rank 1 is missing)
  const getRank = (r: number) => topThree.find(t => t.rank === r);

  return (
    <AppShell>
      {/* --- BACKGROUND GRID (Yellow Theme) --- */}
      <div
        className="fixed inset-0 z-0 pointer-events-none opacity-20"
        style={{
          backgroundImage: `linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)`,
          backgroundSize: "40px 40px",
        }}
      />
      <div className="fixed top-0 left-0 right-0 h-full bg-[#000000] -z-50" />
      <div className="fixed top-[-10%] left-1/2 -translate-x-1/2 h-[600px] w-[900px] bg-yellow-600/10 blur-[120px] -z-40 pointer-events-none" />

      <Container className="pt-8 sm:pt-16 pb-20 relative z-10">
        {/* --- HERO SECTION --- */}
        <div className="flex flex-col items-center text-center gap-8 mb-24">
          <div className="inline-flex items-center gap-2 rounded-full border border-yellow-500/30 bg-yellow-950/30 px-4 py-1.5 text-[10px] font-bold text-yellow-500 uppercase tracking-widest backdrop-blur-md shadow-[0_0_15px_-5px_rgba(234,179,8,0.5)]">
            <Trophy className="w-3 h-3 fill-current" />
            Season 1 Results
          </div>

          <div className="space-y-2">
            <h1 className="text-6xl sm:text-8xl md:text-9xl font-black italic tracking-tighter uppercase leading-[0.85] drop-shadow-2xl text-white">
              HALL OF <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-b from-yellow-400 to-yellow-600">
                FAME
              </span>
            </h1>
          </div>

          {/* Status Indicator */}
          {!resultsLive ? (
            <div className="inline-flex items-center gap-3 bg-zinc-900/50 border border-yellow-500/20 px-6 py-3 rounded-xl backdrop-blur-md">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-yellow-500"></span>
              </span>
              <span className="text-zinc-400 text-sm font-bold uppercase tracking-wider flex items-center gap-2">
                <Timer className="w-4 h-4" />
                Judges are calculating scores...
              </span>
            </div>
          ) : (
            <p className="text-yellow-500 text-lg font-bold uppercase tracking-widest animate-in fade-in slide-in-from-bottom-2 border border-yellow-500/20 bg-yellow-500/10 px-6 py-2 rounded-full">
              🏆 Congratulations Winners!
            </p>
          )}
        </div>

        {/* --- TOP 3 PODIUM --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end max-w-5xl mx-auto mb-24 px-4 relative z-10">
          {/* Rank 2 */}
          <div className="order-2 md:order-1 relative group">
            <div className="bg-[#09090b] border border-zinc-800 rounded-3xl p-6 text-center relative overflow-hidden transition-all hover:border-zinc-600">
              <div className="absolute top-0 inset-x-0 h-1 bg-zinc-500"></div>
              <div className="text-6xl mb-6 mt-2 grayscale opacity-80">
                {teams[1]?.photoURL ? (
                  <img
                    src={teams[1].photoURL}
                    className="w-16 h-16 rounded-full"
                  />
                ) : (
                  "🥈"
                )}
              </div>

              <div className="inline-block mb-3">
                <span className="flex items-center gap-1 text-xs font-black text-zinc-400 uppercase tracking-widest border border-zinc-700 px-2 py-1 rounded bg-zinc-900">
                  <Medal className="w-3 h-3" /> Rank 2
                </span>
              </div>

              <h3
                className={`text-2xl font-black text-white italic uppercase mb-1 ${blurClass}`}
              >
                {teams[1]?.displayName || "Anonymous"}
              </h3>
              <p
                className={`text-xs text-zinc-500 font-bold uppercase tracking-wide mb-6 ${blurClass}`}
              >
                XP: {teams[1]?.xp || 0}
              </p>

              <div
                className={`inline-block bg-zinc-800 rounded-xl px-4 py-2 border border-zinc-700 ${blurClass}`}
              >
                <span className="text-2xl font-black text-white">
                  {teams[1]?.xp || 0}
                </span>
                <span className="text-[10px] text-zinc-500 font-bold uppercase ml-1">
                  PTS
                </span>
              </div>
            </div>
          </div>

          {/* Rank 1 */}
          <div className="order-1 md:order-2 relative group z-10 -mt-12 md:-mt-0">
            <div className="absolute inset-0 bg-yellow-500/20 blur-[80px] -z-10 rounded-full opacity-40"></div>
            <div className="bg-[#09090b] border border-yellow-500/50 rounded-3xl p-8 pt-12 text-center shadow-[0_0_50px_-10px_rgba(234,179,8,0.2)] relative overflow-hidden transform hover:scale-105 transition-transform duration-500">
              <div className="absolute top-4 left-1/2 -translate-x-1/2 text-5xl animate-bounce drop-shadow-[0_0_20px_rgba(250,204,21,0.8)]">
                <Crown className="w-10 h-10 fill-yellow-500 text-yellow-200" />
              </div>
              <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-yellow-600 via-yellow-400 to-yellow-600"></div>

              <div className="text-7xl mb-6 mt-6 opacity-100">
                {teams[0]?.photoURL ? (
                  <img
                    src={teams[0].photoURL}
                    className="w-20 h-20 rounded-full"
                  />
                ) : (
                  "🏆"
                )}
              </div>

              <div className="inline-block mb-4">
                <span className="text-xs font-black text-yellow-500 uppercase tracking-widest bg-yellow-500/10 border border-yellow-500/30 px-3 py-1 rounded-full">
                  Champion
                </span>
              </div>

              <h3
                className={`text-3xl font-black text-white italic uppercase mb-1 ${blurClass}`}
              >
                {teams[0]?.displayName || "Champion"}
              </h3>
              <p
                className={`text-xs text-yellow-500/60 font-bold uppercase tracking-wide mb-8 ${blurClass}`}
              >
                XP: {teams[0]?.xp || 0}
              </p>

              <div
                className={`inline-block bg-yellow-500 text-black rounded-xl px-6 py-2 shadow-lg shadow-yellow-500/20 ${blurClass}`}
              >
                <span className="text-4xl font-black italic">
                  {teams[0]?.xp || 0}
                </span>
                <span className="text-xs font-black uppercase ml-1">PTS</span>
              </div>
            </div>
          </div>

          {/* Rank 3 */}
          <div className="order-3 relative group">
            <div className="bg-[#09090b] border border-zinc-800 rounded-3xl p-6 text-center relative overflow-hidden transition-all hover:border-zinc-600">
              <div className="absolute top-0 inset-x-0 h-1 bg-orange-700"></div>
              <div className="text-6xl mb-6 mt-2 grayscale opacity-80">
                {teams[2]?.photoURL ? (
                  <img
                    src={teams[2].photoURL}
                    className="w-16 h-16 rounded-full"
                  />
                ) : (
                  "🥉"
                )}
              </div>

              <div className="inline-block mb-3">
                <span className="flex items-center gap-1 text-xs font-black text-orange-700 uppercase tracking-widest border border-orange-900/30 px-2 py-1 rounded bg-orange-950/10">
                  <Medal className="w-3 h-3" /> Rank 3
                </span>
              </div>

              <h3
                className={`text-2xl font-black text-white italic uppercase mb-1 ${blurClass}`}
              >
                {teams[2]?.displayName || "Anonymous"}
              </h3>
              <p
                className={`text-xs text-zinc-500 font-bold uppercase tracking-wide mb-6 ${blurClass}`}
              >
                XP: {teams[2]?.xp || 0}
              </p>

              <div
                className={`inline-block bg-zinc-800 rounded-xl px-4 py-2 border border-zinc-700 ${blurClass}`}
              >
                <span className="text-2xl font-black text-white">
                  {teams[2]?.xp || 0}
                </span>
                <span className="text-[10px] text-zinc-500 font-bold uppercase ml-1">
                  PTS
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* --- FULL LIST --- */}
        <div className="max-w-4xl mx-auto rounded-2xl border border-zinc-800 bg-[#09090b] overflow-hidden relative z-10 shadow-2xl">
          <div className="grid grid-cols-12 gap-4 p-4 border-b border-zinc-800 bg-zinc-900/50 text-[10px] font-black text-zinc-500 uppercase tracking-widest">
            <div className="col-span-2 text-center">Rank</div>
            <div className="col-span-5">Contributors</div>
            <div className="col-span-3">Level</div>
            <div className="col-span-2 text-right">XP</div>
          </div>

          <div className="divide-y divide-zinc-800/50">
            {teams.slice(3).map((user: any) => (
              <div
                key={user.userId}
                className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-white/[0.02] transition-colors group"
              >
                <div className="col-span-2 text-center font-black text-xl text-zinc-700 group-hover:text-yellow-500 transition-colors italic">
                  #{user.rank}
                </div>
                <div className="col-span-5 flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-lg">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      "👤"
                    )}
                  </div>
                  <span
                    className={`font-bold text-white text-sm uppercase tracking-wide ${blurClass}`}
                  >
                    {user.displayName || "Anonymous User"}
                  </span>
                </div>
                <div
                  className={`col-span-3 text-xs font-bold text-zinc-500 uppercase tracking-wider ${blurClass}`}
                >
                  {Math.floor((user.xp || 0) / 100) + 1}
                </div>
                <div
                  className={`col-span-2 text-right font-black text-white text-lg ${blurClass}`}
                >
                  {user.xp || 0}{" "}
                  <span className="text-[10px] text-zinc-600 font-bold">
                    XP
                  </span>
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
