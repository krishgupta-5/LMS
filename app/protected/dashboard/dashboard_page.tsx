"use client";

import { useAuthGuard } from "@/lib/useAuthGuard";
import { logout } from "@/lib/auth";
import Button from "@/components/ui/Button";
import AppShell from "@/components/ui/AppShell";
import Footer from "@/components/layout/Footer";
import { useEffect, useState } from "react";
import { getCourseProgress, getUserStats } from "@/services/progress.service";
import Image from "next/image";
import Link from "next/link";

// --- DUMMY DATA FOR REVENUE MODEL (SESSIONS) ---
// In a real app, fetch this from: collection('bookings').where('userId', '==', user.uid)
const DUMMY_SESSIONS = [
  {
    id: "s1",
    title: "1:1 Career Guidance",
    mentor: "Subhasmita Sahoo ",
    date: "Tomorrow, 5:00 PM",
    status: "Upcoming",
    meetLink: "#",
    price: "₹999",
    image: "/avatars/mentor1.jpg" // Ensure you have a placeholder or remove image
  },
  {
    id: "s2",
    title: "Mock Interview (DSA)",
    mentor: "CTO Bhaiya",
    date: "Jan 12, 2:00 PM",
    status: "Scheduled",
    meetLink: "#",
    price: "₹1499",
    image: "/avatars/mentor2.jpg"
  }
];

export default function DashboardPage() {
  const user = useAuthGuard();
  
  // State
  const [stats, setStats] = useState({ xp: 0, streak: 0, rank: 0 });
  const [loading, setLoading] = useState(true);

  // --- FETCH REAL DATA ---
  useEffect(() => {
    if (!user?.uid) return;

    const fetchData = async () => {
      try {
        const userStats = await getUserStats(user.uid);
        setStats(userStats);
      } catch (e) {
        console.error("Dashboard fetch error", e);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  if (!user) return null;

  return (
    <AppShell>
      {/* Background Ambience */}
      <div className="fixed top-0 left-0 right-0 h-full bg-[#02040a] -z-50" />
      <div className="fixed top-[-10%] right-[-10%] h-[600px] w-[600px] bg-purple-600/10 blur-[150px] -z-40 pointer-events-none" />
      <div className="fixed bottom-0 left-0 h-[500px] w-[500px] bg-blue-600/10 blur-[150px] -z-40 pointer-events-none" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-24 pb-20">
        
        {/* --- 1. OVERVIEW (HEADER) --- */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10 border-b border-white/5 pb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xl shadow-lg ring-4 ring-[#02040a]">
                    {user.email?.[0].toUpperCase()}
                </div>
                <div>
                    <h2 className="text-gray-400 text-xs font-bold uppercase tracking-widest">Welcome Back</h2>
                    <h1 className="text-3xl font-bold text-white tracking-tight">
                        {user.displayName || user.email?.split('@')[0]}
                    </h1>
                </div>
            </div>
          </div>
          
          {/* Quick Stats Ticker */}
          <div className="flex gap-4">
              <div className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-center">
                  <div className="text-xs text-gray-500 uppercase tracking-wider font-bold">Status</div>
                  <div className="text-green-400 font-bold flex items-center gap-2">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                      </span>
                      Active Scholar
                  </div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-center">
                   <div className="text-xs text-gray-500 uppercase tracking-wider font-bold">Current Cohort</div>
                   <div className="text-blue-400 font-bold">DSA Supreme 3.0</div>
              </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          
          {/* --- LEFT COLUMN (Main Content) --- */}
          <div className="lg:col-span-8 space-y-8">

             {/* --- REVENUE SECTION: BOOKED SESSIONS --- */}
             <section>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <span className="text-yellow-500">⚡</span> Upcoming Mentorship
                    </h3>
                    <Link href="/mentorship" className="text-xs text-blue-400 hover:text-blue-300 transition-colors">Book New +</Link>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                    {DUMMY_SESSIONS.map((session) => (
                        <div key={session.id} className="group relative bg-[#0F111A] border border-white/10 hover:border-yellow-500/30 rounded-2xl p-5 transition-all duration-300">
                             <div className="absolute top-4 right-4 text-[10px] font-bold uppercase tracking-wider text-yellow-500/80 bg-yellow-500/10 px-2 py-1 rounded-md">
                                 {session.status}
                             </div>
                             
                             <div className="mb-4">
                                <h4 className="text-white font-bold text-lg mb-1">{session.title}</h4>
                                <p className="text-gray-400 text-sm">with {session.mentor}</p>
                             </div>

                             <div className="flex items-center gap-3 text-sm text-gray-500 mb-6">
                                <div className="flex items-center gap-1.5 bg-white/5 px-2 py-1 rounded">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                    {session.date}
                                </div>
                             </div>

                             <Button className="w-full bg-white/5 hover:bg-white/10 text-white border-white/10" size="sm">
                                View Details
                             </Button>
                        </div>
                    ))}
                </div>
             </section>

             {/* --- 2. MY COHORTS --- */}
             <section>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-white">My Cohorts</h3>
                    <Link href="/courses" className="text-xs text-gray-500 hover:text-white transition-colors">View All</Link>
                </div>

                {/* Main Active Cohort Card */}
                <div className="rounded-3xl border border-white/10 bg-[#0A0A0A] overflow-hidden relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10 opacity-50" />
                    <div className="p-6 md:p-8 relative z-10 flex flex-col md:flex-row gap-6 items-center">
                        
                        {/* Course Icon/Image Placeholder */}
                        <div className="h-24 w-24 shrink-0 rounded-2xl bg-gradient-to-br from-blue-900 to-[#02040a] border border-white/10 flex items-center justify-center">
                            <span className="text-3xl">🚀</span>
                        </div>

                        <div className="flex-1 w-full text-center md:text-left">
                            <h4 className="text-xl font-bold text-white mb-2">DSA to Development</h4>
                            <div className="flex items-center justify-center md:justify-start gap-4 text-sm text-gray-400 mb-4">
                                <span>Batch 3.0</span>
                                <span className="h-1 w-1 bg-gray-600 rounded-full"></span>
                                <span>Full Stack</span>
                            </div>
                            
                            {/* Progress Bar */}
                            <div className="flex items-center gap-3 mb-1">
                                <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                                    <div className="h-full bg-blue-500 w-[65%] rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>
                                </div>
                                <span className="text-sm font-bold text-blue-400">65%</span>
                            </div>
                            <p className="text-xs text-gray-500 text-right mb-0">Module: Graph Theory</p>
                        </div>

                        <Link href="/courses/dsa" className="w-full md:w-auto">
                            <Button variant="primary" className="w-full md:w-auto shadow-lg shadow-blue-900/20">
                                Resume Learning
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Secondary/Completed Cohorts */}
                <div className="mt-4 grid md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl border border-white/5 bg-white/[0.02] flex items-center gap-4 opacity-70 hover:opacity-100 transition-opacity">
                        <div className="h-12 w-12 rounded bg-gray-800 flex items-center justify-center text-xl">🐍</div>
                        <div className="flex-1">
                            <h5 className="text-sm font-bold text-white">Python Basics</h5>
                            <div className="h-1 bg-white/10 rounded-full mt-2 w-full">
                                <div className="h-full bg-green-500 w-full rounded-full"></div>
                            </div>
                        </div>
                        <span className="text-xs font-bold text-green-500">DONE</span>
                    </div>
                </div>
             </section>

          </div>

          {/* --- RIGHT COLUMN (Sidebar) --- */}
          <aside className="lg:col-span-4 space-y-6">
            
            {/* --- 3. LEARNING ANALYTICS --- */}
            <div className="rounded-2xl border border-white/10 bg-[#0A0A0A] p-6">
                <div className="flex items-center gap-2 mb-6">
                    <span className="text-xl">📊</span>
                    <h3 className="font-bold text-white">Learning Pulse</h3>
                </div>

                <div className="space-y-6">
                    {/* Daily */}
                    <div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Today</p>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
                                <div className="text-xl font-bold text-white">45m</div>
                                <div className="text-[10px] text-gray-400">Time Spent</div>
                            </div>
                            <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
                                <div className="text-xl font-bold text-white">3</div>
                                <div className="text-[10px] text-gray-400">Videos</div>
                            </div>
                        </div>
                    </div>

                    <div className="h-px bg-white/5" />

                    {/* Weekly */}
                    <div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">This Week</p>
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-gray-300">Study Hours</span>
                            <span className="text-sm font-bold text-white">12.5 hrs</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-300">Sessions</span>
                            <span className="text-sm font-bold text-white">5 Attended</span>
                        </div>
                    </div>

                    <div className="h-px bg-white/5" />

                    {/* Overall Streak */}
                    <div className="bg-gradient-to-r from-orange-500/10 to-red-500/10 rounded-xl p-4 border border-orange-500/20 flex items-center justify-between">
                        <div>
                            <div className="text-2xl font-black text-orange-500">{stats.streak} Days</div>
                            <div className="text-[10px] text-orange-400/70 font-bold uppercase">Consistency Streak</div>
                        </div>
                        <div className="text-3xl">🔥</div>
                    </div>
                    
                    <p className="text-[10px] text-center text-gray-600 italic mt-2">
                        "Small steps every day."
                    </p>
                </div>
            </div>

            {/* --- 4. PROFILE & SETTINGS --- */}
            <div className="rounded-2xl border border-white/10 bg-[#0A0A0A] p-6">
                <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4">Account</h3>
                
                <div className="space-y-2">
                    <Link href="/profile" className="flex items-center justify-between p-3 rounded-lg hover:bg-white/5 text-sm text-gray-300 transition-colors group">
                        <span className="flex items-center gap-3">
                            <span className="text-gray-500 group-hover:text-white">👤</span> Profile Details
                        </span>
                        <span className="text-gray-600">→</span>
                    </Link>
                    <Link href="/settings" className="flex items-center justify-between p-3 rounded-lg hover:bg-white/5 text-sm text-gray-300 transition-colors group">
                         <span className="flex items-center gap-3">
                            <span className="text-gray-500 group-hover:text-white">⚙️</span> Preferences
                        </span>
                        <span className="text-gray-600">→</span>
                    </Link>
                    <div className="h-px bg-white/5 my-2" />
                    <button 
                        onClick={logout} 
                        className="w-full text-left flex items-center justify-between p-3 rounded-lg hover:bg-red-500/10 text-sm text-red-400 transition-colors"
                    >
                         <span className="flex items-center gap-3">
                            <span>🚪</span> Logout
                        </span>
                    </button>
                </div>
            </div>

          </aside>

        </div>
      </div>
      <Footer />
    </AppShell>
  );
}