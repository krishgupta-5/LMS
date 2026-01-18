"use client";
import { useAuthGuard } from "@/lib/useAuthGuard";
import { useAuth } from "@/components/layout/AuthProvider";
import { useTimeTracking } from "@/hooks/useTimeTracking";
import Button from "@/components/ui/Button";
import AppShell from "@/components/ui/AppShell";
import { useEffect, useState, useMemo } from "react";
import {
  getUserXPDirect,
  getUserStats,
  initializeUserStats,
} from "@/services/users.service";
import {
  getTopicWiseProgress,
  getWeakTopics,
  getUpcomingEvents,
} from "@/services/dashboard.service";
import { getAllProblems } from "@/services/practice.service";
import { getQuestions } from "@/services/questions.service";
import { subscribeToProgress } from "@/services/userProgress.service";
import {
  subscribeToCourseProgress,
  updateCourseProgressPercentage,
  markLessonCompleted,
} from "@/services/courseProgress.service";
import { getWeeklyTime } from "@/services/timeTracking.service";
import { listPublishedCourses } from "@/services/courses.service";
import { listPublishedModulesByCourseId } from "@/services/modules.service";
import { listPublishedLessonsByCourseId } from "@/services/lessons.service";
import {
  Zap,
  Trophy,
  Target,
  Calendar,
  LogOut,
  CheckCircle2,
  Video,
  Users,
  ChevronRight,
  Settings,
  BarChart3,
  Sword,
  LayoutDashboard,
  Lock,
  Menu,
  X,
  Search,
} from "lucide-react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
// ✅ FIXED: Added signOut import
import { updatePassword, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

const SIDEBAR_ITEMS = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: <LayoutDashboard className="w-5 h-5" />,
  },
  {
    id: "course-analysis",
    label: "Course Analysis",
    icon: <BarChart3 className="w-5 h-5" />,
  },
  {
    id: "practice-arena",
    label: "Practice Arena",
    icon: <Sword className="w-5 h-5" />,
  },
  { id: "settings", label: "Settings", icon: <Settings className="w-5 h-5" /> },
];

function WeeklyAnalysisTab({ weeklyTime }: { weeklyTime: number[] }) {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const safeTime = weeklyTime.length > 0 ? weeklyTime : [0];
  const maxTime = Math.max(...safeTime, 1);
  const minTime = Math.min(...safeTime.filter((t) => t > 0), 0);

  const getBarHeight = (time: number) => {
    if (time === 0) return 8;
    const scaleFactor = (time - minTime) / (maxTime - minTime || 1);
    return 8 + scaleFactor * 160;
  };

  return (
    <div className="space-y-6">
      <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-red-400" /> Weekly Time Analysis
        </h3>
        <div className="h-48 flex items-end justify-between gap-3 px-2">
          {weeklyTime.map((time, i) => (
            <div
              key={i}
              className="w-full flex flex-col items-center gap-2 group"
            >
              <div className="text-xs font-bold text-gray-400">{time}m</div>
              <div
                className="w-full bg-red-900/30 rounded-t-sm group-hover:bg-gradient-to-t group-hover:from-red-500 group-hover:to-red-600 transition-all duration-300 relative border-t border-x border-red-500/20"
                style={{ height: `${getBarHeight(time)}px` }}
              ></div>
              <div className="text-xs text-gray-500">{days[i]}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-4">
          <h4 className="text-sm font-bold text-red-400 mb-2">Today's Time</h4>
          <div className="text-2xl font-black text-white">
            {weeklyTime[6] || 0} minutes
          </div>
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

export default function DashboardPage() {
  const user = useAuthGuard();
  // const { logout } = useAuth(); // Removed since handleSignOut uses direct firebase signOut
  useTimeTracking(user?.uid);

  const [activeTab, setActiveTab] = useState("dashboard");
  const [stats, setStats] = useState({
    xp: 0,
    streak: 0,
    rank: 0,
    topicXP: 0,
    solved: 0,
  });
  const [weeklyTime, setWeeklyTime] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [upcomingEvents, setUpcomingEvents] = useState<any[]>([]);

  const [userProgress, setUserProgress] = useState<Record<string, any>>({});
  const [courseProgress, setCourseProgress] = useState<Record<string, any>>({});

  const [courses, setCourses] = useState<any[]>([]);
  const [activeCourse, setActiveCourse] = useState<any>(null);
  const [courseModules, setCourseModules] = useState<any[]>([]);
  const [courseLessons, setCourseLessons] = useState<any[]>([]);
  const [courseAnalysisLoading, setCourseAnalysisLoading] = useState(false);
  const [overallProgress, setOverallProgress] = useState(0);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(
    new Set(),
  );

  const [practiceProblems, setPracticeProblems] = useState<any[]>([]);
  const [practiceStats, setPracticeStats] = useState<any>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [practiceLoading, setPracticeLoading] = useState(false);
  const [solvedProblemIds, setSolvedProblemIds] = useState<Set<string>>(
    new Set(),
  );

  const handlePasswordChange = (key: string, value: string) => {
    setPasswordData((prev) => ({ ...prev, [key]: value }));
    setPasswordError("");
    setPasswordSuccess("");
  };

  const handlePasswordUpdate = async () => {
    if (!user) return;

    if (passwordData.newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters long");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError("Passwords do not match");
      return;
    }

    setLoading(true);
    setPasswordError("");
    setPasswordSuccess("");

    try {
      // For users with existing password, try to reauthenticate first
      if (passwordData.currentPassword) {
        // This is a simplified approach - in production, you'd want proper reauthentication
        console.log(
          "Attempting password update with current password verification",
        );
        await updatePassword(user, passwordData.newPassword);
      } else {
        // For users without current password, update directly
        console.log("Updating password without current password");
        await updatePassword(user, passwordData.newPassword);
      }

      setPasswordSuccess("Password updated successfully!");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error: any) {
      console.error("Error updating password:", error);
      if (error.code === "auth/weak-password") {
        setPasswordError("Password is too weak");
      } else if (error.code === "auth/requires-recent-login") {
        setPasswordError("Please sign out and sign back in to update password");
      } else {
        setPasswordError("Failed to update password");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      setLoading(true);
      await signOut(auth);
      window.location.href = "/auth/login";
    } catch (error) {
      console.error("Error signing out:", error);
    } finally {
      setLoading(false);
    }
  };

  const normalizeId = (id: string) => {
    if (!id) return "";
    return id
      .toLowerCase()
      .trim()
      .replace(/^[0-9]+[\.\-\s]*/, "")
      .replace(/[^a-z0-9]+/g, "-");
  };

  const loadPracticeArena = async () => {
    if (!user?.uid) return;
    setPracticeLoading(true);
    try {
      const allProblems = await getQuestions();
      setPracticeProblems(allProblems);

      const progressRef = collection(db, "users", user.uid, "questionProgress");
      const progressSnap = await getDocs(progressRef);

      const solvedLookup = new Set<string>();
      const difficultyCounts = { Easy: 0, Medium: 0, Hard: 0 };
      let rawSolvedCount = 0;

      progressSnap.forEach((doc) => {
        const data = doc.data();
        rawSolvedCount++;
        solvedLookup.add(doc.id);
        solvedLookup.add(normalizeId(data.problemTitle || doc.id));

        let diff = data.difficulty;
        if (!diff) {
          const staticProb = allProblems.find(
            (p: any) =>
              p.id === doc.id || normalizeId(p.title) === normalizeId(doc.id),
          );
          if (staticProb) diff = staticProb.difficulty;
        }
        if (!diff) diff = "Medium";

        if (diff === "Easy" || diff === "Medium" || diff === "Hard") {
          difficultyCounts[diff as "Easy" | "Medium" | "Hard"]++;
        }
      });

      setSolvedProblemIds(solvedLookup);

      setPracticeStats({
        totalSolved: rawSolvedCount,
        totalQuestions: allProblems.length,
        difficultyBreakdown: difficultyCounts,
        successRate:
          allProblems.length > 0
            ? Math.round((rawSolvedCount / allProblems.length) * 100)
            : 0,
      });

      setStats((prev) => ({ ...prev, solved: rawSolvedCount }));
    } catch (error) {
      console.error("Error loading practice arena:", error);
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
      if (!activeCourse && publishedCourses.length > 0) {
        await handleCourseSelect(publishedCourses[0]);
      }
    } catch (error) {
      console.error("Error loading course analysis:", error);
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

      // ✅ Update course progress percentage
      await updateCourseProgressPercentage(
        user.uid,
        course.id,
        lessonsData.length,
      );

      const currentCourseProgress = courseProgress[course.id];
      const completedCount =
        currentCourseProgress?.completedLessons?.length || 0;

      const progressPercentage =
        lessonsData.length > 0
          ? Math.round((completedCount / lessonsData.length) * 100)
          : 0;
      setOverallProgress(progressPercentage);
    } catch (error) {
      console.error("Error loading course data:", error);
    } finally {
      setCourseAnalysisLoading(false);
    }
  };

  const isLessonCompleted = (lessonId: string) => {
    if (!activeCourse) return false;
    const currentCourseProgress = courseProgress[activeCourse.id];
    return currentCourseProgress?.completedLessons?.includes(lessonId) || false;
  };

  const getCompletedLessonsCount = () => {
    if (!activeCourse) return 0;
    return courseProgress[activeCourse.id]?.completedLessons?.length || 0;
  };

  const getModuleProgress = (moduleId: string) => {
    const moduleLessons = courseLessons.filter(
      (lesson) => lesson.moduleId === moduleId,
    );
    const completedCount = moduleLessons.filter((lesson) =>
      isLessonCompleted(lesson.id),
    ).length;
    return moduleLessons.length > 0
      ? Math.round((completedCount / moduleLessons.length) * 100)
      : 0;
  };

  const toggleModuleExpansion = (moduleId: string) => {
    setExpandedModules((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(moduleId)) newSet.delete(moduleId);
      else newSet.add(moduleId);
      return newSet;
    });
  };

  const getCategories = () => {
    const categories = new Set(
      practiceProblems.map((p: any) => p.pattern || "General"),
    );
    return ["All", ...Array.from(categories)];
  };

  const getFilteredProblems = () => {
    if (selectedCategory === "All") return practiceProblems;
    return practiceProblems.filter(
      (p: any) => (p.pattern || "General") === selectedCategory,
    );
  };

  const deselectCourse = () => {
    setActiveCourse(null);
    setCourseModules([]);
    setCourseLessons([]);
    setOverallProgress(0);
    setExpandedModules(new Set());
  };

  useEffect(() => {
    if (!user?.uid) return;

    const unsubscribeProgress = subscribeToProgress(
      user.uid,
      (progressData) => {
        setUserProgress(progressData);
        const codingProblemsSolved = Object.keys(progressData).filter(
          (k) => !k.startsWith("lesson_"),
        ).length;
        setStats((prev) => ({ ...prev, solved: codingProblemsSolved }));
      },
    );

    const unsubscribeCourseProgress = subscribeToCourseProgress(
      user.uid,
      (data) => {
        setCourseProgress(data);
      },
    );

    const fetchData = async () => {
      try {
        await initializeUserStats(user.uid, {
          displayName: user.displayName || undefined,
          photoURL: user.photoURL || undefined,
          email: user.email || undefined,
        });
        const userXP = await getUserXPDirect(user.uid);
        const otherStats = await getUserStats(user.uid, user);

        const solvedDocs = await getDocs(
          collection(db, "users", user.uid, "questionProgress"),
        );
        const solvedCount = solvedDocs.size;

        setStats({
          xp: userXP,
          streak: otherStats.streak || 0,
          rank: otherStats.rank || 0,
          topicXP: userXP,
          solved: solvedCount,
        });
        const weeklyTimeData = await getWeeklyTime(user.uid);
        setWeeklyTime(weeklyTimeData);
        const events = await getUpcomingEvents(user.uid);
        setUpcomingEvents(events);
      } catch (e) {
        console.error(e);
      }
    };
    fetchData();
    return () => {
      unsubscribeProgress();
      unsubscribeCourseProgress();
    };
  }, [user]);

  useEffect(() => {
    if (
      activeTab === "course-analysis" &&
      activeCourse &&
      courseLessons.length > 0
    ) {
      const currentCourseProgress = courseProgress[activeCourse.id];
      const completedCount =
        currentCourseProgress?.completedLessons?.length || 0;
      const progressPercentage = Math.round(
        (completedCount / courseLessons.length) * 100,
      );
      setOverallProgress(progressPercentage);
    }
  }, [courseProgress, activeCourse, activeTab, courseLessons]);

  useEffect(() => {
    if (activeTab === "course-analysis" && courses.length === 0)
      loadCourseAnalysis();
    if (activeTab === "practice-arena" && practiceProblems.length === 0)
      loadPracticeArena();
  }, [activeTab, user]);

  if (!user) return null;

  return (
    <AppShell>
      <div className="fixed inset-0 bg-black -z-50" />
      <div className="fixed inset-0 -z-40 pointer-events-none overflow-hidden flex justify-center items-center">
        <div className="absolute top-[-10%] w-[70vw] h-[70vh] bg-red-700/10 blur-[130px] rounded-full animate-pulse" />
        <div
          className="absolute top-[5%] w-[50vw] h-[50vh] bg-red-600/10 blur-[100px] rounded-full animate-pulse"
          style={{ animationDelay: "1.5s" }}
        />
      </div>

      <div className="flex min-h-screen font-sans text-gray-100">
        <div className="md:hidden fixed top-4 left-4 z-50">
          <Button
            size="sm"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="bg-zinc-800 border border-zinc-700 text-white"
          >
            {isSidebarOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </Button>
        </div>

        <aside
          className={`flex-col w-64 bg-black/90 backdrop-blur-md border-r border-red-500/10 fixed h-full z-40 transition-transform duration-300 md:translate-x-0 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"} md:flex`}
        >
          <div className="p-6 pt-8 pb-6">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center">
                <LayoutDashboard className="w-4 h-4 text-white" />
              </div>
              <h1 className="text-xl font-bold text-white">Dashboard</h1>
            </div>
          </div>
          <nav className="flex-1 px-3 space-y-1.5 overflow-y-auto">
            {SIDEBAR_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === item.id ? "bg-gradient-to-r from-red-500/20 to-red-600/20 text-white border border-red-500/30 shadow-[0_0_20px_rgba(239,68,68,0.3)]" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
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
                  src={user.photoURL || "/default-profile.png"}
                  alt="User"
                  className="h-full w-full rounded-full object-cover bg-black"
                />
              </div>
              <div className="overflow-hidden flex-1">
                <p className="text-sm font-medium text-white truncate">
                  {user.displayName || "User"}
                </p>
                <p className="text-[10px] text-gray-400 truncate">
                  {user.email}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                className="text-gray-400 hover:text-red-400"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </aside>

        <main className="flex-1 md:ml-64 p-4 sm:p-6 lg:p-8 relative z-10 max-w-[1600px] mt-10 md:mt-0">
          <div className="mb-8 flex justify-between items-center">
            <div className="hidden md:flex items-center gap-2">
              <span className="text-sm font-medium text-gray-400">
                Welcome back,
              </span>
              <span className="text-sm font-bold text-white">
                {user.displayName}
              </span>
            </div>
          </div>

          {activeTab === "dashboard" && (
            <>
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
              <div className="grid grid-cols-1 gap-6 mb-6">
                <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-5 flex flex-col h-full">
                  <h3 className="text-xs font-bold text-red-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <Calendar className="w-4 h-4" /> Upcoming Meetings
                  </h3>
                  <div className="space-y-4">
                    {upcomingEvents.length > 0 ? (
                      upcomingEvents.map((ev) => (
                        <div
                          key={ev.id}
                          className="bg-red-900/20 border border-red-500/20 rounded-xl p-4 hover:border-red-500/40 transition-colors"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            {ev.type === "live_class" ? (
                              <Video className="w-3.5 h-3.5 text-red-400" />
                            ) : (
                              <Users className="w-3.5 h-3.5 text-red-400" />
                            )}
                            <span className="text-sm font-bold text-white">
                              {ev.title}
                            </span>
                          </div>
                          <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-3">
                            {ev.time}
                          </p>
                          <Button
                            size="sm"
                            className="w-full h-8 bg-white text-black hover:bg-gray-200 text-xs font-bold uppercase tracking-wide rounded-lg"
                          >
                            {ev.btnText}
                          </Button>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8">
                        <Calendar className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                        <p className="text-gray-500 text-sm">
                          No upcoming events
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <WeeklyAnalysisTab weeklyTime={weeklyTime} />
            </>
          )}

          {activeTab === "course-analysis" && (
            <div className="space-y-6">
              <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-red-400" /> Course
                    Analysis
                  </h3>
                  {activeCourse && (
                    <button
                      onClick={deselectCourse}
                      className="px-4 py-2 bg-red-900/30 hover:bg-red-900/50 text-red-400 rounded-lg text-sm font-medium border border-red-500/20"
                    >
                      Deselect
                    </button>
                  )}
                </div>
                {courses.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {courses.map((course) => {
                      const isSelected = activeCourse?.id === course.id;
                      return (
                        <button
                          key={course.id}
                          onClick={() =>
                            isSelected
                              ? deselectCourse()
                              : handleCourseSelect(course)
                          }
                          className={`p-4 rounded-xl border transition-all duration-300 text-left relative ${isSelected ? "bg-gradient-to-r from-red-500/20 to-red-600/20 border-red-500/30 shadow-[0_0_20px_rgba(239,68,68,0.3)] ring-2 ring-red-500/40" : "bg-black/30 border-red-500/10 hover:border-red-500/20 hover:bg-red-900/10"}`}
                        >
                          {isSelected && (
                            <div className="absolute top-2 right-2 w-3 h-3 bg-red-500 rounded-full flex items-center justify-center">
                              <CheckCircle2 className="w-2 h-2 text-white" />
                            </div>
                          )}
                          <h4 className="text-white font-bold mb-2 pr-6">
                            {course.title}
                          </h4>
                          <p className="text-gray-400 text-sm mb-2 line-clamp-2">
                            {course.description}
                          </p>
                          <span className="text-xs px-2 py-1 bg-red-900/30 text-red-400 rounded-full">
                            {course.difficulty || "All Levels"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    {courseAnalysisLoading ? (
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500 mx-auto" />
                    ) : (
                      <p className="text-gray-500 text-sm">No courses found</p>
                    )}
                  </div>
                )}
              </div>
              {activeCourse && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-4">
                      <h4 className="text-sm font-bold text-red-400 mb-2">
                        Overall Progress
                      </h4>
                      <div className="text-2xl font-black text-white">
                        {overallProgress}%
                      </div>
                      <div className="w-full bg-red-900/20 rounded-full h-2 mt-2">
                        <div
                          className="bg-gradient-to-r from-red-500 to-red-600 h-2 rounded-full"
                          style={{ width: `${overallProgress}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-4">
                      <h4 className="text-sm font-bold text-red-400 mb-2">
                        Videos Completed
                      </h4>
                      <div className="text-2xl font-black text-white">
                        {getCompletedLessonsCount()}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        of {courseLessons.length} total
                      </div>
                    </div>
                    <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-4">
                      <h4 className="text-sm font-bold text-red-400 mb-2">
                        Total Modules
                      </h4>
                      <div className="text-2xl font-black text-white">
                        {courseModules.length}
                      </div>
                    </div>
                    <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-4">
                      <h4 className="text-sm font-bold text-red-400 mb-2">
                        Total Lessons
                      </h4>
                      <div className="text-2xl font-black text-white">
                        {courseLessons.length}
                      </div>
                    </div>
                  </div>
                  <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-6">
                    <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <Video className="w-5 h-5 text-red-400" /> Course Content
                    </h4>
                    <div className="space-y-6">
                      {courseModules.map((module, idx) => {
                        const moduleProgress = getModuleProgress(module.id);
                        const isExpanded = expandedModules.has(module.id);
                        const moduleLessons = courseLessons.filter(
                          (l) => l.moduleId === module.id,
                        );
                        return (
                          <div
                            key={module.id}
                            className="bg-black/30 rounded-xl border border-red-500/10 overflow-hidden"
                          >
                            <button
                              onClick={() => toggleModuleExpansion(module.id)}
                              className="w-full p-4 text-left transition-all hover:bg-black/40"
                            >
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <div
                                      className={`transition-transform ${isExpanded ? "rotate-90" : ""}`}
                                    >
                                      <ChevronRight className="w-4 h-4 text-red-400" />
                                    </div>
                                    <h5 className="text-white font-bold text-lg">
                                      Module {idx + 1}: {module.title}
                                    </h5>
                                  </div>
                                </div>
                                <span className="text-sm font-bold text-red-400">
                                  {moduleProgress}%
                                </span>
                              </div>
                              <div className="w-full bg-red-900/20 rounded-full h-2 mt-3 ml-6">
                                <div
                                  className="bg-gradient-to-r from-red-500 to-red-600 h-2 rounded-full"
                                  style={{ width: `${moduleProgress}%` }}
                                ></div>
                              </div>
                            </button>
                            {isExpanded && (
                              <div className="px-4 pb-4 border-t border-red-500/10 space-y-2 mt-4">
                                {moduleLessons.map((lesson, lessonIndex) => (
                                  <div
                                    key={`${module.id}-${lesson.id}-${lessonIndex}`}
                                    className="flex items-center gap-3 p-3 bg-black/20 rounded-lg border border-red-500/5"
                                  >
                                    <div
                                      className={`w-2 h-2 rounded-full ${isLessonCompleted(lesson.id) ? "bg-emerald-500" : "bg-gray-600"}`}
                                    ></div>
                                    <span
                                      className={`text-sm flex-1 ${isLessonCompleted(lesson.id) ? "text-emerald-400" : "text-white"}`}
                                    >
                                      {lesson.title}
                                    </span>
                                    {isLessonCompleted(lesson.id) ? (
                                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                    ) : (
                                      <Lock className="w-4 h-4 text-gray-500" />
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === "practice-arena" && (
            <div className="space-y-6">
              {practiceStats && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <StatCard
                    label="Problems Solved"
                    value={practiceStats.totalSolved}
                    icon={<CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                  />
                  <StatCard
                    label="Total Problems"
                    value={practiceStats.totalQuestions}
                    icon={<Target className="w-5 h-5 text-blue-500" />}
                  />
                  <StatCard
                    label="Success Rate"
                    value={`${practiceStats.successRate}%`}
                    icon={<Zap className="w-5 h-5 text-yellow-500" />}
                  />
                </div>
              )}
              <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Sword className="w-5 h-5 text-red-400" /> Practice Arena
                </h3>
                <div className="flex flex-wrap gap-2 mb-6">
                  {getCategories().map((category) => (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${selectedCategory === category ? "bg-red-500 text-white" : "bg-black/30 text-gray-400 hover:text-white"}`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>
              <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-6">
                {practiceLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500 mx-auto" />
                  </div>
                ) : getFilteredProblems().length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {getFilteredProblems().map((problem: any, problemIndex) => {
                      const isSolved =
                        solvedProblemIds.has(problem.id) ||
                        solvedProblemIds.has(normalizeId(problem.title));
                      return (
                        <div
                          key={`${problem.id}-${problemIndex}`}
                          className={`bg-black/30 rounded-xl p-4 border transition-all ${isSolved ? "border-emerald-500/30 bg-emerald-900/10" : "border-red-500/10 hover:bg-red-900/10"}`}
                        >
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex-1">
                              <h4 className="text-white font-bold mb-1">
                                {problem.title}
                              </h4>
                            </div>
                            <div className="flex flex-col items-end gap-1">
                              <span
                                className={`text-xs px-2 py-1 rounded-full font-medium ${problem.difficulty === "Easy" ? "bg-emerald-900/30 text-emerald-400" : problem.difficulty === "Medium" ? "bg-yellow-900/30 text-yellow-400" : "bg-red-900/30 text-red-400"}`}
                              >
                                {problem.difficulty}
                              </span>
                              {isSolved && (
                                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                              )}
                            </div>
                          </div>
                          <div className="flex items-center justify-between text-xs text-gray-500">
                            <span>{problem.pattern || "General"}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Sword className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-500 text-sm">
                      No practice problems available
                    </p>
                  </div>
                )}
              </div>
              {practiceStats && (
                <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-6">
                  <h4 className="text-lg font-bold text-white mb-4">
                    <BarChart3 className="w-5 h-5 text-red-400 inline mr-2" />{" "}
                    Difficulty Breakdown
                  </h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-black text-emerald-400">
                        {practiceStats.difficultyBreakdown.Easy}
                      </div>
                      <p className="text-sm text-gray-400">Easy</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-black text-yellow-400">
                        {practiceStats.difficultyBreakdown.Medium}
                      </div>
                      <p className="text-sm text-gray-400">Medium</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-black text-red-400">
                        {practiceStats.difficultyBreakdown.Hard}
                      </div>
                      <p className="text-sm text-gray-400">Hard</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "settings" && (
            <div className="space-y-6">
              <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-6">
                <h2 className="text-2xl font-bold text-white mb-4">Settings</h2>
                <p className="text-gray-400 mb-6">
                  Manage your account settings and preferences
                </p>

                <div className="space-y-6">
                  <div className="p-4 bg-[#02040a]/30 rounded-lg">
                    <h3 className="font-medium text-white mb-4">
                      Password Update
                    </h3>

                    {passwordError && (
                      <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg mb-4">
                        <p className="text-red-400 text-sm">{passwordError}</p>
                      </div>
                    )}

                    {passwordSuccess && (
                      <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg mb-4">
                        <p className="text-green-400 text-sm">
                          {passwordSuccess}
                        </p>
                      </div>
                    )}

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Current Password
                        </label>
                        <input
                          type="password"
                          value={passwordData.currentPassword}
                          onChange={(e) =>
                            handlePasswordChange(
                              "currentPassword",
                              e.target.value,
                            )
                          }
                          className="w-full px-4 py-2 bg-[#02040a]/50 border border-gray-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                          placeholder="Enter current password"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          New Password
                        </label>
                        <input
                          type="password"
                          value={passwordData.newPassword}
                          onChange={(e) =>
                            handlePasswordChange("newPassword", e.target.value)
                          }
                          className="w-full px-4 py-2 bg-[#02040a]/50 border border-gray-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                          placeholder="Enter new password"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Confirm New Password
                        </label>
                        <input
                          type="password"
                          value={passwordData.confirmPassword}
                          onChange={(e) =>
                            handlePasswordChange(
                              "confirmPassword",
                              e.target.value,
                            )
                          }
                          className="w-full px-4 py-2 bg-[#02040a]/50 border border-gray-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                          placeholder="Confirm new password"
                        />
                      </div>

                      <button
                        onClick={handlePasswordUpdate}
                        disabled={
                          loading ||
                          !passwordData.newPassword ||
                          !passwordData.confirmPassword
                        }
                        className="w-full px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {loading ? "Updating..." : "Update Password"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </AppShell>
  );
}

function StatCard({ label, value, suffix, icon }: any) {
  return (
    <div className="bg-black/50 backdrop-blur-sm border border-red-500/10 rounded-2xl p-5 flex flex-col justify-between hover:border-red-500/30 transition-all duration-300 group">
      <div className="flex justify-between items-start mb-4">
        <span className="text-[10px] font-bold text-red-400 uppercase tracking-widest">
          {label}
        </span>
        <span className="opacity-80 grayscale group-hover:grayscale-0 transition-all">
          {icon}
        </span>
      </div>
      <div className="text-3xl font-black italic text-white tracking-tighter">
        {value}{" "}
        {suffix && (
          <span className="text-base not-italic text-gray-500 font-medium ml-1">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}
