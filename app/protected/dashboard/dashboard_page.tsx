'use client';

import { useAuthGuard } from '@/lib/useAuthGuard';
import { useAuth } from '@/components/layout/AuthProvider';
import { useTimeTracking } from '@/hooks/useTimeTracking';
import Button from '@/components/ui/Button';
import AppShell from '@/components/ui/AppShell';
import { useEffect, useState } from 'react';
import { getUserXPDirect, getUserStats } from '@/services/users.service';
import {
  getTopicWiseProgress,
  getWeakTopics,
  getWeeklyActivity,
  getPlatformStats,
  getXPByTopic,
  getUserSolvedProblems,
  getTimeSpentOnPlatform,
  getWeeklyTimeSpent,
} from '@/services/dashboard.service';
import { getWeeklyTime, getTotalTime } from '@/services/timeTracking.service';
import { listPublishedCourses } from '@/services/courses.service';
import Link from 'next/link';
import {
  Zap,
  Trophy,
  Target,
  Activity,
  Calendar,
  Search,
  LogOut,
  CheckCircle2,
  Video,
  Users,
  ChevronRight,
  Settings,
  BarChart3,
  Sword,
  Crown,
  LayoutDashboard,
  Clock,
  Lock,
  AlertCircle,
  Heart,
} from 'lucide-react';

// --- NAVIGATION DATA (Your Specific Tabs) ---
const SIDEBAR_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: <LayoutDashboard className="w-5 h-5" />,
    active: true,
  },
  {
    id: 'course-analysis',
    label: 'Course Analysis',
    icon: <BarChart3 className="w-5 h-5" />,
    active: false,
  },
  {
    id: 'practice-arena',
    label: 'Practice Arena',
    icon: <Sword className="w-5 h-5" />,
    active: false,
  },
  { id: 'hackathon', label: 'Hackathons', icon: <Trophy className="w-5 h-5" />, active: false },
  { id: 'premium', label: 'Premium Access', icon: <Crown className="w-5 h-5" />, active: false },
  { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" />, active: false },
];

// --- TAB COMPONENTS ---
function WeeklyAnalysisTab({ weeklyTime }: { weeklyTime: number[] }) {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const maxTime = Math.max(...weeklyTime, 1);

  return (
    <div className="space-y-6">
      <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-red-400" /> Weekly Time Analysis
        </h3>
        <div className="h-48 flex items-end justify-between gap-3 px-2">
          {weeklyTime.map((time, i) => (
            <div key={i} className="w-full flex flex-col items-center gap-2 group">
              <div className="text-xs font-bold text-gray-400">{time}m</div>
              <div
                className="w-full bg-red-900/30 rounded-t-sm group-hover:bg-gradient-to-t group-hover:from-red-500 group-hover:to-red-600 transition-all duration-300 relative border-t border-x border-red-500/20"
                style={{ height: `${Math.max(10, (time / maxTime) * 100)}%` }}
              ></div>
              <div className="text-xs text-gray-500">{days[i]}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-4">
          <h4 className="text-sm font-bold text-red-400 mb-2">Today's Time</h4>
          <div className="text-2xl font-black text-white">{weeklyTime[6]} minutes</div>
        </div>
        <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-4">
          <h4 className="text-sm font-bold text-red-400 mb-2">Weekly Total</h4>
          <div className="text-2xl font-black text-white">
            {weeklyTime.reduce((a, b) => a + b, 0)} minutes
          </div>
        </div>
        <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-4">
          <h4 className="text-sm font-bold text-red-400 mb-2">Daily Average</h4>
          <div className="text-2xl font-black text-white">
            {Math.round(weeklyTime.reduce((a, b) => a + b, 0) / 7)} minutes
          </div>
        </div>
      </div>
    </div>
  );
}

// --- DUMMY DATA FOR UI MATCHING ---
const UPCOMING_SCHEDULE = [
  {
    id: 'ev1',
    type: 'live_class',
    title: 'DSA - Binary Search',
    time: 'Today | 8:00 PM',
    btnText: 'Join Now',
  },
  {
    id: 'ev2',
    type: 'meeting',
    title: 'Mock Interview',
    time: 'Tomorrow | 6:00 PM',
    btnText: 'Set Reminder',
  },
];

const WEAK_TOPICS = [
  { name: 'Graphs', reason: 'High Wrong %' },
  { name: 'Dynamic Programming', reason: 'Low Attempts' },
];

const TOPIC_PROGRESS = [
  { name: 'Arrays', percent: 70 },
  { name: 'Strings', percent: 60 },
  { name: 'Stack / Queue', percent: 40 },
  { name: 'Recursion', percent: 30 },
  { name: 'Trees', percent: 20 },
];

// Mock Weekly Activity Data (Mon-Sun)
const WEEKLY_ACTIVITY = [40, 70, 45, 90, 60, 30, 80];

export default function DashboardPage() {
  const user = useAuthGuard();
  const { logout } = useAuth();

  // Use time tracking hook
  useTimeTracking(user?.uid);

  const [stats, setStats] = useState({
    xp: 0,
    streak: 0,
    rank: 0,
    topicXP: 0,
    solved: 0,
  });

  const [topicProgress, setTopicProgress] = useState<any[]>([]);
  const [weakTopics, setWeakTopics] = useState<any[]>([]);
  const [weeklyActivity, setWeeklyActivity] = useState<number[]>([]);
  const [weeklyTime, setWeeklyTime] = useState<number[]>([]);
  const [platformStats, setPlatformStats] = useState({ avgTime: 0, totalTime: 0 });
  const [babuaCourse, setBabuaCourse] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarItems, setSidebarItems] = useState(SIDEBAR_ITEMS);

  useEffect(() => {
    if (!user?.uid) return;

    const fetchData = async () => {
      try {
        // Get user stats
        const userXP = await getUserXPDirect(user.uid);
        const otherStats = await getUserStats(user.uid, user);

        // Get Babua patterns course
        const courses = await listPublishedCourses();
        const patternsCourse =
          courses.find(
            c =>
              c.title?.toLowerCase().includes('pattern') || c.title?.toLowerCase().includes('dsa')
          ) || courses[0]; // Fallback to first course

        setBabuaCourse(patternsCourse);

        if (patternsCourse) {
          // Get topic-wise progress
          const topics = await getTopicWiseProgress(user.uid, patternsCourse.id);
          setTopicProgress(topics);

          // Get weak topics
          const weak = await getWeakTopics(user.uid, patternsCourse.id);
          setWeakTopics(weak);

          // Get XP by topic
          const topicXP = await getXPByTopic(user.uid, patternsCourse.id);

          // Get user's solved problems from practice arena
          const solvedProblems = await getUserSolvedProblems(user.uid);
          console.log('Solved problems count:', solvedProblems); // Debug log

          // Get weekly time spent from new service
          const weeklyTimeData = await getWeeklyTime(user.uid);
          setWeeklyTime(weeklyTimeData);

          // Get total time spent
          const totalTimeSpent = await getTotalTime(user.uid);

          setStats({
            xp: userXP,
            streak: otherStats.streak || 15,
            rank: otherStats.rank || 4,
            topicXP: topicXP,
            solved: solvedProblems || 0, // Ensure we have a fallback
          });

          // Update weekly activity with time spent
          setWeeklyActivity(weeklyTimeData);

          // Update platform stats with real time data
          setPlatformStats({
            avgTime: Math.round(totalTimeSpent / 30), // Daily average
            totalTime: totalTimeSpent,
          });
        }
      } catch (e) {
        console.error('Dashboard error', e);
      }
    };
    fetchData();
  }, [user]);

  if (!user) return null;

  return (
    <AppShell>
      {/* GLOBAL BACKGROUND - Pure black */}
      <div className="fixed inset-0 bg-black -z-50" />

      {/* Animated red background to match theme */}
      <div className="fixed inset-0 -z-40 pointer-events-none overflow-hidden flex justify-center items-center">
        <div className="absolute top-[-10%] w-[70vw] h-[70vh] bg-red-700/10 blur-[130px] rounded-full animate-pulse" />
        <div
          className="absolute top-[5%] w-[50vw] h-[50vh] bg-red-600/10 blur-[100px] rounded-full animate-pulse"
          style={{ animationDelay: '1.5s' }}
        />
      </div>

      <div className="flex min-h-screen font-sans text-gray-100">
        {/* --- 1. SIDEBAR (Fixed Left) --- */}
        <aside className="hidden md:flex flex-col w-64 bg-black/80 backdrop-blur-md border-r border-red-500/10 fixed h-full z-30">
          <div className="p-6 pt-8 pb-6">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center">
                <LayoutDashboard className="w-4 h-4 text-white" />
              </div>
              <h1 className="text-xl font-bold text-white">Dashboard</h1>
            </div>
          </div>
          <nav className="flex-1 px-3 space-y-1.5 overflow-y-auto">
            {sidebarItems.map(item => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarItems(prev =>
                    prev.map(i =>
                      i.id === item.id ? { ...i, active: true } : { ...i, active: false }
                    )
                  );
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  item.active
                    ? 'bg-gradient-to-r from-red-500/20 to-red-600/20 text-white border border-red-500/30 shadow-[0_0_20px_rgba(239,68,68,0.3)]'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
          <div className="p-4 border-t border-red-500/10 bg-black/40 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-red-500 to-red-600 p-[2px]">
                <img
                  src={user.photoURL || '/default-profile.png'}
                  alt="User"
                  className="h-full w-full rounded-full object-cover bg-black"
                />
              </div>
              <div className="overflow-hidden flex-1">
                <p className="text-sm font-medium text-white truncate">
                  {user.displayName || 'User'}
                </p>
                <p className="text-[10px] text-gray-400 truncate">{user.email}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className="text-gray-400 hover:text-red-400"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </aside>

        {/* --- MAIN CONTENT (Right Side) --- */}
        <main className="flex-1 md:ml-64 p-4 sm:p-6 lg:p-8 relative z-10 max-w-[1600px]">
          {/* HEADER: User Welcome Only */}
          <div className="mb-8 flex justify-between items-center">
            <div className="hidden md:flex items-center gap-2">
              <span className="text-sm font-medium text-gray-400">Welcome,</span>
              <span className="text-sm font-bold text-white">{user.displayName}</span>
            </div>
          </div>
          {/* --- TAB CONTENT --- */}
          {activeTab === 'dashboard' && (
            <>
              {/* --- ROW 1: STATS CARDS --- */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <StatCard
                  label="Problems Solved"
                  value={stats.solved}
                  icon={<CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                />
                <StatCard
                  label="Streak"
                  value={stats.streak}
                  suffix="Days"
                  icon={<Zap className="w-5 h-5 text-orange-500" />}
                />
                <StatCard
                  label="XP"
                  value={stats.topicXP}
                  icon={<Target className="w-5 h-5 text-red-500" />}
                />
                <StatCard
                  label="Cohort Rank"
                  value={`#${stats.rank}`}
                  icon={<Trophy className="w-5 h-5 text-yellow-500" />}
                />
              </div>

              {/* --- ROW 2: 3-COLUMN GRID --- */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                {/* COL 1: Upcoming Meetings */}
                <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-5 flex flex-col h-full">
                  <h3 className="text-xs font-bold text-red-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <Calendar className="w-4 h-4" /> Upcoming Meetings
                  </h3>
                  <div className="space-y-4">
                    {UPCOMING_SCHEDULE.map(ev => (
                      <div
                        key={ev.id}
                        className="bg-red-900/20 border border-red-500/20 rounded-xl p-4 hover:border-red-500/40 transition-colors"
                      >
                        <div className="flex items-center gap-2 mb-2">
                          {ev.type === 'live_class' ? (
                            <Video className="w-3.5 h-3.5 text-red-400" />
                          ) : (
                            <Users className="w-3.5 h-3.5 text-red-400" />
                          )}
                          <span className="text-sm font-bold text-white">{ev.title}</span>
                        </div>
                        <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-3">
                          {ev.time}
                        </p>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="w-full h-8 bg-white text-black hover:bg-gray-200 text-xs font-bold uppercase tracking-wide rounded-lg"
                          >
                            {ev.btnText}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* COL 2: DSA Topic Progress */}
                <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-5 flex flex-col h-full">
                  <h3 className="text-xs font-bold text-red-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <Activity className="w-4 h-4" /> DSA Topic Progress
                  </h3>
                  <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                    {topicProgress.length > 0
                      ? topicProgress.map(topic => (
                          <div key={topic.topic}>
                            <div className="flex justify-between text-[11px] font-bold text-gray-400 mb-1.5 uppercase tracking-wide">
                              <span>{topic.topic}</span>
                              <span>{topic.progressPercentage}%</span>
                            </div>
                            <div className="h-2 w-full bg-red-900/30 rounded-full overflow-hidden border border-red-500/20">
                              <div
                                className="h-full bg-gradient-to-r from-red-500 to-red-600 rounded-full"
                                style={{ width: `${topic.progressPercentage}%` }}
                              />
                            </div>
                            {topic.patterns && topic.patterns.length > 0 && (
                              <div className="mt-1 flex flex-wrap gap-1">
                                {topic.patterns.slice(0, 2).map((pattern: string, i: number) => (
                                  <span
                                    key={i}
                                    className="text-[8px] text-gray-600 bg-gray-800 px-1.5 py-0.5 rounded"
                                  >
                                    {pattern}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        ))
                      : TOPIC_PROGRESS.map(topic => (
                          <div key={topic.name}>
                            <div className="flex justify-between text-[11px] font-bold text-gray-400 mb-1.5 uppercase tracking-wide">
                              <span>{topic.name}</span>
                              <span>{topic.percent}%</span>
                            </div>
                            <div className="h-2 w-full bg-red-900/30 rounded-full overflow-hidden border border-red-500/20">
                              <div
                                className="h-full bg-gradient-to-r from-red-500 to-red-600 rounded-full"
                                style={{ width: `${topic.percent}%` }}
                              />
                            </div>
                          </div>
                        ))}
                  </div>
                </div>

                {/* COL 3: Weak Topics */}
                <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-5 flex flex-col h-full">
                  <h3 className="text-xs font-bold text-red-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" /> Weak Topics
                  </h3>
                  <div className="space-y-3 flex-1">
                    {weakTopics.length > 0
                      ? weakTopics.map((topic, i) => (
                          <div
                            key={i}
                            className="flex justify-between items-center p-3.5 bg-red-900/20 border border-red-500/20 rounded-xl"
                          >
                            <div>
                              <p className="text-sm font-bold text-white mb-0.5">{topic.name}</p>
                              <p className="text-[10px] text-red-400 font-bold uppercase tracking-wide">
                                {topic.reason} ({topic.watchedVideos}/{topic.totalVideos} videos)
                              </p>
                            </div>
                            <div className="text-right">
                              <div className="text-lg font-black text-white">
                                {topic.progressPercentage}%
                              </div>
                            </div>
                          </div>
                        ))
                      : WEAK_TOPICS.map((topic, i) => (
                          <div
                            key={i}
                            className="flex justify-between items-center p-3.5 bg-red-900/20 border border-red-500/20 rounded-xl"
                          >
                            <div>
                              <p className="text-sm font-bold text-white mb-0.5">{topic.name}</p>
                              <p className="text-[10px] text-red-400 font-bold uppercase tracking-wide">
                                {topic.reason}
                              </p>
                            </div>
                          </div>
                        ))}
                  </div>
                  <Button className="w-full mt-4 bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 h-10 font-bold uppercase tracking-wide text-xs rounded-lg shadow-[0_0_20px_rgba(239,68,68,0.3)]">
                    Practice Now
                  </Button>
                </div>
              </div>

              {/* --- ROW 3: WEEKLY ANALYSIS & PREMIUM --- */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Weekly Analysis (Col Span 8) */}
                <div className="lg:col-span-8">
                  <WeeklyAnalysisTab weeklyTime={weeklyTime} />
                </div>

                {/* Premium Features (Col Span 4) */}
                <div className="lg:col-span-4 bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-6 relative overflow-hidden flex flex-col">
                  <div className="flex items-center gap-2 mb-4 text-red-400">
                    <Lock className="w-4 h-4" />
                    <span className="text-xs font-black uppercase tracking-widest">
                      Premium Features
                    </span>
                  </div>

                  <ul className="space-y-2 mb-6 flex-1">
                    {['1:1 Mentorship', 'Mock Interviews', 'Advanced Analytics'].map(item => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-sm text-gray-300 font-bold"
                      >
                        <div className="h-1.5 w-1.5 rounded-full bg-red-400" /> {item}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto border-t border-dashed border-red-500/20 pt-4">
                    <p className="text-xl font-black text-white italic mb-3">
                      ₹ 999{' '}
                      <span className="text-[10px] font-bold text-gray-500 not-italic uppercase tracking-wide">
                        Lifetime Offer
                      </span>
                    </p>
                    <Button className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-black uppercase tracking-wider text-xs h-9 rounded-lg shadow-[0_0_20px_rgba(239,68,68,0.3)]">
                      Upgrade to Premium
                    </Button>
                  </div>
                </div>
              </div>

              {/* No Footer - Dashboard Only */}
            </>
          )}
          {activeTab === 'course-analysis' && (
            <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-8">
              <h2 className="text-2xl font-bold text-white mb-4">Course Analysis</h2>
              <p className="text-gray-400">
                Detailed course progress and performance analytics coming soon...
              </p>
            </div>
          )}

          {activeTab === 'practice-arena' && (
            <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-8">
              <h2 className="text-2xl font-bold text-white mb-4">Practice Arena</h2>
              <p className="text-gray-400">
                Practice problems and coding challenges coming soon...
              </p>
            </div>
          )}
          {activeTab === 'hackathon' && (
            <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-8">
              <h2 className="text-2xl font-bold text-white mb-4">Hackathons</h2>
              <p className="text-gray-400">Upcoming hackathons and competitions coming soon...</p>
            </div>
          )}

          {activeTab === 'premium' && (
            <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-8">
              <h2 className="text-2xl font-bold text-white mb-4">Premium Access</h2>
              <p className="text-gray-400">Premium features and benefits coming soon...</p>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-8">
              <h2 className="text-2xl font-bold text-white mb-4">Settings</h2>
              <p className="text-gray-400">Account settings and preferences coming soon...</p>
            </div>
          )}
        </main>
      </div>
    </AppShell>
  );
}

// --- SUB COMPONENTS ---

function StatCard({ label, value, suffix, icon }: any) {
  return (
    <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-5 flex flex-col justify-between hover:border-red-500/30 transition-all duration-300 group">
      <div className="flex justify-between items-start mb-4">
        <span className="text-[10px] font-bold text-red-400 uppercase tracking-widest">
          {label}
        </span>
        <span className="opacity-80 grayscale group-hover:grayscale-0 transition-all">{icon}</span>
      </div>
      <div className="text-3xl font-black italic text-white tracking-tighter">
        {value}{' '}
        {suffix && (
          <span className="text-base not-italic text-gray-500 font-medium ml-1">{suffix}</span>
        )}
      </div>
    </div>
  );
}
