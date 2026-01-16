"use client";

import { useAuthGuard } from "@/lib/useAuthGuard";
import { useAuth } from "@/components/layout/AuthProvider";
import Button from "@/components/ui/Button";
import AppShell from "@/components/ui/AppShell";
import Footer from "@/components/layout/Footer";
import { useEffect, useState, useMemo, useRef } from "react";
import { getCourseProgress } from "@/services/progress.service";
import { getCourseById } from "@/services/courses.service";
import { listPublishedLessonsByCourseId } from "@/services/lessons.service";
import { getUserXPDirect, getUserStats } from "@/services/users.service";
import Link from "next/link";
import { collection, getDocs, query, orderBy, limit, doc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { 
  Zap, Trophy, Target, BookOpen, Activity, 
  Calendar, ArrowRight, BarChart3, LogOut, 
  Flame, CheckCircle2, AlertCircle, ChevronRight,
  Code2, Gem, Video, Users, Clock
} from "lucide-react";

// --- DUMMY SCHEDULE DATA ---
const UPCOMING_SCHEDULE = [
  { 
      id: "ev1", 
      type: "live_class", 
      title: "Mastering Dynamic Programming", 
      host: "Love Babbar", 
      time: "Today, 8:00 PM", 
      status: "Live Soon" 
  },
  { 
      id: "ev2", 
      type: "meeting", 
      title: "1:1 Mock Interview", 
      host: "Subhasmita Sahoo", 
      time: "Tomorrow, 5:00 PM", 
      status: "Scheduled" 
  }
];

// --- DUMMY PREMIUM DATA ---
const USER_PREMIUM_ACCESS = [
    { id: "p1", name: "DSA Supreme 3.0", type: "Cohort" },
    { id: "p2", name: "System Design Master", type: "Course" },
    { id: "p3", name: "Mock Interview Pass", type: "Add-on" }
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

  // --- FETCH DATA ---
  useEffect(() => {
    if (!user?.uid) return;

    const fetchData = async () => {
      try {
        // Get XP directly without recalculation
        const userXP = await getUserXPDirect(user.uid);
        // Get other stats normally
        const otherStats = await getUserStats(user.uid, user);
        
        console.log("User object passed to getUserStats:", user);
        console.log("User displayName:", user?.displayName);
        console.log("User email:", user?.email);
        console.log("User XP (direct):", userXP);
        
        // Combine direct XP with other stats
        setStats({
          xp: userXP,
          streak: otherStats.streak,
          rank: otherStats.rank
        });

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

    // Set up real-time XP updates
    const interval = setInterval(fetchData, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, [user]);

  // --- HEATMAP CALCULATION ---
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
            
            let colorClass = "bg-[#161b22] border border-white/5"; 
            if (count > 0) colorClass = "bg-emerald-900/60 border border-emerald-800";
            if (count >= 2) colorClass = "bg-emerald-700/80 border border-emerald-600";
            if (count >= 4) colorClass = "bg-emerald-500 border border-emerald-400";
            if (count >= 6) colorClass = "bg-emerald-400 border border-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.4)]";

            weekDays.push({ date: dateStr, count, colorClass, events: log?.events || [] });
        }
        weeksData.push({ days: weekDays, isMonthStart, monthName });
    }
    return weeksData;
  }, [activityLog]);

  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [weeks]);

  // Mock DSA Weekly Data
  const weeklyDSA = useMemo(() => [40, 70, 20, 90, 60, 30, 80], []);

  if (!user) return null;

  return (
    <AppShell>
      {/* --- BACKGROUND AMBIENCE --- */}
      {/* Pure Black Background Only */}
      <div className="fixed inset-0 bg-[#000000] -z-50" />

      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-8 space-y-10 relative z-10">
        
        {/* --- 1. HEADER & PROFILE --- */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-end">
            <div className="lg:col-span-3 flex flex-col sm:flex-row items-start sm:items-center gap-6">
                 {/* PROFILE PICTURE - PIXEL ART BRAIN */}
                 <div className="relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-pink-600 to-purple-600 rounded-full opacity-75 group-hover:opacity-100 blur transition duration-1000 group-hover:duration-200"></div>
                    <div className="relative h-24 w-24 rounded-full bg-[#030712] border-4 border-[#030712] overflow-hidden flex items-center justify-center">
                        <img 
                            src="/default-profile-picture.png" 
                            alt="Profile" 
                            className="h-full w-full object-cover scale-110"
                        />
                    </div>
                    {/* Status Dot */}
                    <div className="absolute bottom-1 right-1 h-5 w-5 bg-green-500 border-4 border-[#030712] rounded-full z-20"></div>
                 </div>
                 
                 <div className="space-y-1">
                    <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tighter italic uppercase">
                        Welcome, <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">{user.displayName || "Babua Coder"}</span>
                    </h1>
                    <p className="text-gray-400 font-medium flex items-center gap-2">
                        <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        Let's crack some DSA problems today!
                    </p>
                 </div>
            </div>

            <div className="flex items-center justify-start lg:justify-end">
                <Button 
                    variant="outline" 
                    onClick={logout} 
                    className="border-red-500/20 text-red-400 hover:bg-red-500/10 gap-2 w-full lg:w-auto justify-center"
                >
                    <LogOut className="w-4 h-4" /> Sign Out
                </Button>
            </div>
        </div>

        {/* --- 2. STATS GRID (MATCHING REFERENCE IMAGE) --- */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 border-y border-white/5 py-8 bg-black/20 rounded-2xl">
            <StatCard 
                icon={<Flame className="w-5 h-5 text-orange-500" />}
                label="Day Streak"
                value={`${stats.streak}`}
                suffix="Days"
                trendColor="text-orange-400"
            />
            {/* LEETCODE RANK CARD */}
            <StatCard 
                icon={<Code2 className="w-5 h-5 text-yellow-500" />}
                label="LeetCode Rank"
                value="145,203"
                trendColor="text-yellow-400"
            />
            <StatCard 
                icon={<CheckCircle2 className="w-5 h-5 text-blue-500" />}
                label="Questions Solved"
                value="342"
                trendColor="text-blue-400"
            />
             <StatCard 
                icon={<Zap className="w-5 h-5 text-purple-500" />}
                label="Total XP Earned"
                value={stats.xp >= 1000 ? `${(stats.xp/1000).toFixed(1)}k` : stats.xp}
                trendColor="text-purple-400"
            />
        </div>

        {/* --- 3. MAIN DASHBOARD CONTENT --- */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            
            {/* LEFT COLUMN (2/3 width) */}
            <div className="xl:col-span-2 space-y-8">
                
                {/* ACTIVE COURSE CARD */}
                {activeCourse && (
                    <div className="relative overflow-hidden rounded-3xl bg-[#09090b] border border-white/10 p-1 group">
                         <div className="absolute top-0 right-0 p-32 bg-indigo-500/10 blur-[100px] pointer-events-none transition-all group-hover:bg-indigo-500/20" />
                         
                         <div className="relative bg-[#111113]/50 backdrop-blur-sm rounded-[22px] p-6 sm:p-8 flex flex-col md:flex-row gap-8 items-center md:items-start">
                             <div className="relative h-32 w-32 shrink-0 flex items-center justify-center">
                                 <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
                                     <path className="text-gray-800" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                                     <path className="text-indigo-500 drop-shadow-[0_0_10px_rgba(99,102,241,0.5)]" strokeDasharray={`${activeCourse.percentage}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                                 </svg>
                                 <div className="absolute flex flex-col items-center">
                                     <span className="text-2xl font-black text-white italic">{activeCourse.percentage}%</span>
                                 </div>
                             </div>

                             <div className="flex-1 text-center md:text-left space-y-4 w-full">
                                 <div>
                                     <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-widest mb-1">Current Focus</h3>
                                     <h2 className="text-2xl sm:text-3xl font-black italic text-white leading-tight uppercase">{activeCourse.title}</h2>
                                 </div>
                                 
                                 <div className="grid grid-cols-2 gap-4 bg-white/5 rounded-xl p-4 border border-white/5">
                                     <div>
                                         <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Solved</p>
                                         <p className="text-xl font-black text-white italic">{activeCourse.completedCount} <span className="text-sm not-italic font-medium text-gray-500">Problems</span></p>
                                     </div>
                                     <div>
                                         <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Pending</p>
                                         <p className="text-xl font-black text-gray-300 italic">{activeCourse.totalLessons - activeCourse.completedCount} <span className="text-sm not-italic font-medium text-gray-500">Problems</span></p>
                                     </div>
                                 </div>

                                 <Link href={`/courses/${activeCourse.id}`} className="block">
                                     <Button className="w-full md:w-auto bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 py-6 text-lg rounded-xl font-bold uppercase italic tracking-wide">
                                         Continue DSA <ArrowRight className="w-5 h-5 ml-2" />
                                     </Button>
                                 </Link>
                             </div>
                         </div>
                    </div>
                )}

                {/* ACTIVITY HEATMAP */}
                <div className="bg-[#09090b] border border-white/10 rounded-3xl p-6 sm:p-8">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-black italic text-white uppercase tracking-wider flex items-center gap-2">
                            <Activity className="w-5 h-5 text-emerald-500" />
                            Consistency Graph
                        </h3>
                    </div>

                    <div ref={scrollRef} className="overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent">
                         <div className="min-w-[800px] flex">
                             <div className="flex flex-col gap-[4px] mr-3 text-[10px] text-gray-600 pt-[18px]">
                                 <div className="h-3"></div><div className="h-3 leading-3">Mon</div>
                                 <div className="h-3"></div><div className="h-3 leading-3">Wed</div>
                                 <div className="h-3"></div><div className="h-3 leading-3">Fri</div>
                                 <div className="h-3"></div>
                             </div>
                             <div className="flex gap-[4px]">
                                 {weeks.map((week, i) => (
                                     <div key={i} className={`flex flex-col gap-[4px] ${week.isMonthStart ? 'ml-6' : ''}`}>
                                         <span className="text-[9px] font-bold text-gray-500 h-[14px] block overflow-visible whitespace-nowrap">{week.isMonthStart ? week.monthName : ''}</span>
                                         {week.days.map((day) => (
                                             <div key={day.date} onClick={() => setSelectedDay(day.date)} className={`w-3 h-3 rounded-[2px] ${day.colorClass} cursor-pointer transition-transform hover:scale-125 hover:z-10`} title={`${day.count} contributions on ${day.date}`} />
                                         ))}
                                     </div>
                                 ))}
                             </div>
                         </div>
                    </div>
                </div>

                {/* UPCOMING SCHEDULE (Meetings & Live Classes) */}
                <div className="bg-[#09090b] border border-white/10 rounded-3xl p-6 sm:p-8">
                    <div className="flex items-center gap-2 mb-6">
                        <Calendar className="w-5 h-5 text-pink-500" />
                        <h3 className="text-lg font-black italic text-white uppercase tracking-wider">Upcoming Schedule</h3>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-4">
                        {UPCOMING_SCHEDULE.map((event) => (
                            <div key={event.id} className="bg-white/5 border border-white/5 hover:border-pink-500/50 rounded-xl p-5 transition-all group">
                                <div className="flex justify-between items-start mb-3">
                                    <span className={`text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider ${
                                        event.type === 'live_class' 
                                        ? 'bg-red-500/10 text-red-500 border border-red-500/20' 
                                        : 'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                                    }`}>
                                        {event.type === 'live_class' ? '🔴 Live Class' : '🤝 Meeting'}
                                    </span>
                                    <span className="text-xs font-medium text-gray-400">{event.time}</span>
                                </div>
                                
                                <h4 className="text-white font-bold text-lg mb-1">{event.title}</h4>
                                <p className="text-xs text-gray-400 flex items-center gap-1 mb-4">
                                    {event.type === 'live_class' ? <Video className="w-3 h-3" /> : <Users className="w-3 h-3" />}
                                    Host: {event.host}
                                </p>

                                <Button size="sm" className={`w-full font-bold uppercase tracking-wider text-xs ${
                                    event.type === 'live_class'
                                    ? 'bg-red-600 hover:bg-red-500 text-white'
                                    : 'bg-white/10 hover:bg-white/20 text-white'
                                }`}>
                                    {event.type === 'live_class' ? 'Join Live Room' : 'View Details'}
                                </Button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* RIGHT COLUMN (Sidebar) */}
            <div className="space-y-8">
                
                {/* 4. PREMIUM ACCESS CARD */}
                <div className="bg-gradient-to-b from-[#1a160a] to-[#09090b] border border-yellow-500/30 rounded-3xl p-6 sm:p-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-20 bg-yellow-500/10 blur-[60px] pointer-events-none" />
                    
                    <div className="flex items-center gap-2 mb-6 relative z-10">
                        <Gem className="w-5 h-5 text-yellow-400" />
                        <h3 className="text-lg font-black italic text-white uppercase tracking-wider">Premium Access</h3>
                    </div>

                    <div className="space-y-3 relative z-10">
                        {USER_PREMIUM_ACCESS.map((item) => (
                            <div key={item.id} className="flex items-center justify-between bg-black/40 border border-yellow-500/10 p-3 rounded-xl hover:border-yellow-500/30 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className="h-8 w-8 rounded-lg bg-yellow-500/10 flex items-center justify-center text-yellow-500">
                                        <CheckCircle2 className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-white leading-none">{item.name}</p>
                                        <p className="text-[10px] text-gray-500 uppercase mt-1 tracking-wider">{item.type}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <Button className="w-full mt-6 bg-yellow-500 hover:bg-yellow-400 text-black font-black uppercase tracking-wider text-xs">
                        Manage Subscription
                    </Button>
                </div>

                {/* 5. DSA ANALYSIS (Specific to DSA) */}
                <div className="bg-[#09090b] border border-white/10 rounded-3xl p-6 sm:p-8">
                    <div className="flex items-center gap-2 mb-6">
                        <BarChart3 className="w-5 h-5 text-indigo-500" />
                        <h3 className="text-lg font-black italic text-white uppercase tracking-wider">DSA Mastery</h3>
                    </div>

                    {/* DSA Weekly Bar Chart */}
                    <div className="mb-8">
                        <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-4">Problems Solved (Last 7 Days)</p>
                        <div className="h-32 flex items-end justify-between gap-2">
                            {weeklyDSA.map((height, i) => (
                                <div key={i} className="w-full flex flex-col items-center gap-2 group">
                                    <div 
                                        className="w-full bg-gray-800 rounded-t-sm group-hover:bg-indigo-500 transition-all duration-500 relative"
                                        style={{ height: `${height}%` }}
                                    ></div>
                                    <span className="text-[10px] text-gray-600 font-medium">{['M','T','W','T','F','S','S'][i]}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Topic Specific Bars */}
                    <div className="space-y-5">
                        <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-2">Topic Strength</p>
                        <SkillBar label="Arrays & Strings" percent={85} color="bg-green-500" />
                        <SkillBar label="Recursion & DP" percent={45} color="bg-orange-500" />
                        <SkillBar label="Trees & Graphs" percent={30} color="bg-red-500" />
                        <SkillBar label="Linked Lists" percent={90} color="bg-blue-500" />
                    </div>
                </div>

            </div>
        </div>
      </div>
      <Footer />
    </AppShell>
  );
}

// --- SUB-COMPONENTS ---

function StatCard({ icon, label, value, trendColor, suffix }: any) {
    return (
        <div className="flex flex-col items-center justify-center border-r border-white/5 last:border-0 p-4 first:rounded-l-2xl last:rounded-r-2xl">
            <div className="flex items-center gap-2 text-gray-500 text-[10px] uppercase font-bold tracking-widest mb-2">
                {icon} {label}
            </div>
            <div className="text-3xl sm:text-4xl font-black italic text-white tracking-tighter">
                {value} {suffix && <span className="text-lg not-italic text-gray-600 font-medium ml-1">{suffix}</span>}
            </div>
        </div>
    )
}

function SkillBar({ label, percent, color }: any) {
    return (
        <div className="group">
            <div className="flex justify-between text-xs mb-1.5">
                <span className="text-gray-300 font-medium">{label}</span>
                <span className="text-gray-500 group-hover:text-white transition-colors">{percent}%</span>
            </div>
            <div className="h-2 w-full bg-gray-800 rounded-full overflow-hidden">
                <div 
                    className={`h-full rounded-full transition-all duration-1000 ${color}`} 
                    style={{ width: `${percent}%` }}
                />
            </div>
        </div>
    )
}