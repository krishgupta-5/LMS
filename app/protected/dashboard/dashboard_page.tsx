"use client";

import { useAuthGuard } from "@/lib/useAuthGuard";
import { useAuth } from "@/components/layout/AuthProvider";
import Button from "@/components/ui/Button";
import AppShell from "@/components/ui/AppShell";
import Footer from "@/components/layout/Footer";
import { useEffect, useState, useMemo, useRef } from "react";
import { getCourseProgress, getUserStats } from "@/services/progress.service";
import { getCourseById } from "@/services/courses.service";
import { listPublishedLessonsByCourseId } from "@/services/lessons.service";
import Link from "next/link";
import { collection, getDocs, query, orderBy, limit, doc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

// --- DUMMY SESSIONS (Only visible to admin) ---
const ADMIN_SESSIONS = [
  { id: "s1", title: "1:1 Career Guidance", mentor: "Subhasmita Sahoo", date: "Tomorrow, 5:00 PM", status: "Upcoming" },
  { id: "s2", title: "Mock Interview (DSA)", mentor: "CTO Bhaiya", date: "Jan 12, 2:00 PM", status: "Scheduled" }
];

export default function DashboardPage() {
  const user = useAuthGuard();
  const { logout } = useAuth();
  
  const [stats, setStats] = useState({ xp: 0, streak: 0, rank: 0 });
  const [activeCourse, setActiveCourse] = useState<any>(null);
  const [activityLog, setActivityLog] = useState<Record<string, any>>({}); 
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  // --- ADMIN CHECK ---
  const showMentorship = user?.email === "krishgupta0072@gmail.com";

  // --- FETCH DATA ---
  useEffect(() => {
    if (!user?.uid) return;

    const fetchData = async () => {
      try {
        // 1. Get User Stats
        const userStats = await getUserStats(user.uid);
        setStats(userStats);

        // 2. Get Real Course Progress
        const dsaProgress = await getCourseProgress(user.uid, "dsa");
        const dsaDetails = await getCourseById("dsa");
        const dsaLessons = await listPublishedLessonsByCourseId("dsa");
        
        if (dsaProgress && dsaProgress.isEnrolled) {
            const completedCount = dsaProgress.completedLessons?.length || 0;
            const totalCount = dsaLessons?.length || 150; 
            const percentage = Math.min(100, Math.round((completedCount / totalCount) * 100));

            setActiveCourse({
                id: "dsa",
                title: dsaDetails?.title || "DSA Supreme 3.0",
                progress: dsaProgress,
                completedCount,
                totalLessons: totalCount,
                percentage
            });
        }

        // 3. Get Activity Log
        const activityRef = collection(db, "users", user.uid, "activity_log");
        const q = query(activityRef, orderBy("timestamp", "desc"), limit(365));
        const activitySnap = await getDocs(q);
        
        const logs: Record<string, any> = {};
        activitySnap.forEach(doc => {
            logs[doc.id] = doc.data(); 
        });
        setActivityLog(logs);

      } catch (e) {
        console.error("Dashboard error", e);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  // --- HEATMAP BUILDER ---
  const weeks = useMemo(() => {
    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - 364); 
    const dayOfWeek = startDate.getDay(); 
    startDate.setDate(startDate.getDate() - dayOfWeek);

    const weeksData = [];
    for (let w = 0; w < 53; w++) {
        const weekDays = [];
        let isMonthStart = false;
        let monthName = null;

        for (let d = 0; d < 7; d++) {
            const date = new Date(startDate);
            date.setDate(startDate.getDate() + (w * 7) + d);
            const dateStr = date.toISOString().split('T')[0];
            
            if (date.getDate() === 1) {
                isMonthStart = true;
                monthName = date.toLocaleString('default', { month: 'short' });
            }

            const log = activityLog[dateStr];
            const count = log?.count || 0;
            
            let colorClass = "bg-white/5 border border-white/5"; 
            if (count > 0) colorClass = "bg-green-900/80 border border-green-800";
            if (count >= 2) colorClass = "bg-green-700 border border-green-600";
            if (count >= 4) colorClass = "bg-green-500 border border-green-400";
            if (count >= 6) colorClass = "bg-green-400 border border-green-300 shadow-[0_0_8px_rgba(74,222,128,0.6)]";

            weekDays.push({ date: dateStr, count, colorClass, events: log?.events || [] });
        }
        weeksData.push({ days: weekDays, isMonthStart, monthName });
    }
    return weeksData;
  }, [activityLog]);

  // Scroll to end on load
  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [weeks]);

  // Developer Seed Data (Hidden in Production)
  const seedActivityData = async () => {
    if (!user) return null;
    const batchPromises = [];
    const today = new Date();
    for (let i = 0; i < 50; i++) {
        const pastDate = new Date(today);
        pastDate.setDate(today.getDate() - Math.floor(Math.random() * 365));
        const dateKey = pastDate.toISOString().split('T')[0];
        const count = Math.floor(Math.random() * 5) + 1; 

        // Generate multiple fake events for this day
        const events = Array.from({ length: count }).map((_, idx) => ({
            type: idx % 2 === 0 ? "lesson" : "question",
            title: idx % 2 === 0 ? `Lesson ${Math.floor(Math.random() * 100)}` : `Problem: Two Sum`,
            time: pastDate.toISOString()
        }));

        const ref = doc(db, "users", user.uid, "activity_log", dateKey);
        batchPromises.push(setDoc(ref, {
            count: count,
            events: events,
            timestamp: pastDate
        }, { merge: true }));
    }
    await Promise.all(batchPromises);
    alert("Data Seeded! Refresh the page.");
    window.location.reload();
  };

  if (!user) return null;

  return (
    <AppShell>
      <div className="fixed top-0 left-0 right-0 h-full bg-[#02040a] -z-50" />
      <div className="fixed top-[-10%] right-[-10%] h-[600px] w-[600px] bg-purple-600/10 blur-[150px] -z-40 pointer-events-none" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-4 pb-24">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-8 border-b border-white/5 pb-6">
          <div className="flex items-center gap-4">
             <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xl sm:text-2xl shadow-lg ring-4 ring-[#02040a]">
                {user.email?.[0].toUpperCase()}
             </div>
             <div>
                <h2 className="text-gray-400 text-[10px] sm:text-xs font-bold uppercase tracking-widest">Welcome Back</h2>
                <h1 className="text-xl sm:text-3xl font-bold text-white tracking-tight break-all line-clamp-1">
                    {user.displayName || user.email?.split('@')[0]}
                </h1>
             </div>
          </div>
          </div>

        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          
          {/* LEFT COLUMN (Main Content) */}
          <div className="lg:col-span-8 space-y-8">

             {/* 1. ACTIVITY LOG */}
             <section className="rounded-2xl border border-white/10 bg-[#0d1117] p-4 sm:p-6 overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
                    <h3 className="text-xs sm:text-sm font-bold text-gray-200">
                        {Object.values(activityLog).reduce((acc: number, curr: any) => acc + (curr.count || 0), 0)} contributions in the last year
                    </h3>
                    
                    <div className="hidden sm:flex items-center gap-1.5 text-[10px] text-gray-500">
                        <span>Less</span>
                        <div className="w-2.5 h-2.5 rounded-[2px] bg-white/5 border border-white/5"></div>
                        <div className="w-2.5 h-2.5 rounded-[2px] bg-green-900/80"></div>
                        <div className="w-2.5 h-2.5 rounded-[2px] bg-green-700"></div>
                        <div className="w-2.5 h-2.5 rounded-[2px] bg-green-500"></div>
                        <div className="w-2.5 h-2.5 rounded-[2px] bg-green-400"></div>
                        <span>More</span>
                    </div>
                </div>

                <div className="relative">
                    <div ref={scrollRef} className="overflow-x-auto pb-2 scrollbar-hide scroll-smooth w-full mask-gradient-right">
                        <div className="min-w-[700px] flex pl-1"> 
                            {/* Day Labels */}
                            <div className="flex flex-col gap-[3px] mr-3 text-[9px] text-gray-600 text-right pt-4"> 
                                <div className="h-3"></div> 
                                <div className="h-3 leading-[12px]">Mon</div>
                                <div className="h-3"></div> 
                                <div className="h-3 leading-[12px]">Wed</div>
                                <div className="h-3"></div> 
                                <div className="h-3 leading-[12px]">Fri</div>
                                <div className="h-3"></div> 
                            </div>

                            {/* The Grid */}
                            <div className="flex gap-[3px]">
                                {weeks.map((week, wIndex) => (
                                    <div key={wIndex} className={`flex flex-col gap-[3px] ${week.isMonthStart ? 'ml-6' : ''}`}>
                                        <div className="h-4 relative">
                                            <span className="text-[10px] font-bold text-gray-400 whitespace-nowrap block absolute -top-1">
                                                {week.isMonthStart ? week.monthName : ""}
                                            </span>
                                        </div>
                                        {week.days.map((day) => (
                                            <div 
                                                key={day.date}
                                                onClick={() => setSelectedDay(day.date)}
                                                className={`w-3 h-3 rounded-[2px] ${day.colorClass} cursor-pointer hover:ring-1 hover:ring-white`}
                                            ></div>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                    {/* Gradient Overlay for visual scroll cue - LeetCode style */}
                    <div className="absolute top-0 right-0 h-full w-12 bg-gradient-to-l from-[#0d1117] via-[#0d1117]/80 to-transparent pointer-events-none sm:hidden"></div>
                </div>
                
                {/* ✅ DAY DETAIL VIEW (Shows List of Activities) */}
                {selectedDay && (
                    <div className="mt-4 pt-4 border-t border-white/10 animate-in slide-in-from-top-2 fade-in duration-300">
                        <div className="flex justify-between items-center mb-3">
                            <h4 className="text-sm font-bold text-white">
                                Activity on <span className="text-green-400">{new Date(selectedDay).toDateString()}</span>
                            </h4>
                            <button onClick={() => setSelectedDay(null)} className="text-xs text-gray-500 hover:text-white px-2 py-1 rounded hover:bg-white/10">Close</button>
                        </div>
                        
                        {/* Scrollable List Container */}
                        <div className="space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar pr-1">
                            {activityLog[selectedDay] && activityLog[selectedDay].events && activityLog[selectedDay].events.length > 0 ? (
                                activityLog[selectedDay].events.map((event: any, idx: number) => (
                                    <div key={idx} className="flex items-center gap-3 bg-white/5 p-3 rounded-xl border border-white/5 hover:border-white/20 transition-colors">
                                        <div className={`h-8 w-8 shrink-0 rounded-full flex items-center justify-center text-sm border ${
                                            event.type === 'lesson' 
                                                ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' 
                                                : 'bg-green-500/10 text-green-500 border-green-500/20'
                                        }`}>
                                            {event.type === 'lesson' ? '📚' : '⚡'}
                                        </div>
                                        <div className="flex flex-col min-w-0">
                                            <span className="text-white font-medium text-sm truncate">{event.title}</span>
                                            <span className="text-[10px] text-gray-500 uppercase tracking-wider">
                                                {event.type === 'lesson' ? 'Completed Lesson' : 'Solved Problem'} • {new Date(event.time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                            </span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                // Fallback for old data or empty days
                                activityLog[selectedDay]?.count > 0 ? (
                                    <div className="flex items-center gap-3 bg-white/5 p-3 rounded-xl border border-white/5">
                                        <div className="h-8 w-8 shrink-0 rounded-full bg-gray-500/10 text-gray-500 border border-gray-500/20 flex items-center justify-center text-sm">📈</div>
                                        <div className="flex flex-col">
                                            <span className="text-white font-bold text-sm">{activityLog[selectedDay].count} Contributions</span>
                                            <span className="text-[10px] text-gray-500 uppercase tracking-wider">Summary</span>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="text-xs text-gray-500 italic p-3 text-center border border-dashed border-white/10 rounded-xl">No activity recorded for this day.</p>
                                )
                            )}
                        </div>
                    </div>
                )}
             </section>

             {/* 2. ACTIVE COURSE (Mobile Optimized) */}
             <section>
                <h3 className="text-lg sm:text-2xl font-bold text-white mb-4">Active Course</h3>
                {activeCourse ? (
                    <div className="rounded-3xl border border-white/10 bg-[#0A0A0A] p-5 sm:p-6 flex flex-col md:flex-row gap-6 items-center relative overflow-hidden group">
                        <div className="absolute inset-0 bg-blue-600/5 group-hover:bg-blue-600/10 transition-colors pointer-events-none" />
                        
                        <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl bg-gradient-to-br from-blue-900 to-black border border-white/10 flex items-center justify-center text-3xl z-10 shrink-0 shadow-xl">
                            🚀
                        </div>

                        <div className="flex-1 w-full flex flex-col gap-3 text-center md:text-left z-10">
                            <div>
                                <h4 className="text-lg sm:text-xl font-bold text-white leading-tight">{activeCourse.title}</h4>
                                <div className="flex items-center justify-center md:justify-start gap-2 mt-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                    <span>{activeCourse.completedCount} / {activeCourse.totalLessons} Lessons</span>
                                    <span className="text-gray-700">•</span>
                                    <span>Self Paced</span>
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-3 w-full">
                                <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                                    <div 
                                      className="h-full bg-blue-500 rounded-full transition-all duration-1000 ease-out" 
                                      style={{ width: `${activeCourse.percentage}%` }}
                                    />
                                </div>
                                <span className="text-xs font-bold text-blue-400 min-w-[30px] text-right">{activeCourse.percentage}%</span>
                            </div>
                        </div>

                        <div className="w-full md:w-auto z-10">
                            <Link href={`/courses/${activeCourse.id}`} className="block w-full">
                                <Button className="w-full md:w-auto shadow-lg shadow-blue-500/20 py-3">Resume Learning</Button>
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="p-8 border border-dashed border-white/10 rounded-2xl text-center">
                        <p className="text-gray-500 text-sm">No active cohorts found.</p>
                        <Link href="/courses" className="text-blue-400 text-sm font-bold mt-2 inline-block">Explore Courses →</Link>
                    </div>
                )}
             </section>

             {/* 3. UPCOMING SESSIONS (CONDITIONAL) */}
             {showMentorship && (
                 <section className="animate-in fade-in slide-in-from-bottom-4">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg sm:text-2xl font-bold text-white flex items-center gap-2">
                            <span className="text-yellow-500">⚡</span> 
                            <span>Upcoming Mentorship</span>
                        </h3>
                    </div>
                    <div className="grid sm:grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                        {ADMIN_SESSIONS.map((session) => (
                            <div key={session.id} className="bg-[#0F111A] border border-white/10 hover:border-yellow-500/30 rounded-lg p-3 sm:p-4 transition-all">
                                 <div className="flex justify-between items-start mb-2">
                                    <h4 className="text-white font-bold text-sm sm:text-lg leading-tight pr-2">{session.title}</h4>
                                    <span className="text-[9px] font-bold uppercase bg-yellow-500/10 text-yellow-500 px-2 py-1 rounded whitespace-nowrap flex-shrink-0">
                                        {session.status}
                                    </span>
                                 </div>
                                 <p className="text-gray-400 text-xs mb-3">with {session.mentor}</p>
                                 <div className="flex items-center gap-2 text-[10px] text-gray-500 mb-3 bg-white/5 p-1.5 rounded w-fit">
                                    <span>🗓 {session.date}</span>
                                 </div>
                                 <Button size="sm" className="w-full bg-yellow-500/10 hover:bg-yellow-500/20 border-yellow-500/20 text-yellow-500 hover:text-yellow-400 py-2 text-xs font-medium">Join Session</Button>
                            </div>
                        ))}
                    </div>
                 </section>
             )}

          </div>

          {/* RIGHT SIDEBAR */}
          <aside className="lg:col-span-4 space-y-4 sm:space-y-6">
            <div className="rounded-xl border border-white/10 bg-[#0A0A0A] p-4 sm:p-6">
                <div className="flex items-center gap-2 mb-4">
                    <span className="text-lg sm:text-xl">📊</span>
                    <h3 className="text-sm sm:text-lg font-bold text-white">Learning Pulse</h3>
                </div>
                <div className="space-y-3 sm:space-y-6">
                    <div className="flex justify-between items-center bg-white/5 p-3 sm:p-4 rounded-lg border border-white/5">
                        <div>
                            <div className="text-xl sm:text-2xl font-black text-white">{stats.streak}</div>
                            <div className="text-[10px] sm:text-[10px] text-gray-500 uppercase font-bold">Day Streak</div>
                        </div>
                        <div className="text-2xl sm:text-3xl">🔥</div>
                    </div>
                    <div>
                        <div className="flex justify-between text-xs sm:text-sm mb-1">
                            <span className="text-gray-400">Total XP</span>
                            <span className="text-white font-bold">{stats.xp}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0A0A0A] p-4 sm:p-6">
                <h3 className="text-xs sm:text-sm font-bold uppercase tracking-widest text-gray-400 mb-3">Account</h3>
                <div className="space-y-1">
                    <button 
                      onClick={() => {
                        logout();
                        window.location.href = '/auth/login';
                      }} 
                      className="w-full text-left p-2.5 hover:bg-red-500/10 text-red-400 rounded-lg text-xs sm:text-sm transition-colors flex items-center gap-2"
                    >
                      <span>🚪</span> Logout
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