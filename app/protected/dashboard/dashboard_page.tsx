'use client';
import { useAuthGuard } from '@/lib/useAuthGuard';
import { useTimeTracking } from '@/hooks/useTimeTracking';
import AppShell from '@/components/ui/AppShell';
import Button from '@/components/ui/Button';
import { useEffect, useState } from 'react';
import {
  getUserXPDirect,
  getUserStats,
  checkUserPremiumStatus,
} from '@/services/users.service';
import { getUpcomingEvents } from '@/services/dashboard.service';
import { getQuestions } from '@/services/questions.service';
import { subscribeToProgress } from '@/services/userProgress.service';
import {
  subscribeToCourseProgress,
  updateCourseProgressPercentage,
} from '@/services/courseProgress.service';
import { getWeeklyTime } from '@/services/timeTracking.service';
import { listPublishedCourses } from '@/services/courses.service';
import { listPublishedModulesByCourseId } from '@/services/modules.service';
import { listPublishedLessonsByCourseId } from '@/services/lessons.service';
import {
  Zap,
  Trophy,
  Target,
  Calendar,
  CheckCircle2,
  Video,
  Users,
  ChevronRight,
  Settings,
  BarChart3,
  Sword,
  LayoutDashboard,
  Lock,
  X,
  Flame,
  ArrowUpRight,
  LogOut,
  Crown,
  Activity,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import ProfileIcon from '@/components/ui/ProfileIcon';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { updatePassword, signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import Footer from '@/components/layout/Footer';

// --- COMPONENTS ---

// 1. Detailed Weekly Chart (Fixed for Rolling Window)
function WeeklyAnalysisChart({ weeklyTime }: { weeklyTime: number[] }) {
  // Generate labels for the Last 7 Days dynamically
  // This ensures the last bar is always "Today"
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i)); // Go back 6 days, then forward
    return d.toLocaleDateString('en-US', { weekday: 'short' });
  });

  // Ensure we have data, otherwise default to zeros
  const validWeeklyTime =
    Array.isArray(weeklyTime) && weeklyTime.length === 7 ? weeklyTime : [0, 0, 0, 0, 0, 0, 0];

  const totalTime = validWeeklyTime.reduce((a, b) => a + b, 0);
  const avgTime = Math.round(totalTime / 7);
  const maxTime = Math.max(Math.max(...validWeeklyTime), 60);

  return (
    <div className="bg-zinc-900/40 backdrop-blur-lg border border-zinc-700/50 rounded-3xl p-6 relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-br from-red-500/3 via-transparent to-orange-500/3 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.01),transparent_50%)] pointer-events-none" />

      {/* Header Section */}
      <div className="flex flex-col gap-4 mb-6 relative z-10">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-lg font-black text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-red-500" /> Weekly Activity
            </h3>
            <p className="text-zinc-500 text-xs font-bold uppercase tracking-wider mt-1">
              Last 7 Days
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-black text-white">
              {totalTime}
              <span className="text-sm text-zinc-600 ml-1">m</span>
            </div>
            <p className="text-xs text-zinc-500 mt-1 italic">Consistency beats intensity.</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-zinc-500 bg-zinc-800/50 backdrop-blur-sm p-2 rounded-lg border border-zinc-700/30">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          Average per Day: <span className="text-white font-bold">{avgTime} mins</span>
        </div>
      </div>

      {/* Chart Bars Section */}
      <div className="h-40 flex items-end justify-between gap-2 relative z-10">
        {validWeeklyTime.map((time, i) => {
          const percentage = time === 0 ? 5 : (time / maxTime) * 100;

          // In a rolling chart, the last item (index 6) is always Today
          const isToday = i === 6;

          return (
            <div
              key={i}
              className="w-full h-full flex flex-col justify-end items-center gap-2 group/bar"
            >
              {/* Bar Container: Takes available vertical space above text */}
              <div className="w-full flex-1 relative flex items-end justify-center">
                {/* The Actual Bar */}
                <div
                  className={`
                    w-full max-w-[24px] rounded-t-sm relative transition-all duration-700 ease-out
                    ${
                      time > 0
                        ? 'bg-gradient-to-t from-red-600 to-orange-500 group-hover/bar:from-red-500 group-hover/bar:to-orange-400'
                        : 'bg-zinc-800 group-hover/bar:bg-zinc-700'
                    }
                    ${isToday ? 'ring-1 ring-white/50 shadow-[0_0_15px_rgba(239,68,68,0.4)]' : ''}
                  `}
                  style={{ height: `${percentage}%` }}
                >
                  {/* Tooltip on Hover */}
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap border border-zinc-800 pointer-events-none z-20 shadow-xl">
                    {time}m
                  </div>
                </div>
              </div>

              {/* Day Label */}
              <span
                className={`text-[10px] font-bold uppercase transition-colors ${
                  isToday ? 'text-red-500' : 'text-zinc-600 group-hover/bar:text-zinc-400'
                }`}
              >
                {days[i]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// 2. Rich Stat Card
function RichStatCard({ label, value, icon, subValue }: any) {
  return (
    <div className="bg-zinc-900/40 backdrop-blur-lg border border-zinc-700/50 p-6 rounded-2xl hover:border-red-500/30 hover:bg-zinc-900/60 transition-all duration-300 group relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-red-500/3 via-transparent to-orange-500/3 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.01),transparent_50%)] pointer-events-none" />

      <div className="relative z-10">
        <div className="flex justify-between items-start mb-4">
          <div className="p-3 bg-zinc-800/50 backdrop-blur-sm rounded-xl group-hover:scale-110 transition-transform duration-300 group-hover:bg-zinc-700/50 border border-zinc-700/30">
            {icon}
          </div>
          {subValue && (
            <span className="text-[10px] font-bold bg-zinc-800/50 backdrop-blur-sm text-zinc-400 px-2 py-1 rounded-full border border-zinc-700/30">
              {subValue}
            </span>
          )}
        </div>
        <div className="text-3xl font-black text-white tracking-tight mb-1">{value}</div>
        <div className="text-xs font-bold text-zinc-500 uppercase tracking-wider">{label}</div>
      </div>
    </div>
  );
}

// --- MAIN PAGE ---

export default function DashboardPage() {
  const user = useAuthGuard();
  useTimeTracking(user?.uid);

  // --- 1. DECLARE ALL HOOKS FIRST ---

  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({ xp: 0, streak: 0, rank: 0, topicXP: 0, solved: 0 });
  const [weeklyTime, setWeeklyTime] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState(false);

  // Password State
  const [passwordData, setPasswordData] = useState({
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  // Data State
  const [upcomingEvents, setUpcomingEvents] = useState<any[]>([]);
  const [userProgress, setUserProgress] = useState<Record<string, any>>({});
  const [courseProgress, setCourseProgress] = useState<Record<string, any>>({});

  // Premium Status State
  const [isPremium, setIsPremium] = useState(false);

  // Course State
  const [courses, setCourses] = useState<any[]>([]);
  const [activeCourse, setActiveCourse] = useState<any>(null);
  const [courseModules, setCourseModules] = useState<any[]>([]);
  const [courseLessons, setCourseLessons] = useState<any[]>([]);
  const [courseAnalysisLoading, setCourseAnalysisLoading] = useState(false);
  const [overallProgress, setOverallProgress] = useState(0);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());

  // Practice State
  const [practiceProblems, setPracticeProblems] = useState<any[]>([]);
  const [practiceStats, setPracticeStats] = useState<any>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [practiceLoading, setPracticeLoading] = useState(false);
  const [solvedProblemIds, setSolvedProblemIds] = useState<Set<string>>(new Set());

  // --- 2. DECLARE ALL FUNCTIONS ---

  const handleSignOut = async () => {
    await signOut(auth);
    window.location.href = '/auth/login';
  };

  const handlePasswordChange = (key: string, value: string) => {
    setPasswordData(prev => ({ ...prev, [key]: value }));
    setPasswordError('');
    setPasswordSuccess('');
  };

  const handlePasswordUpdate = async () => {
    if (!auth.currentUser) return;
    setPasswordError('');
    setPasswordSuccess('');

    if (passwordData.newPassword.length < 6) {
      return setPasswordError('Password must be at least 6 characters long.');
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return setPasswordError('Passwords do not match.');
    }

    setDataLoading(true);
    try {
      await updatePassword(auth.currentUser, passwordData.newPassword);
      setPasswordSuccess('Password updated successfully.');
      setPasswordData({ newPassword: '', confirmPassword: '' });
    } catch (e: any) {
      if (e.code === 'auth/requires-recent-login') {
        setPasswordError('Please sign out and sign in again to update your password.');
      } else {
        setPasswordError(e.message || 'Failed to update password.');
      }
    } finally {
      setDataLoading(false);
    }
  };

  const normalizeId = (id: string) =>
    id
      ? id
          .toLowerCase()
          .trim()
          .replace(/^[0-9]+[\.\-\s]*/, '')
          .replace(/[^a-z0-9]+/g, '-')
      : '';

  const loadPracticeArena = async () => {
    if (!user?.uid) return;
    setPracticeLoading(true);
    try {
      const allProblems = await getQuestions();
      setPracticeProblems(allProblems);
      const progressSnap = await getDocs(collection(db, 'users', user.uid, 'questionProgress'));
      const solvedLookup = new Set<string>();
      const difficultyCounts = { Easy: 0, Medium: 0, Hard: 0 };
      let rawSolvedCount = 0;
      progressSnap.forEach(doc => {
        const data = doc.data();
        rawSolvedCount++;
        solvedLookup.add(doc.id);
        solvedLookup.add(normalizeId(data.problemTitle || doc.id));
        let diff = data.difficulty;
        if (!diff) {
          const staticProb = allProblems.find(
            (p: any) => p.id === doc.id || normalizeId(p.title) === normalizeId(doc.id)
          );
          if (staticProb) diff = staticProb.difficulty;
        }
        if (!diff) diff = 'Medium';
        if (['Easy', 'Medium', 'Hard'].includes(diff))
          difficultyCounts[diff as 'Easy' | 'Medium' | 'Hard']++;
      });
      setSolvedProblemIds(solvedLookup);
      setPracticeStats({
        totalSolved: rawSolvedCount,
        totalQuestions: allProblems.length,
        difficultyBreakdown: difficultyCounts,
        successRate:
          allProblems.length > 0 ? Math.round((rawSolvedCount / allProblems.length) * 100) : 0,
      });
      setStats(prev => ({ ...prev, solved: rawSolvedCount }));
    } catch (e) {
      console.error('Error loading practice arena:', e);
      setPracticeProblems([]);
      setPracticeStats({
        totalSolved: 0,
        totalQuestions: 0,
        difficultyBreakdown: { Easy: 0, Medium: 0, Hard: 0 },
        successRate: 0,
      });
      setSolvedProblemIds(new Set());
    } finally {
      setPracticeLoading(false);
    }
  };

  const loadCourseAnalysis = async () => {
    if (!user?.uid) return;
    setCourseAnalysisLoading(true);
    try {
      const publishedCourses = await listPublishedCourses();
      setCourses(publishedCourses);
    } catch (e) {
      console.error('Error loading course analysis:', e);
      setCourses([]);
    } finally {
      setCourseAnalysisLoading(false);
    }
  };

  const handleCourseSelect = async (course: any) => {
    if (!user?.uid) return;
    setActiveCourse(course);
    setCourseAnalysisLoading(true);
    setExpandedModules(new Set());
    try {
      const [modulesData, lessonsData] = await Promise.all([
        listPublishedModulesByCourseId(course.id),
        listPublishedLessonsByCourseId(course.id),
      ]);
      setCourseModules(modulesData);
      setCourseLessons(lessonsData);
      await updateCourseProgressPercentage(user.uid, course.id, lessonsData.length);
      const current = courseProgress[course.id];
      const completedCount = current?.completedLessons?.length || 0;
      setOverallProgress(
        lessonsData.length > 0 ? Math.round((completedCount / lessonsData.length) * 100) : 0
      );
    } catch (e) {
      console.error('Error selecting course:', e);
      setCourseModules([]);
      setCourseLessons([]);
      setOverallProgress(0);
    } finally {
      setCourseAnalysisLoading(false);
    }
  };

  const isLessonCompleted = (id: string) =>
    activeCourse && courseProgress[activeCourse.id]?.completedLessons?.includes(id);

  const getCompletedLessonsCount = () =>
    activeCourse ? courseProgress[activeCourse.id]?.completedLessons?.length || 0 : 0;

  const getModuleProgress = (moduleId: string) => {
    const modLessons = courseLessons.filter(l => l.moduleId === moduleId);
    const completed = modLessons.filter(l => isLessonCompleted(l.id)).length;
    return modLessons.length > 0 ? Math.round((completed / modLessons.length) * 100) : 0;
  };

  const toggleModuleExpansion = (id: string) =>
    setExpandedModules(prev => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const categories = [
    'All',
    ...Array.from(new Set(practiceProblems.map((p: any) => p.pattern || 'General'))),
  ];

  const getFilteredProblems = () =>
    selectedCategory === 'All'
      ? practiceProblems
      : practiceProblems.filter((p: any) => (p.pattern || 'General') === selectedCategory);

  const deselectCourse = () => {
    setActiveCourse(null);
    setCourseModules([]);
    setCourseLessons([]);
    setOverallProgress(0);
    setExpandedModules(new Set());
  };

  // --- 3. DECLARE ALL EFFECTS ---

  useEffect(() => {
    if (!user?.uid) return;

    let unsubscribeProgress: () => void = () => {};
    let unsubscribeCourseProgress: () => void = () => {};

    const setupData = async () => {
      try {
        unsubscribeProgress = subscribeToProgress(user.uid, progressData => {
          setUserProgress(progressData);
          setStats(prev => ({
            ...prev,
            solved: Object.keys(progressData).filter(k => !k.startsWith('lesson_')).length,
          }));
        });
        unsubscribeCourseProgress = subscribeToCourseProgress(user.uid, data =>
          setCourseProgress(data)
        );
      } catch (error) {
        console.error('Error setting up subscriptions:', error);
      }

      const fetchData = async () => {
        if (!user?.uid) {
          console.error('No user UID available for fetching data');
          setDataError(true);
          return;
        }

        try {
          console.log('Fetching dashboard data for user:', user.uid);
          const userXP = await getUserXPDirect(user.uid);
          const otherStats = await getUserStats(user.uid, user);
          const solvedDocs = await getDocs(collection(db, 'users', user.uid, 'questionProgress'));
          setStats({
            xp: userXP,
            streak: otherStats.streak || 0,
            rank: otherStats.rank || 0,
            topicXP: userXP,
            solved: solvedDocs.size,
          });
          setWeeklyTime(await getWeeklyTime(user.uid));
          setUpcomingEvents(await getUpcomingEvents(user.uid));

          const premiumStatus = await checkUserPremiumStatus(user.uid);
          setIsPremium(premiumStatus);
        } catch (e: any) {
          console.error('Error fetching dashboard data:', e);
          setDataError(true);
          setStats({
            xp: 0,
            streak: 0,
            rank: 0,
            topicXP: 0,
            solved: 0,
          });
          setWeeklyTime([0, 0, 0, 0, 0, 0, 0]);
          setUpcomingEvents([]);
        }
      };
      fetchData();
    };

    setupData();

    return () => {
      unsubscribeProgress();
      unsubscribeCourseProgress();
    };
  }, [user]);

  useEffect(() => {
    if (activeTab === 'course-analysis' && activeCourse && courseLessons.length > 0) {
      const current = courseProgress[activeCourse.id];
      const completed = current?.completedLessons?.length || 0;
      setOverallProgress(Math.round((completed / courseLessons.length) * 100));
    }
  }, [courseProgress, activeCourse, activeTab, courseLessons]);

  useEffect(() => {
    if (activeTab === 'course-analysis' && courses.length === 0) loadCourseAnalysis();
    if (activeTab === 'practice-arena' && practiceProblems.length === 0) loadPracticeArena();
  }, [activeTab, user]);

  const TABS = [
    { id: 'dashboard', label: 'Overview' },
    { id: 'course-analysis', label: 'Your Active Courses' },
    { id: 'practice-arena', label: 'Practice Arena' },
    { id: 'settings', label: 'Account Settings' },
  ];

  // --- 4. SAFE EARLY RETURNS AFTER ALL HOOKS ---

  if (user === undefined || !user) {
    return (
      <AppShell>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-zinc-400">Loading...</div>
        </div>
      </AppShell>
    );
  }

  // --- 5. MAIN RENDER ---

  return (
    <AppShell>
      <div className="fixed inset-0 z-0 bg-black">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_10%,#000_90%)]" />
      </div>

      <div
        className="relative z-10 min-h-screen text-gray-100 p-4 md:p-8 max-w-7xl mx-auto"
        style={{ fontFamily: 'Space Grotesk, sans-serif' }}
      >
        <div className="lg:hidden flex justify-between items-center mb-6 bg-zinc-900/50 backdrop-blur-lg p-4 rounded-2xl border border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-red-500 to-orange-500 p-[1px]">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  className="rounded-full bg-black h-full w-full object-cover"
                  alt="Profile"
                  onError={e => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.nextElementSibling?.classList.remove('hidden');
                  }}
                />
              ) : null}
              <div
                className={`rounded-full bg-black h-full w-full flex items-center justify-center ${user.photoURL ? 'hidden' : ''}`}
              >
                <ProfileIcon size="sm" />
              </div>
            </div>
            <div>
              <span className="font-bold text-sm block">{user.displayName}</span>
              <span className="text-[10px] font-black bg-gradient-to-r from-yellow-400 to-orange-500 text-black px-1.5 rounded-full flex items-center gap-0.5 w-fit">
                <Crown className="w-2 h-2" /> PRO
              </span>
            </div>
          </div>
          <Button
            size="sm"
            onClick={handleSignOut}
            className="bg-zinc-800 text-zinc-400 p-2 h-8 w-8"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="flex flex-col gap-2 py-2">
              <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">
                Hello,{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-zinc-400">
                  {user.displayName?.split(' ')[0]}
                </span>{' '}
                !
              </h1>
              <p className="text-zinc-500 font-medium">
                Continue where you left off and keep building momentum.
              </p>
            </div>

            <div className="sticky top-4 z-30 bg-[#0A0A0A]/90 backdrop-blur-xl p-1.5 rounded-2xl border border-zinc-800/80 flex overflow-x-auto no-scrollbar shadow-2xl mb-4">
              {TABS.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex-1 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all duration-300
                    ${
                      activeTab === tab.id
                        ? 'bg-zinc-800 text-white shadow-lg shadow-black/50'
                        : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50'
                    }
                  `}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 min-h-[500px] space-y-6">
              {activeTab === 'dashboard' && (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <RichStatCard
                      label="Problems Solved"
                      value={stats.solved}
                      icon={<CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                    />
                    <RichStatCard
                      label="Daily Streak"
                      value={stats.streak}
                      icon={<Zap className="w-5 h-5 text-orange-500" />}
                      subValue="Days"
                    />
                    <RichStatCard
                      label="Total XP"
                      value={stats.topicXP}
                      icon={<Target className="w-5 h-5 text-red-500" />}
                    />
                    <RichStatCard
                      label="Leaderboard Rank"
                      value={`#${stats.rank}`}
                      icon={<Trophy className="w-5 h-5 text-yellow-500" />}
                    />
                  </div>

                  <div className="p-8 rounded-3xl bg-zinc-900/40 backdrop-blur-lg border border-zinc-700/50 relative overflow-hidden min-h-[30vh] flex flex-col">
                    <div className="absolute inset-0 bg-gradient-to-br from-red-500/3 via-transparent to-orange-500/3 pointer-events-none" />
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.01),transparent_50%)] pointer-events-none" />

                    <div className="relative z-10 flex-1 flex flex-col">
                      <h3 className="font-bold text-white flex items-center gap-2 mb-6 text-lg">
                        <div className="p-2 bg-blue-500/10 backdrop-blur-sm rounded-lg border border-blue-500/20">
                          <Calendar className="w-5 h-5 text-blue-500" />
                        </div>
                        Upcoming Sessions
                      </h3>
                      <div className="space-y-3 flex-1 overflow-y-auto scrollbar-hide">
                        {upcomingEvents.length > 0 ? (
                          upcomingEvents.map(ev => (
                            <div
                              key={ev.id}
                              className={`
                                flex items-center gap-4 p-4 rounded-2xl border transition-all group cursor-pointer
                                ${
                                  ev.type === 'booking'
                                    ? 'bg-yellow-900/10 border-yellow-500/20 hover:border-yellow-500/40'
                                    : ev.type === 'subscription'
                                      ? 'bg-purple-900/10 border-purple-500/20 hover:border-purple-500/40'
                                      : 'bg-black/40 border-zinc-800 hover:border-zinc-700'
                                }
                              `}
                              onClick={() => {
                                if (ev.meetingLink) {
                                  window.open(ev.meetingLink, '_blank');
                                }
                              }}
                            >
                              <div
                                className={`p-3 rounded-xl ${
                                  ev.type === 'live_class'
                                    ? 'bg-red-500/10 text-red-500'
                                    : ev.type === 'booking'
                                      ? 'bg-yellow-500/10 text-yellow-500'
                                      : ev.type === 'subscription'
                                        ? 'bg-purple-500/10 text-purple-500'
                                        : 'bg-blue-500/10 text-blue-500'
                                }`}
                              >
                                {ev.type === 'live_class' && <Video className="w-5 h-5" />}
                                {ev.type === 'booking' && <Crown className="w-5 h-5" />}
                                {ev.type === 'subscription' && <Crown className="w-5 h-5" />}
                                {ev.type === 'meeting' && <Users className="w-5 h-5" />}
                              </div>

                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4
                                    className={`text-sm font-bold transition-colors ${
                                      ev.type === 'booking'
                                        ? 'text-yellow-100 group-hover:text-yellow-400'
                                        : ev.type === 'subscription'
                                          ? 'text-purple-100 group-hover:text-purple-400'
                                          : 'text-white group-hover:text-red-400'
                                    }`}
                                  >
                                    {ev.title}
                                  </h4>
                                  {ev.type === 'subscription' && ev.status === 'live' && (
                                    <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 text-[10px] font-bold uppercase animate-pulse">
                                      LIVE NOW
                                    </span>
                                  )}
                                  {ev.type === 'subscription' && ev.eventType && (
                                    <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400 text-[10px] font-bold uppercase">
                                      {ev.eventType === 'meeting' ? 'Meeting' : 'Live'}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs font-bold text-zinc-500 uppercase tracking-wide">
                                  {ev.time}
                                </p>
                                {ev.type === 'subscription' && ev.meetingLink && (
                                  <p className="text-xs text-purple-400 mt-1 flex items-center gap-1">
                                    Click to join →
                                  </p>
                                )}
                              </div>

                              {ev.meetingLink && (
                                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                  <div className="p-2 bg-purple-500/20 rounded-lg border border-purple-500/30">
                                    <ArrowUpRight className="w-4 h-4 text-purple-400" />
                                  </div>
                                </div>
                              )}
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-8 text-zinc-500 text-sm font-medium flex-1 flex items-center justify-center">
                            No upcoming sessions right now.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'course-analysis' && (
                <>
                  {!activeCourse ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {courses.map((course, index) => (
                        <div
                          key={course.id}
                          onClick={() => handleCourseSelect(course)}
                          className="group cursor-pointer rounded-2xl border border-zinc-700/50 bg-zinc-900/40 backdrop-blur-lg hover:bg-zinc-900/60 hover:border-zinc-600/50 transition-all duration-300 overflow-hidden relative"
                        >
                          <div className="absolute inset-0 bg-gradient-to-br from-red-500/3 via-transparent to-orange-500/3 pointer-events-none" />
                          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.01),transparent_50%)] pointer-events-none" />

                          <div className="w-full flex items-center justify-between p-6 relative z-10">
                            <div className="flex items-center gap-5">
                              <div className="h-12 w-12 shrink-0 rounded-xl bg-zinc-900/50 backdrop-blur-sm border border-zinc-700/30 flex items-center justify-center font-mono text-lg font-bold text-zinc-500 group-hover:text-white group-hover:border-zinc-600/50 transition-all">
                                {(index + 1).toString().padStart(2, '0')}
                              </div>
                              <div>
                                <h4 className="text-xl font-bold text-zinc-200 group-hover:text-white transition-colors">
                                  {course.title}
                                </h4>
                                <p className="text-sm text-zinc-500 mt-1 font-medium">
                                  {course.difficulty || 'Self-paced / Cohort-based'}
                                </p>
                              </div>
                            </div>
                            <div className="h-8 w-8 rounded-full bg-zinc-800/50 backdrop-blur-sm flex items-center justify-center text-zinc-500 group-hover:bg-white group-hover:text-black transition-all border border-zinc-700/30">
                              <ArrowUpRight className="w-4 h-4" />
                            </div>
                          </div>
                        </div>
                      ))}
                      {courses.length === 0 && !courseAnalysisLoading && (
                        <div className="col-span-2 text-center py-20 text-zinc-500">
                          No courses available yet.
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
                      <button
                        onClick={deselectCourse}
                        className="group flex items-center gap-2 text-sm font-bold text-zinc-500 hover:text-white transition-colors"
                      >
                        <div className="p-2 rounded-full bg-zinc-900 group-hover:bg-zinc-800 border border-zinc-800 transition-colors">
                          <X className="w-4 h-4" />
                        </div>
                        Back to Course List
                      </button>

                      <div className="relative overflow-hidden rounded-3xl border border-zinc-700/50 bg-zinc-900/40 backdrop-blur-lg p-8">
                        <div className="absolute inset-0 bg-gradient-to-br from-red-500/3 via-transparent to-orange-500/3 pointer-events-none" />
                        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.01),transparent_50%)] pointer-events-none" />

                        <div className="relative z-10">
                          <h2 className="text-4xl font-black text-white mb-6 tracking-tight">
                            {activeCourse.title}
                          </h2>

                          <div className="flex flex-col gap-3 mb-8">
                            <div className="flex justify-between items-end">
                              <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">
                                Overall Progress
                              </span>
                              <span className="text-2xl font-black text-white">
                                {overallProgress}%
                              </span>
                            </div>
                            <div className="w-full bg-zinc-800/50 h-2 rounded-full overflow-hidden">
                              <div
                                className="bg-white h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(255,255,255,0.3)]"
                                style={{ width: `${overallProgress}%` }}
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-4">
                            {[
                              { label: 'Lessons Completed', val: getCompletedLessonsCount() },
                              { label: 'Total Lessons', val: courseLessons.length },
                              { label: 'Total Modules', val: courseModules.length },
                            ].map((stat, i) => (
                              <div
                                key={i}
                                className="bg-zinc-900/50 backdrop-blur-sm border border-zinc-700/30 rounded-2xl p-4 text-center relative overflow-hidden"
                              >
                                <div className="absolute inset-0 bg-gradient-to-br from-red-500/2 via-transparent to-orange-500/2 pointer-events-none" />
                                <div className="relative z-10">
                                  <div className="text-2xl font-black text-white">{stat.val}</div>
                                  <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                                    {stat.label}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3">
                        {courseModules.map((module, i) => {
                          const modProgress = getModuleProgress(module.id);
                          const isOpen = expandedModules.has(module.id);

                          return (
                            <div
                              key={module.id}
                              className={`
                                rounded-2xl transition-all duration-300 overflow-hidden relative
                                ${
                                  isOpen
                                    ? 'bg-zinc-900/40 backdrop-blur-lg ring-1 ring-zinc-700/50 border border-zinc-700/30'
                                    : 'bg-zinc-900/20 backdrop-blur-md hover:bg-zinc-900/30 border border-zinc-800/50'
                                }
                              `}
                            >
                              <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 via-transparent to-orange-500/5 pointer-events-none" />
                              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.02),transparent_50%)] pointer-events-none" />
                              <button
                                onClick={() => toggleModuleExpansion(module.id)}
                                className="w-full flex items-center justify-between p-5 text-left group relative z-10"
                              >
                                <div className="flex items-center gap-5">
                                  <div
                                    className={`
                                    w-2 h-2 rounded-full transition-colors
                                    ${
                                      isOpen
                                        ? 'bg-white shadow-[0_0_10px_white]'
                                        : 'bg-zinc-700 group-hover:bg-zinc-500'
                                    }
                                  `}
                                  />

                                  <div>
                                    <h4
                                      className={`text-lg font-bold transition-colors ${
                                        isOpen
                                          ? 'text-white'
                                          : 'text-zinc-400 group-hover:text-zinc-200'
                                      }`}
                                    >
                                      {module.title}
                                    </h4>
                                    {isOpen && (
                                      <p className="text-xs text-zinc-500 mt-1 animate-in fade-in">
                                        {courseLessons.filter(l => l.moduleId === module.id).length}{' '}
                                        Lessons in this module
                                      </p>
                                    )}
                                  </div>
                                </div>

                                <div className="flex items-center gap-4">
                                  <span
                                    className={`text-sm font-bold ${
                                      modProgress === 100 ? 'text-emerald-500' : 'text-zinc-600'
                                    }`}
                                  >
                                    {modProgress}%
                                  </span>
                                  <ChevronRight
                                    className={`w-5 h-5 text-zinc-600 transition-transform duration-300 ${
                                      isOpen ? 'rotate-90 text-white' : ''
                                    }`}
                                  />
                                </div>
                              </button>

                              {isOpen && (
                                <div className="px-5 pb-5 pt-0 animate-in slide-in-from-top-2 duration-300 relative z-10">
                                  <div className="pl-7 flex flex-col gap-2 border-l-2 border-zinc-800/50 ml-1">
                                    {courseLessons
                                      .filter(l => l.moduleId === module.id)
                                      .sort((a, b) => a.order - b.order)
                                      .map(lesson => {
                                        const completed = isLessonCompleted(lesson.id);
                                        return (
                                          <div
                                            key={lesson.id}
                                            className="flex items-center justify-between p-3 rounded-xl hover:bg-zinc-800/50 transition-colors group/lesson cursor-pointer"
                                          >
                                            <div className="flex items-center gap-3">
                                              <div
                                                className={`w-1.5 h-1.5 rounded-full ${
                                                  completed ? 'bg-emerald-500' : 'bg-zinc-700'
                                                }`}
                                              />
                                              <span
                                                className={`text-sm font-medium ${
                                                  completed
                                                    ? 'text-zinc-300 line-through decoration-zinc-600'
                                                    : 'text-zinc-400 group-hover/lesson:text-white'
                                                }`}
                                                title={completed ? 'Completed' : ''}
                                              >
                                                {lesson.title}
                                              </span>
                                            </div>
                                            {completed && (
                                              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                            )}
                                          </div>
                                        );
                                      })}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}

              {activeTab === 'practice-arena' && (
                <div className="space-y-8">
                  <div className="flex flex-col md:flex-row items-end justify-between gap-4">
                    <div className="w-full">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div>
                          <h2 className="text-3xl font-black text-white tracking-tight">
                            Practice Arena
                          </h2>
                          <p className="text-zinc-500 font-medium mt-1">
                            Solve problems. Build patterns. Improve speed.
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          {practiceStats && (
                            <div className="bg-zinc-900/40 backdrop-blur-lg px-5 py-3 rounded-2xl border border-zinc-700/50 flex items-center gap-4 relative overflow-hidden">
                              <div className="absolute inset-0 bg-gradient-to-br from-red-500/3 via-transparent to-orange-500/3 pointer-events-none" />
                              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.01),transparent_50%)] pointer-events-none" />

                              <div className="relative z-10">
                                <div>
                                  <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                                    Accuracy Rate
                                  </div>
                                  <div className="text-xl font-black text-white">
                                    {practiceStats.successRate}%
                                  </div>
                                </div>
                                <div className="h-10 w-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/20 backdrop-blur-sm">
                                  <Activity className="w-5 h-5" />
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {practiceStats && (
                        <>
                          <div className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3">
                            Difficulty Breakdown
                          </div>
                          <div className="flex gap-3 md:gap-4 flex-wrap">
                            <div className="flex-1 min-w-[100px] max-w-[120px] px-4 py-4 bg-emerald-500/10 backdrop-blur-sm border border-emerald-500/20 rounded-xl text-emerald-500 text-xs font-bold flex flex-col items-center justify-center relative overflow-hidden h-20">
                              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/2 via-transparent to-emerald-500/1 pointer-events-none" />
                              <div className="relative z-10 text-center">
                                <span className="text-lg md:text-xl font-bold block">
                                  {practiceStats.difficultyBreakdown.Easy}
                                </span>
                                <span className="block mt-1">Easy</span>
                              </div>
                            </div>
                            <div className="flex-1 min-w-[100px] max-w-[120px] px-4 py-4 bg-yellow-500/10 backdrop-blur-sm border border-yellow-500/20 rounded-xl text-yellow-500 text-xs font-bold flex flex-col items-center justify-center relative overflow-hidden h-20">
                              <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/2 via-transparent to-yellow-500/1 pointer-events-none" />
                              <div className="relative z-10 text-center">
                                <span className="text-lg md:text-xl font-bold block">
                                  {practiceStats.difficultyBreakdown.Medium}
                                </span>
                                <span className="block mt-1">Medium</span>
                              </div>
                            </div>
                            <div className="flex-1 min-w-[100px] max-w-[120px] px-4 py-4 bg-red-500/10 backdrop-blur-sm border border-red-500/20 rounded-xl text-red-500 text-xs font-bold flex flex-col items-center justify-center relative overflow-hidden h-20">
                              <div className="absolute inset-0 bg-gradient-to-br from-red-500/2 via-transparent to-red-500/1 pointer-events-none" />
                              <div className="relative z-10 text-center">
                                <span className="text-lg md:text-xl font-bold block">
                                  {practiceStats.difficultyBreakdown.Hard}
                                </span>
                                <span className="block mt-1">Hard</span>
                              </div>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {categories.map(cat => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`
                            px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-300 border backdrop-blur-md
                            ${
                              selectedCategory === cat
                                ? 'bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.2)] scale-105'
                                : 'bg-white/5 border-white/10 text-zinc-400 hover:bg-white/10 hover:border-white/20 hover:text-white'
                            }
                        `}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="bg-zinc-900/40 backdrop-blur-lg border border-zinc-700/50 rounded-3xl overflow-hidden min-h-[400px] relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-red-500/3 via-transparent to-orange-500/3 pointer-events-none" />
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.01),transparent_50%)] pointer-events-none" />

                    <div className="relative z-10">
                      <div className="grid grid-cols-12 gap-4 p-4 border-b border-zinc-800 bg-zinc-900/50 text-xs font-bold text-zinc-500 uppercase tracking-widest">
                        <div className="col-span-1 text-center">Status</div>
                        <div className="col-span-7">Problem Statement</div>
                        <div className="col-span-2 text-center">Difficulty</div>
                        <div className="col-span-2 text-center">Open</div>
                      </div>

                      <div className="divide-y divide-zinc-800/50">
                        {getFilteredProblems().length > 0 ? (
                          getFilteredProblems().map((problem: any, idx: number) => {
                            const isSolved =
                              solvedProblemIds.has(problem.id) ||
                              solvedProblemIds.has(normalizeId(problem.title));
                            const diffColor =
                              problem.difficulty === 'Easy'
                                ? 'text-emerald-500 bg-emerald-500/10'
                                : problem.difficulty === 'Hard'
                                  ? 'text-red-500 bg-red-500/10'
                                  : 'text-yellow-500 bg-yellow-500/10';

                            return (
                              <div
                                key={idx}
                                className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-zinc-900/40 transition-colors group"
                              >
                                <div className="col-span-1 flex justify-center">
                                  {isSolved ? (
                                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                  ) : (
                                    <div className="w-5 h-5 rounded-full border-2 border-zinc-800 group-hover:border-zinc-600" />
                                  )}
                                </div>
                                <div className="col-span-7">
                                  <h4 className="text-sm font-bold text-zinc-300 group-hover:text-white transition-colors cursor-pointer truncate">
                                    {idx + 1}. {problem.title}
                                  </h4>
                                </div>
                                <div className="col-span-2 flex justify-center">
                                  <span
                                    className={`text-[10px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wide ${diffColor}`}
                                  >
                                    {problem.difficulty || 'Medium'}
                                  </span>
                                </div>
                                <div className="col-span-2 flex justify-center">
                                  <button className="p-2 rounded-lg bg-zinc-800 hover:bg-white hover:text-black transition-all text-zinc-400">
                                    <ArrowUpRight className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            );
                          })
                        ) : (
                          <div className="p-12 text-center text-zinc-500">
                            <Sword className="w-12 h-12 mx-auto mb-4 opacity-20" />
                            <p>No problems available for this pattern yet.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'settings' && (
                <div className="flex justify-center items-start pt-10">
                  <div className="w-full max-w-lg bg-zinc-900/50 backdrop-blur-xl border border-zinc-800 rounded-3xl p-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />

                    <div className="flex items-center gap-3 mb-8">
                      <div className="p-3 bg-red-500/10 rounded-xl text-red-500">
                        <ShieldCheck className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-xl font-black text-white">Account Security</h3>
                        <p className="text-zinc-500 text-sm">Manage your password and security</p>
                      </div>
                    </div>

                    <div className="space-y-5">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-400 uppercase tracking-wide ml-1">
                          New Password
                        </label>
                        <input
                          type="password"
                          placeholder="Min. 6 characters"
                          value={passwordData.newPassword}
                          onChange={e => handlePasswordChange('newPassword', e.target.value)}
                          className="w-full bg-black/40 border border-zinc-700 rounded-xl p-4 text-white focus:border-red-500 focus:ring-1 focus:ring-red-500 focus:outline-none transition-all placeholder:text-zinc-700"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-400 uppercase tracking-wide ml-1">
                          Confirm Password
                        </label>
                        <input
                          type="password"
                          placeholder="Re-enter password"
                          value={passwordData.confirmPassword}
                          onChange={e => handlePasswordChange('confirmPassword', e.target.value)}
                          className="w-full bg-black/40 border border-zinc-700 rounded-xl p-4 text-white focus:border-red-500 focus:ring-1 focus:ring-red-500 focus:outline-none transition-all placeholder:text-zinc-700"
                        />
                      </div>

                      {passwordError && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded-lg text-sm font-bold flex items-center gap-2">
                          <AlertCircle className="w-4 h-4" /> {passwordError}
                        </div>
                      )}
                      {passwordSuccess && (
                        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 p-3 rounded-lg text-sm font-bold flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4" /> {passwordSuccess}
                        </div>
                      )}

                      <div className="pt-2">
                        <Button
                          onClick={handlePasswordUpdate}
                          disabled={dataLoading || !passwordData.newPassword}
                          className={`w-full font-bold py-4 rounded-xl transition-all ${dataLoading ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.02]'} bg-white text-black hover:bg-zinc-200`}
                        >
                          {dataLoading ? 'Updating Security...' : 'Save New Password'}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-6">
            <WeeklyAnalysisChart weeklyTime={weeklyTime} />

            <div className="bg-zinc-900/40 backdrop-blur-lg border border-zinc-700/50 rounded-3xl p-6 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-red-500/3 via-transparent to-orange-500/3 pointer-events-none" />
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.01),transparent_50%)] pointer-events-none" />

              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-6">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-red-500 to-orange-500 p-[1px]">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        className="rounded-full bg-black h-full w-full object-cover"
                        alt="Profile"
                        onError={e => {
                          e.currentTarget.style.display = 'none';
                          e.currentTarget.nextElementSibling?.classList.remove('hidden');
                        }}
                      />
                    ) : null}
                    <div
                      className={`rounded-full bg-black h-full w-full flex items-center justify-center ${user.photoURL ? 'hidden' : ''}`}
                    >
                      <ProfileIcon size="md" />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="font-bold text-white text-lg">{user.displayName}</div>

                      {isPremium ? (
                        <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-black text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1 shadow-lg shadow-orange-500/20">
                          <Crown className="w-3 h-3 fill-black" /> PRO
                        </div>
                      ) : (
                        <div className="bg-zinc-800 border border-zinc-700 text-zinc-400 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          FREE
                        </div>
                      )}
                    </div>

                    <div className="text-xs text-zinc-500 font-mono mt-0.5">{user.email}</div>
                  </div>
                </div>
                <Button
                  onClick={handleSignOut}
                  className="w-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold py-3 rounded-xl flex items-center justify-center gap-2"
                >
                  <LogOut className="w-4 h-4" /> Log Out
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </AppShell>
  );
}