'use client';

import { useState, useEffect } from 'react';
import { useAlert } from '@/components/ui/Alert';
import AppShell from '@/components/ui/AppShell';
import { useAuthGuard } from '@/lib/useAuthGuard';
import {
  subscribeToTasks,
  addTask,
  updateTaskStatus,
  deleteTask,
  toggleSubtask,
  saveSession,
  subscribeToRecentSessions,
  saveTimerState,
  getTimerState,
  clearTimerState,
  subscribeToHelpRequests,
  postHelpRequest,
  resolveHelpRequest,
  updatePresence,
  subscribeToOnlineUsers,
  addReply,
  acceptSolution,
  getLeaderboard,
  getUserDailyQuestionCount,
  ArenaTask,
  HelpRequest,
  LeaderboardUser,
} from '@/services/timeArena.service';
import {
  Clock,
  CheckSquare,
  Trophy,
  Zap,
  Play,
  Pause,
  RotateCcw,
  Plus,
  X,
  Trash2,
  Loader2,
  StopCircle,
  CheckCircle2,
  AlertTriangle,
  MessageSquare,
  Crown,
  LayoutGrid,
  Activity,
  ChevronDown,
  History,
  Check,
  Flame,
  Users,
  ArrowUpRight,
} from 'lucide-react';

import MarkdownRenderer from '@/components/ui/MarkdownRenderer';
import MarkdownInput from '@/components/ui/MarkdownInput';
import Button from '@/components/ui/Button';

// --- CONSTANTS ---
const VIEWS = { TIMER: 'timer', TASKS: 'tasks', LEADERBOARD: 'leaderboard', SOCKET: 'socket' };

const TASK_COLUMNS = [
  { id: 'personal', label: 'Personal', color: 'purple' },
  { id: 'in-progress', label: 'In Progress', color: 'orange' },
  { id: 'later', label: 'Later', color: 'zinc' },
  { id: 'done', label: 'Done', color: 'green' },
];

// UPDATED: Added durations up to 3 hours
const TIMER_DURATIONS = [
  { label: '20m', minutes: 20 },
  { label: '40m', minutes: 40 },
  { label: '60m', minutes: 60 },
  { label: '1.5h', minutes: 90 },
  { label: '2h', minutes: 120 },
  { label: '2.5h', minutes: 150 },
  { label: '3h', minutes: 180 },
];

// --- MAIN PAGE ---

export default function TimeArenaPage() {
  const user = useAuthGuard();
  const [currentView, setCurrentView] = useState(VIEWS.TIMER);

  // Data State
  const [tasks, setTasks] = useState<ArenaTask[]>([]);
  const [helpRequests, setHelpRequests] = useState<HelpRequest[]>([]);
  const [recentSessions, setRecentSessions] = useState<any[]>([]);
  const [selectedQuestionFromSidebar, setSelectedQuestionFromSidebar] =
    useState<HelpRequest | null>(null);

  // Timer State
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [timerCategory, setTimerCategory] = useState('Coding');

  // Presence State
  const [onlineData, setOnlineData] = useState<{
    count: number;
    breakdown: Record<string, number>;
  }>({ count: 0, breakdown: {} });

  // Daily question count state
  const [dailyQuestionCount, setDailyQuestionCount] = useState(0);

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const { showAlert } = useAlert();

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleResolveQuestion = async (requestId: string, userId?: string) => {
    try {
      await resolveHelpRequest(requestId, userId);
      if (userId && user?.uid === userId) {
        // Refresh daily count if user is resolving their own question
        const count = await getUserDailyQuestionCount(user.uid);
        setDailyQuestionCount(count);
      }
    } catch (error: any) {
      showToast(error.message, 'error');
      throw error;
    }
  };

  useEffect(() => {
    if (!user) return;
    const unsubTasks = subscribeToTasks(user.uid, setTasks);
    const unsubHelp = subscribeToHelpRequests(setHelpRequests);
    const unsubSessions = subscribeToRecentSessions(user.uid, setRecentSessions);
    const unsubOnline = subscribeToOnlineUsers(setOnlineData);

    const sendHeartbeat = () => {
      updatePresence(user.uid, user.displayName || 'User', isTimerActive, timerCategory);
    };
    sendHeartbeat();
    const heartbeatInterval = setInterval(sendHeartbeat, 2 * 60 * 1000);

    // Fetch daily question count
    const fetchDailyCount = async () => {
      try {
        const count = await getUserDailyQuestionCount(user.uid);
        setDailyQuestionCount(count);
      } catch (error) {
        console.error('Error fetching daily question count:', error);
      }
    };
    fetchDailyCount();

    return () => {
      unsubTasks();
      unsubHelp();
      unsubSessions();
      unsubOnline();
      clearInterval(heartbeatInterval);
    };
  }, [user, isTimerActive, timerCategory]);

  // Refresh daily count when help requests change
  useEffect(() => {
    if (!user?.uid) return;
    const fetchDailyCount = async () => {
      try {
        const count = await getUserDailyQuestionCount(user.uid);
        setDailyQuestionCount(count);
      } catch (error) {
        console.error('Error fetching daily question count:', error);
      }
    };
    fetchDailyCount();
  }, [helpRequests, user?.uid]);

  if (!user) return null;

  const TABS = [
    {
      id: VIEWS.TIMER,
      label: 'Focus Timer',
      icon: Clock,
      intent: 'Deep work sessions with public accountability',
    },
    {
      id: VIEWS.TASKS,
      label: 'Task Board',
      icon: LayoutGrid,
      intent: 'Plan, execute, and track real work',
    },
    {
      id: VIEWS.SOCKET,
      label: 'Socket Overflow',
      icon: Zap,
      intent: 'Ask for help. Solve for others. Earn respect.',
    },
    {
      id: VIEWS.LEADERBOARD,
      label: 'Rankings',
      icon: Trophy,
      intent: 'Consistency and contribution, ranked.',
    },
  ];

  return (
    <AppShell>
      {/* --- BACKGROUND LAYER --- */}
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
        // UPDATED: Removed top padding (pt-0) and adjusted x/bottom padding to remove space between nav and content
        className="relative z-10 h-screen overflow-hidden text-gray-100 px-4 pb-4 md:px-8 md:pb-8 pt-0 md:pt-0 max-w-[1800px] mx-auto flex flex-col"
        style={{ fontFamily: 'Space Grotesk, sans-serif' }}
      >
        {/* --- SPLIT LAYOUT (Left: Header+Content | Right: Sidebar) --- */}
        <div className="flex flex-col lg:flex-row gap-8 h-full">
          {/* === LEFT COLUMN (Header + Dynamic View) === */}
          <div className="flex-1 flex flex-col min-w-0 h-full pt-4">
            {' '}
            {/* Added pt-4 here to give just a tiny breathing room for the header content specifically, but keeping container tight */}
            {/* HEADER SECTION (Now inside left column) */}
            <div className="shrink-0 flex flex-col gap-4 mb-4">
              <div className="flex flex-col gap-1">
                <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight flex items-center gap-3">
                  {/* UPDATED: Added Clock Icon before Time Arena */}
                  <Clock className="w-10 h-10 md:w-12 md:h-12 text-white" strokeWidth={2.5} />
                  Time{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500">
                    Arena
                  </span>
                </h1>
                <p className="text-zinc-500 font-black">
                  A shared focus space to build consistency, help others, and stay accountable.
                </p>
              </div>

              {/* Tab Navigation */}
              <div className="bg-[#0A0A0A]/90 backdrop-blur-xl p-1.5 rounded-2xl border border-zinc-800/80 flex overflow-x-auto no-scrollbar shadow-2xl w-full md:w-fit">
                {TABS.map(tab => (
                  <button
                    key={tab.id}
                    data-view={tab.id}
                    onClick={() => setCurrentView(tab.id)}
                    className={`
                      flex-1 px-6 py-2.5 rounded-xl text-sm font-black whitespace-nowrap transition-all duration-300 flex items-center justify-center gap-2
                      ${currentView === tab.id
                        ? 'bg-zinc-800 text-white shadow-lg shadow-black/50'
                        : 'text-zinc-500 font-black hover:text-zinc-300 hover:bg-zinc-900/50'
                      }
                    `}
                  >
                    <tab.icon
                      className={`w-4 h-4 ${currentView === tab.id ? 'text-orange-500' : ''}`}
                    />
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
            {/* DYNAMIC VIEW AREA (Scrollable) */}
            <div className="flex-1 overflow-y-auto scrollbar-hide rounded-3xl pb-20 lg:pb-0">
              {currentView === VIEWS.TIMER && (
                <TimerView
                  user={user}
                  recentSessions={recentSessions}
                  showToast={showToast}
                  isActive={isTimerActive}
                  setIsActive={setIsTimerActive}
                  category={timerCategory}
                  setCategory={setTimerCategory}
                />
              )}

              {currentView === VIEWS.TASKS && (
                <TaskBoardView
                  user={user}
                  tasks={tasks}
                  onAdd={addTask}
                  onUpdate={updateTaskStatus}
                  onDelete={deleteTask}
                  onToggleSubtask={toggleSubtask}
                  showToast={showToast}
                />
              )}

              {currentView === VIEWS.SOCKET && (
                <SocketOverflowView
                  user={user}
                  requests={helpRequests}
                  onPost={postHelpRequest}
                  onResolve={handleResolveQuestion}
                  onReply={addReply}
                  onAccept={acceptSolution}
                  showToast={showToast}
                  selectedQuestionFromSidebar={selectedQuestionFromSidebar}
                  clearSelectedQuestion={() => setSelectedQuestionFromSidebar(null)}
                  dailyQuestionCount={dailyQuestionCount}
                />
              )}

              {currentView === VIEWS.LEADERBOARD && <LeaderboardView />}
            </div>
          </div>

          {/* === RIGHT COLUMN: SIDEBAR (Starts parallel to header) === */}
          <aside className="w-full lg:w-96 shrink-0 flex flex-col gap-6 h-full pb-20 lg:pb-0 pt-4">
            {' '}
            {/* Added matching pt-4 to align with left column */}
            {/* 1. LIVE STATS CARD */}
            <div className="shrink-0 bg-zinc-900/40 backdrop-blur-lg border border-zinc-700/50 rounded-3xl p-4 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/10 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 via-transparent to-transparent pointer-events-none" />

              <div className="relative z-10">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-lg font-black text-white flex items-center gap-2">
                      <Activity className="w-5 h-5 text-green-500" /> Live Zone
                    </h3>
                    <p className="text-zinc-500 text-xs font-black uppercase tracking-wider mt-1">
                      Active Now
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                    </span>
                    <span className="text-2xl font-black text-white">{onlineData.count}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  {Object.entries(onlineData.breakdown)
                    .slice(0, 4)
                    .map(([cat, num]: any) => (
                      <div
                        key={cat}
                        className="flex items-center justify-between p-3 rounded-xl bg-zinc-800/50 border border-zinc-700/30"
                      >
                        <span className="text-sm font-black text-zinc-300">{cat}</span>
                        <span className="text-xs font-black bg-white text-black px-2 py-0.5 rounded-md">
                          {num}
                        </span>
                      </div>
                    ))}
                  {Object.keys(onlineData.breakdown).length === 0 && (
                    <div className="text-center py-4 text-zinc-500 text-xs font-black italic">
                      No one else is online.
                    </div>
                  )}
                </div>
              </div>
            </div>
            {/* 2. REQUESTS / HELP TAB (Scrollable) */}
            <div className="h-[71%] bg-zinc-900/40 backdrop-blur-lg border border-zinc-700/50 rounded-3xl relative overflow-hidden flex flex-col">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.01),transparent_50%)] pointer-events-none" />

              {/* Header */}
              <div className="p-5 shrink-0 border-b border-zinc-700/30 relative z-10">
                <h3 className="font-black text-white flex items-center gap-2 text-base">
                  <div className="p-2 bg-orange-500/10 backdrop-blur-sm rounded-lg border border-orange-500/20">
                    <MessageSquare className="w-5 h-5 text-orange-500" />
                  </div>
                  Live Requests
                  <span className="bg-zinc-800 text-zinc-400 font-black text-sm px-3 py-1 rounded-full ml-auto">
                    {helpRequests.length}
                  </span>
                </h3>
              </div>

              {/* Scrollable List */}
              <div className="flex-1 overflow-y-auto scrollbar-hide p-4 space-y-3 relative z-10">
                {helpRequests.length > 0 ? (
                  helpRequests.map((req: any) => (
                    <div
                      key={req.id}
                      onClick={() => {
                        // Switch to Socket tab and set the selected question
                        setCurrentView(VIEWS.SOCKET);
                        setSelectedQuestionFromSidebar(req);
                      }}
                      className="bg-black/20 border border-zinc-800 p-4 rounded-2xl hover:bg-black/40 hover:border-zinc-700 transition-all cursor-pointer group"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <span
                          className={`text-xs font-black px-2 py-1 rounded border ${req.userId === user.uid ? 'bg-orange-500/10 border-orange-500/20 text-orange-500' : 'bg-zinc-800 border-zinc-700 text-zinc-400'}`}
                        >
                          {req.userId === user.uid ? 'YOU' : req.username}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-zinc-600">
                            {new Date(req.createdAt?.seconds * 1000).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                          {req.userId === user.uid && (
                            <button
                              onClick={async e => {
                                e.stopPropagation();
                                try {
                                  await handleResolveQuestion(req.id, user.uid);
                                  showToast('Question resolved', 'success');
                                } catch (e: any) {
                                  showToast(e.message, 'error');
                                }
                              }}
                              className="text-xs font-black bg-green-500/10 border border-green-500/20 text-green-500 px-2 py-1 rounded hover:bg-green-500/20 transition-colors"
                            >
                              Resolve
                            </button>
                          )}
                        </div>
                      </div>
                      <h4 className="text-sm font-black text-zinc-200 group-hover:text-white line-clamp-1 mb-2">
                        {req.title}
                      </h4>
                      <p className="text-sm font-black text-zinc-500 line-clamp-2">
                        {req.description}
                      </p>
                      {req.replies?.length > 0 && (
                        <div className="mt-3 flex items-center gap-1 text-xs font-black text-blue-400">
                          <MessageSquare className="w-4 h-4" /> {req.replies.length} replies
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-zinc-600 font-black">
                    <Zap className="w-8 h-8 mb-3 opacity-20" />
                    <p className="text-sm font-black">No active requests.</p>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>

        {/* --- TOAST --- */}
        {toast && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] animate-in slide-in-from-bottom-5 fade-in duration-300">
            <div
              className={`flex items-center gap-3 px-5 py-3 rounded-full border shadow-2xl backdrop-blur-2xl ${toast.type === 'success' ? 'bg-zinc-900/90 border-green-500/30 text-white' : 'bg-zinc-900/90 border-red-500/30 text-white'}`}
            >
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-green-500" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-red-500" />
              )}
              <span className="font-black text-xs tracking-wide">{toast.message}</span>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

// ----------------------------------------------------------------------
// SUB-COMPONENTS
// ----------------------------------------------------------------------

function TimerView({
  user,
  recentSessions,
  showToast,
  isActive,
  setIsActive,
  category,
  setCategory,
}: any) {
  const [timeLeft, setTimeLeft] = useState(0);
  const [totalDuration, setTotalDuration] = useState(20 * 60);
  const [isEnding, setIsEnding] = useState(false);
  const [endReason, setEndReason] = useState('');

  // (Timer Logic preserved)
  useEffect(() => {
    if (!user?.uid) return;
    const loadState = async () => {
      const savedState = await getTimerState(user.uid);
      if (savedState && savedState.isActive) {
        const now = Date.now();
        const remaining = Math.floor((savedState.endTime - now) / 1000);
        if (remaining > 0) {
          setTotalDuration(savedState.totalDuration);
          setCategory(savedState.category);
          setTimeLeft(remaining);
          setIsActive(true);
        } else {
          handleTimerComplete(savedState.totalDuration, savedState.category);
        }
      } else {
        setTimeLeft(20 * 60);
        setTotalDuration(20 * 60);
      }
    };
    loadState();
  }, [user, setIsActive, setCategory]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleTimerComplete(totalDuration, category);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, totalDuration, category]);

  const handleTimerComplete = async (duration: number, cat: string) => {
    setIsActive(false);
    if (user?.uid) {
      await saveSession(user.uid, duration, cat);
      await clearTimerState(user.uid);
    }
    showToast('Session completed. Focus time logged.', 'success');
    setTimeLeft(duration);
  };

  const handleEndEarly = async () => {
    if (!user?.uid) return;
    setIsActive(false);
    setIsEnding(false);
    const timeSpent = totalDuration - timeLeft;
    if (timeSpent > 1) {
      await saveSession(user.uid, timeSpent, category, endReason || 'Stopped Early');
      showToast(`Session saved. Partial focus recorded.`, 'success');
    }
    await clearTimerState(user.uid);
    setTimeLeft(totalDuration);
    setEndReason('');
  };

  const handleStart = async () => {
    if (!user?.uid) return;
    setIsActive(true);
    const endTime = Date.now() + timeLeft * 1000;
    await saveTimerState(user.uid, { isActive: true, endTime, totalDuration, category });
  };

  const handleReset = async () => {
    if (!user?.uid) return;
    setIsActive(false);
    setTimeLeft(totalDuration);
    await clearTimerState(user.uid);
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? h + ':' : ''}${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="h-full flex flex-col gap-4">
      {/* 1. TIMER HUD (Top Section) */}
      <div className="flex-1 relative overflow-hidden rounded-3xl border border-zinc-700/50 bg-zinc-900/40 backdrop-blur-lg p-4 sm:p-6 text-center flex flex-col justify-start min-h-[400px] sm:min-h-[500px]">
        <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 via-transparent to-orange-500/5 pointer-events-none" />

        {/* Category & Config - Moved to Top */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4 sm:mb-6">
          {/* Left Side: Category (Start of Box) */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <span className="text-zinc-500 text-xs sm:text-sm font-black uppercase whitespace-nowrap">
              What are you working on?
            </span>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              disabled={isActive}
              className="bg-zinc-800 text-white font-black py-2 px-3 sm:py-1.5 sm:px-3 rounded-lg border border-zinc-700 focus:border-orange-500 outline-none disabled:opacity-50 appearance-none cursor-pointer hover:bg-zinc-700 transition-colors text-xs sm:text-sm w-full sm:w-auto"
            >
              {['Coding', 'Debugging', 'Learning', 'System Design', 'Project'].map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Right Side: Duration Buttons (Time at Front/End) */}
          <div className="flex flex-wrap gap-1 sm:gap-2 justify-center sm:justify-end">
            {TIMER_DURATIONS.map(dur => (
              <button
                key={dur.label}
                onClick={() => {
                  if (!isActive) {
                    setTotalDuration(dur.minutes * 60);
                    setTimeLeft(dur.minutes * 60);
                  }
                }}
                disabled={isActive}
                className={`px-3 py-2 sm:px-2 sm:py-1 rounded-full text-xs sm:text-xs font-black border transition-all min-w-[44px] sm:min-w-0 ${totalDuration === dur.minutes * 60
                  ? 'bg-white text-black border-white shadow-[0_0_10px_rgba(255,255,255,0.3)]'
                  : 'bg-black text-zinc-500 font-black border-zinc-800 hover:text-white'
                  } ${isActive ? 'opacity-30' : ''}`}
              >
                {dur.label}
              </button>
            ))}
          </div>
        </div>

        {/* Clock Display - Now Centered */}
        <div className="flex-1 flex items-center justify-center py-4 sm:py-6">
          <div
            className={`relative z-10 text-[16vw] sm:text-[12vw] md:text-[8vw] lg:text-[100px] font-black font-mono tracking-tighter tabular-nums leading-none select-none transition-all duration-500 ${isActive ? 'text-white drop-shadow-[0_0_30px_rgba(234,88,12,0.5)]' : 'text-zinc-700'}`}
          >
            {formatTime(timeLeft)}
          </div>
        </div>

        {/* Controls - Now Acting as Heading */}
        <div className="relative z-10 flex flex-col items-center gap-4 sm:gap-3 pb-4">
          <div className="flex justify-center gap-4">
            <button
              onClick={
                isActive
                  ? () => {
                    setIsActive(false);
                    clearTimerState(user.uid);
                  }
                  : handleStart
              }
              className={`h-20 w-20 sm:h-16 sm:w-16 rounded-xl flex items-center justify-center transition-all shadow-xl border-2 ${isActive
                ? 'bg-zinc-800 border-orange-500/50 text-orange-500 shadow-[0_0_30px_rgba(234,88,12,0.15)]'
                : 'bg-white text-black border-white hover:scale-105 hover:shadow-[0_0_30px_rgba(255,255,255,0.4)]'
                }`}
            >
              {isActive ? (
                <Pause className="w-8 h-8 sm:w-6 sm:h-6 fill-current" />
              ) : (
                <Play className="w-8 h-8 sm:w-6 sm:h-6 fill-current ml-1" />
              )}
            </button>
          </div>
          <span className="text-white font-black text-xl sm:text-lg md:text-xl text-center px-4">
            {isActive ? 'Pause Session' : 'Start Focus Session'}
          </span>

          <div className="flex justify-center gap-4">
            {!isActive && (
              <button
                onClick={handleReset}
                className="h-14 w-14 sm:h-12 sm:w-12 rounded-xl bg-zinc-800/50 border border-zinc-700 flex items-center justify-center text-zinc-400 font-black hover:text-white hover:bg-zinc-800 transition-all"
              >
                <RotateCcw className="w-6 h-6 sm:w-5 sm:h-5" />
              </button>
            )}

            {isActive && timeLeft !== totalDuration && (
              <button
                onClick={() => setIsEnding(true)}
                className="h-14 w-14 sm:h-12 sm:w-12 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-500 hover:bg-red-500/20 transition-all"
              >
                <StopCircle className="w-6 h-6 sm:w-5 sm:h-5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. RECENT SESSIONS STRIP (FIXED: Padding added to prevent clipping) */}
      <div className="h-56 sm:h-48 shrink-0 bg-zinc-900/40 backdrop-blur-lg border border-zinc-700/50 rounded-3xl p-4 sm:p-6 relative overflow-hidden flex flex-col justify-center">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.01),transparent_50%)] pointer-events-none" />

        <div className="flex items-center gap-2 mb-3 sm:mb-2 relative z-10 px-2">
          <div className="p-1.5 sm:p-1.5 bg-orange-500/10 rounded-lg">
            <History className="w-5 h-5 sm:w-4 sm:h-4 text-orange-500" />
          </div>
          <h3 className="text-sm sm:text-sm font-black text-zinc-400 uppercase tracking-widest">
            Recent Focus Sessions
          </h3>
        </div>

        <div className="flex gap-3 sm:gap-4 overflow-x-auto pb-2 pt-2 scrollbar-hide relative z-10 h-full items-center px-2">
          {recentSessions && recentSessions.length > 0 ? (
            recentSessions.slice(0, 10).map((s: any) => (
              <div
                key={s.id}
                className="min-w-[200px] sm:min-w-[240px] h-24 bg-black/40 border border-zinc-800 p-3 sm:p-4 rounded-2xl flex flex-col justify-between hover:border-zinc-600 transition-all group"
              >
                <div className="flex justify-between items-start">
                  <span className="text-white font-black group-hover:text-orange-500 transition-colors">
                    {s.category}
                  </span>
                  <span className="text-[10px] font-black text-zinc-500">
                    {s.completedAt?.toDate ? s.completedAt.toDate().toLocaleDateString() : 'Today'}
                  </span>
                </div>
                <div className="flex justify-between items-end">
                  <span className="text-2xl font-mono font-black text-zinc-400 group-hover:text-white transition-colors">
                    {Math.floor(s.duration / 60)}
                    <span className="text-xs">m</span>
                  </span>
                  {s.reason ? (
                    <span className="text-[10px] font-black text-zinc-600 italic truncate max-w-[80px]">
                      Stopped early
                    </span>
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="w-full text-center text-zinc-600 font-black text-sm border-2 border-dashed border-zinc-800 rounded-xl py-6">
              No sessions yet. Start your first focused session.
            </div>
          )}
        </div>
      </div>

      {/* End Session Modal */}
      {
        isEnding && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md rounded-3xl animate-in fade-in">
            <div className="w-full max-w-sm p-6">
              <h3 className="text-xl font-black text-white mb-4">End Session Early?</h3>
              <input
                autoFocus
                value={endReason}
                onChange={e => setEndReason(e.target.value)}
                placeholder="Reason (optional)"
                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-3 text-white font-black mb-4 focus:border-orange-500 outline-none"
              />
              <div className="flex gap-2">
                <Button onClick={handleEndEarly} className="w-full bg-red-600 hover:bg-red-500">
                  End & Save
                </Button>
                <Button
                  onClick={() => setIsEnding(false)}
                  className="bg-transparent border border-zinc-700 hover:bg-zinc-800"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )
      }
    </div >
  );
}

function TaskBoardView({
  user,
  tasks,
  onAdd,
  onUpdate,
  onDelete,
  onToggleSubtask,
  showToast,
}: any) {
  const [isCreating, setIsCreating] = useState(false);
  const [viewingTask, setViewingTask] = useState<ArenaTask | null>(null);

  const handleDragStart = (e: React.DragEvent, taskId: string) =>
    e.dataTransfer.setData('taskId', taskId);
  const handleDrop = (e: React.DragEvent, statusId: string) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) onUpdate(taskId, statusId);
  };
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();

  return (
    <div className="flex flex-col h-11/12 overflow-hidden">
      <div className="flex justify-between items-center mb-3 px-1">
        <h2 className="text-lg font-black text-white">Task Board</h2>
        <p className="text-zinc-500 text-xs font-black">Break work into actionable objectives.</p>
        <Button
          onClick={() => setIsCreating(true)}
          className="bg-zinc-100 text-black hover:bg-zinc-200 text-xs px-2 py-1"
        >
          <Plus className="w-3 h-3 mr-1" /> New Task
        </Button>
      </div>

      <div className="flex-1 flex gap-2 overflow-x-auto pb-3 scrollbar-hide">
        {TASK_COLUMNS.map(col => {
          const colTasks = tasks.filter((t: any) => t.status === col.id);
          return (
            <div
              key={col.id}
              onDrop={e => handleDrop(e, col.id)}
              onDragOver={handleDragOver}
              className="min-w-[180px] w-full md:w-1/4 flex flex-col bg-zinc-900/40 border border-zinc-800 rounded-xl h-full"
            >
              <div className="p-2 border-b border-zinc-800 flex justify-between items-center">
                <span
                  className={`text-[9px] font-black uppercase tracking-widest text-${col.color}-500`}
                >
                  {col.label}
                </span>
                <span className="bg-zinc-800 text-zinc-400 font-black text-[9px] px-1.5 py-0.5 rounded-full">
                  {colTasks.length}
                </span>
              </div>
              <div className="p-2 flex-1 overflow-y-auto space-y-2 scrollbar-hide">
                {colTasks.map((task: any) => (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={e => handleDragStart(e, task.id)}
                    onClick={() => setViewingTask(task)}
                    className="bg-black/40 border border-zinc-800 p-2 rounded-lg hover:border-zinc-600 cursor-pointer group transition-all hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-[9px] font-black text-zinc-500 border border-zinc-800 px-1 rounded bg-black">
                        {task.category}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-200 font-black line-clamp-2">{task.title}</p>
                    {task.subtasks && task.subtasks.length > 0 && (
                      <div className="mt-1 h-0.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-zinc-500 group-hover:bg-orange-500 transition-colors"
                          style={{
                            width: `${(task.subtasks.filter((s: any) => s.completed).length / task.subtasks.length) * 100}%`,
                          }}
                        ></div>
                      </div>
                    )}
                  </div>
                ))}
                {colTasks.length === 0 && (
                  <div className="h-12 flex items-center justify-center text-zinc-700 font-black text-[9px] font-medium border-2 border-dashed border-zinc-800 rounded-lg m-1 opacity-50">
                    Drop tasks here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {isCreating && (
        <CreateTaskModal
          user={user}
          onClose={() => setIsCreating(false)}
          onAdd={(...args: any) => {
            onAdd(...args);
            showToast('Task Created');
          }}
        />
      )}
      {viewingTask && (
        <ViewTaskModal
          task={viewingTask}
          onClose={() => setViewingTask(null)}
          onUpdate={onUpdate}
          onDelete={(...args: any) => {
            onDelete(...args);
            showToast('Deleted');
          }}
          onToggleSubtask={onToggleSubtask}
        />
      )}
    </div>
  );
}

function SocketOverflowView({
  user,
  requests,
  onPost,
  onResolve,
  onReply,
  onAccept,
  showToast,
  selectedQuestionFromSidebar,
  clearSelectedQuestion,
  dailyQuestionCount,
}: any) {
  const [isPosting, setIsPosting] = useState(false);
  const [newPost, setNewPost] = useState({ title: '', description: '' });
  const [selectedRequest, setSelectedRequest] = useState<HelpRequest | null>(null);
  const [activeTab, setActiveTab] = useState<'community' | 'mine'>('community');
  const { showAlert } = useAlert();

  // Handle external question selection from sidebar
  useEffect(() => {
    if (selectedQuestionFromSidebar) {
      setSelectedRequest(selectedQuestionFromSidebar);
      // Switch to appropriate tab based on question ownership
      if (selectedQuestionFromSidebar.userId === user.uid) {
        setActiveTab('mine');
      } else {
        setActiveTab('community');
      }
      // Clear the selected question after setting it to prevent auto-opening on future tab switches
      if (clearSelectedQuestion) {
        clearSelectedQuestion();
      }
    }
  }, [selectedQuestionFromSidebar, user.uid, clearSelectedQuestion]);

  const handlePost = async () => {
    if (!newPost.title || !newPost.description) return showToast('Fill all fields', 'error');
    try {
      await onPost(user.uid, user.displayName, newPost.title, newPost.description);
      setIsPosting(false);
      setNewPost({ title: '', description: '' });
      showToast('Question Posted');
      setActiveTab('mine'); // Auto-switch to show the new post
    } catch (e: any) {
      showToast(e.message, 'error');
    }
  };

  // Filter requests based on active tab
  const displayedRequests = requests.filter((req: any) =>
    activeTab === 'mine' ? req.userId === user.uid : req.userId !== user.uid
  );

  return (
    <div className="space-y-6 h-full overflow-y-auto scrollbar-hide pr-2">
      <div className="flex flex-col md:flex-row justify-between items-center bg-zinc-900/40 border border-zinc-800 p-8 rounded-3xl gap-4">
        <div>
          <h3 className="text-2xl font-black text-white flex items-center gap-2">
            <Zap className="text-orange-500 fill-orange-500" /> Socket Overflow
          </h3>
          <p className="text-zinc-500 font-black text-sm mt-1">
            Ask focused questions. Help others. Earn XP for real solutions.
          </p>
          <div className="flex items-center gap-2 mt-2">
            <p className="text-zinc-600 font-black text-xs">
              Daily Questions: {dailyQuestionCount}/3
            </p>
          </div>
        </div>
        <Button
          onClick={async () => {
            if (dailyQuestionCount >= 3) {
              await showAlert({
                title: 'Daily Limit Reached',
                message: 'Daily Questions: 3/3. Next questions available at 12:00 PM.',
                type: 'warning',
                large: true,
                actions: [
                  {
                    text: 'Okay',
                    variant: 'primary',
                    onClick: () => { },
                  },
                ],
              });
              return;
            }
            setIsPosting(!isPosting);
          }}
          className={`bg-white text-black hover:bg-zinc-200 font-black px-6 py-3 h-auto ${dailyQuestionCount >= 3 ? 'opacity-50 cursor-not-allowed bg-zinc-700 text-zinc-400' : ''
            }`}
        >
          {isPosting ? 'Cancel' : 'Ask Question'}
        </Button>
      </div>

      {isPosting && (
        <div className="bg-zinc-900/40 border border-zinc-800 p-6 rounded-3xl animate-in slide-in-from-top-2">
          <input
            className="w-full bg-black/40 border border-zinc-700 rounded-xl p-4 text-white mb-4 focus:border-orange-500 outline-none font-black placeholder:text-zinc-700"
            placeholder="Short, clear question title"
            value={newPost.title}
            onChange={e => setNewPost({ ...newPost, title: e.target.value })}
          />
          <MarkdownInput
            value={newPost.description}
            onChange={val => setNewPost({ ...newPost, description: val })}
            placeholder="Explain what you're stuck on. Include context and what you've tried."
            className="mb-4"
          />
          <Button
            onClick={handlePost}
            className="w-full bg-orange-600 hover:bg-orange-500 font-black py-3 h-auto"
          >
            Post to Community
          </Button>
        </div>
      )}

      {/* NEW: Tab Switcher UI */}
      <div className="flex gap-4 pb-1">
        <button
          onClick={() => setActiveTab('community')}
          className={`pb-3 px-2 text-sm font-black transition-all ${activeTab === 'community'
            ? 'text-white border-b-2 border-white'
            : 'text-zinc-500 hover:text-zinc-300'
            }`}
        >
          Community
          <span className="bg-zinc-800 px-2 py-0.5 rounded-full text-xs ml-2">
            {requests.filter((r: any) => r.userId !== user.uid).length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('mine')}
          className={`pb-3 px-2 text-sm font-black transition-all ${activeTab === 'mine'
            ? 'text-white border-b-2 border-white'
            : 'text-zinc-500 hover:text-zinc-300'
            }`}
        >
          My Questions{' '}
          <span className="bg-zinc-800 px-2 py-0.5 rounded-full text-xs ml-2">
            {requests.filter((r: any) => r.userId === user.uid).length}
          </span>
        </button>
      </div>

      <div className="grid gap-4 pb-20">
        {displayedRequests.map((req: any) => (
          <div
            key={req.id}
            onClick={() => setSelectedRequest(req)}
            className="bg-zinc-900/40 border border-zinc-800 p-6 rounded-2xl hover:border-zinc-600 cursor-pointer group transition-all hover:bg-zinc-900/60"
          >
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-2">
                <span
                  className={`text-xs font-black px-2 py-1 rounded border ${req.userId === user.uid ? 'bg-orange-900/30 border-orange-500/30 text-orange-500' : 'bg-zinc-800 border-zinc-700 text-zinc-400'}`}
                >
                  {req.userId === user.uid ? 'YOU' : req.username}
                </span>
                <span className="text-xs font-black text-zinc-600">
                  {new Date(req.createdAt?.seconds * 1000).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {req.userId === user.uid && (
                  <button
                    onClick={async e => {
                      e.stopPropagation();
                      try {
                        await onResolve(req.id, user.uid);
                        showToast('Question resolved', 'success');
                      } catch (e: any) {
                        showToast(e.message, 'error');
                      }
                    }}
                    className="text-xs font-black bg-green-500/10 border border-green-500/20 text-green-500 px-3 py-1 rounded hover:bg-green-500/20 transition-colors"
                  >
                    Resolve
                  </button>
                )}
                <span className="flex items-center gap-1 text-zinc-500 text-xs font-black bg-zinc-950 px-2 py-1 rounded-md border border-zinc-800">
                  <MessageSquare className="w-3 h-3" /> {req.replies?.length || 0}
                </span>
              </div>
            </div>
            <h4 className="text-lg font-black text-white group-hover:text-orange-400 transition-colors mb-2">
              {req.title}
            </h4>
            <p className="text-zinc-400 font-black text-sm line-clamp-2 leading-relaxed">
              {req.description}
            </p>
          </div>
        ))}
        {displayedRequests.length === 0 && (
          <div className="text-center py-20 text-zinc-600 font-black italic">
            {activeTab === 'mine'
              ? "You haven't asked anything yet."
              : 'No active community questions.'}
          </div>
        )}
      </div>
      {selectedRequest && (
        <QuestionDetailModal
          request={selectedRequest}
          user={user}
          onClose={() => setSelectedRequest(null)}
          onReply={onReply}
          onAccept={onAccept}
          onResolve={onResolve}
          showToast={showToast}
        />
      )}
    </div>
  );
}

function LeaderboardView() {
  const [leaders, setLeaders] = useState<LeaderboardUser[]>([]);
  useEffect(() => {
    getLeaderboard().then(setLeaders);
  }, []);

  // FIXED: Removed background and border styling
  return (
    <div className="p-8 min-h-[500px]">
      <div className="text-center mb-10">
        <Trophy className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
        <h2 className="text-4xl font-black text-white mb-2">Helper Rankings</h2>
        <p className="text-zinc-500 font-black">Top contributors this week</p>
      </div>

      {/* Top 3 Visuals */}
      <div className="flex justify-center items-end gap-4 mb-16 px-4">
        {leaders[1] && (
          <PodiumUser user={leaders[1]} rank={2} height="h-32 md:h-40" color="bg-zinc-700" />
        )}
        {leaders[0] && (
          <PodiumUser user={leaders[0]} rank={1} height="h-48 md:h-56" color="bg-yellow-500" />
        )}
        {leaders[2] && (
          <PodiumUser user={leaders[2]} rank={3} height="h-24 md:h-32" color="bg-orange-700" />
        )}
      </div>

      {/* List */}
      <div className="space-y-3 max-w-3xl mx-auto pb-12">
        {leaders.slice(3).map(l => (
          <div
            key={l.userId}
            className="flex items-center justify-between p-4 bg-black/40 border border-zinc-800 rounded-xl hover:border-zinc-700 transition-colors"
          >
            <div className="flex items-center gap-6">
              <span className="text-zinc-500 font-black w-6 text-center">{l.rank}</span>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center font-black text-xs">
                  {l.displayName[0]}
                </div>
                <span className="text-white font-black">{l.displayName}</span>
              </div>
            </div>
            <span className="text-orange-500 font-mono font-black bg-orange-900/10 px-3 py-1 rounded-md border border-orange-500/10">
              {l.xp} XP
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const PodiumUser = ({ user, rank, height, color }: any) => (
  <div className="flex flex-col items-center gap-3 w-1/3 max-w-[150px]">
    <div className="w-12 h-12 rounded-full bg-zinc-800 border-2 border-zinc-700 flex items-center justify-center font-black text-white text-lg shadow-xl">
      {user.displayName[0]}
    </div>
    <div className="text-center">
      <div className="text-white font-black truncate w-full text-sm md:text-base">
        {user.displayName}
      </div>
      <div className="text-orange-500 font-black text-xs">{user.xp} XP</div>
    </div>
    <div
      className={`w-full ${height} ${color} rounded-t-2xl flex items-start justify-center pt-4 shadow-2xl relative overflow-hidden group`}
    >
      <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-20 transition-opacity"></div>
      <span className="text-white font-black text-3xl mix-blend-overlay opacity-50">{rank}</span>
    </div>
  </div>
);

function CreateTaskModal({ user, onClose, onAdd }: any) {
  const [data, setData] = useState({ title: '', subtasks: [] as any[] });
  const [subInput, setSubInput] = useState('');

  const addSub = () => {
    if (!subInput) return;
    setData({
      ...data,
      subtasks: [
        ...data.subtasks,
        { id: Date.now().toString(), title: subInput, completed: false },
      ],
    });
    setSubInput('');
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-zinc-900 border border-zinc-700 rounded-2xl w-full max-w-lg p-6 shadow-2xl">
        <h3 className="text-white font-black text-xl mb-6">New Objective</h3>
        <input
          autoFocus
          className="w-full bg-black/50 border border-zinc-700 rounded-xl p-4 text-white mb-4 outline-none focus:border-white transition-colors font-black placeholder:text-zinc-600"
          placeholder="What do you want to work on?"
          value={data.title}
          onChange={e => setData({ ...data, title: e.target.value })}
        />

        <div className="mb-6">
          <div className="flex gap-2 mb-2">
            <input
              className="flex-1 bg-black/50 border border-zinc-700 rounded-lg p-2 text-sm text-white outline-none focus:border-zinc-500 font-black placeholder:text-zinc-600"
              placeholder="Add a smaller step…"
              value={subInput}
              onChange={e => setSubInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addSub()}
            />
            <button
              onClick={addSub}
              className="bg-zinc-800 px-3 rounded-lg text-white hover:bg-zinc-700 font-black"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-1">
            {data.subtasks.map(s => (
              <div
                key={s.id}
                className="text-xs font-black text-zinc-400 bg-zinc-950/50 p-2 rounded flex justify-between items-center"
              >
                <span className="font-black">{s.title}</span>
                <button
                  onClick={() =>
                    setData({ ...data, subtasks: data.subtasks.filter(x => x.id !== s.id) })
                  }
                >
                  <X className="w-3 h-3 hover:text-red-500" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            onClick={() => {
              onAdd(user.uid, data);
              onClose();
            }}
            className="flex-1 bg-white text-black hover:bg-zinc-200 font-black"
          >
            Create Task
          </Button>
          <Button
            onClick={onClose}
            className="bg-transparent border border-zinc-700 hover:bg-zinc-800 text-zinc-400"
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}

function ViewTaskModal({ task, onClose, onUpdate, onDelete, onToggleSubtask }: any) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-zinc-900 border border-zinc-700 rounded-2xl w-full max-w-lg p-8 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-zinc-500 hover:text-white">
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6">
          <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest border border-zinc-800 px-2 py-1 rounded mb-2 inline-block">
            {task.category}
          </span>
          <h3 className="text-white font-black text-2xl leading-tight">{task.title}</h3>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {TASK_COLUMNS.filter(c => c.id !== task.status).map(col => (
            <button
              key={col.id}
              onClick={() => {
                onUpdate(task.id, col.id);
                onClose();
              }}
              className="text-[10px] font-black uppercase border border-zinc-700 text-zinc-400 px-3 py-2 rounded-lg hover:bg-zinc-800 hover:text-white transition-all"
            >
              Move to {col.label}
            </button>
          ))}
        </div>

        {task.subtasks && task.subtasks.length > 0 && (
          <div className="space-y-2 mb-8 bg-black/20 p-4 rounded-xl border border-zinc-800/50">
            {task.subtasks.map((s: any) => (
              <div
                key={s.id}
                onClick={() =>
                  onToggleSubtask(
                    task.id,
                    task.subtasks.map((st: any) =>
                      st.id === s.id ? { ...st, completed: !st.completed } : st
                    )
                  )
                }
                className="flex items-center gap-3 cursor-pointer group"
              >
                <div
                  className={`w-4 h-4 rounded border flex items-center justify-center ${s.completed ? 'bg-green-500 border-green-500' : 'border-zinc-600 group-hover:border-zinc-400'}`}
                >
                  {s.completed && <Check className="w-3 h-3 text-black" />}
                </div>
                <span
                  className={`text-sm font-black ${s.completed ? 'text-zinc-500 line-through' : 'text-zinc-300'}`}
                >
                  {s.title}
                </span>
              </div>
            ))}
          </div>
        )}

        <Button
          onClick={() => {
            onDelete(task.id);
            onClose();
          }}
          className="w-full bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20"
        >
          <Trash2 className="w-4 h-4 mr-2" /> Delete Task
        </Button>
      </div>
    </div>
  );
}

function QuestionDetailModal({ request, user, onClose, onReply, onAccept }: any) {
  const [reply, setReply] = useState('');
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-zinc-900 border border-zinc-700 rounded-2xl w-full max-w-2xl h-[60vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-950">
          <h3 className="text-white font-black text-lg truncate pr-4">{request.title}</h3>
          <button onClick={onClose}>
            <X className="text-zinc-500 hover:text-white transition-colors" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-8 scrollbar-hide">
          <div className="prose prose-invert max-w-none mb-8">
            <MarkdownRenderer content={request.description} />
          </div>

          <div className="border-t border-zinc-800 pt-8">
            <h4 className="text-xs font-black text-zinc-500 uppercase tracking-widest mb-6">
              Community Answers
            </h4>
            <div className="space-y-6">
              {request.replies?.map((r: any, i: number) => (
                <div
                  key={i}
                  className={`p-6 rounded-xl border ${r.isAccepted ? 'bg-green-950/10 border-green-500/30' : 'bg-black/30 border-zinc-800'}`}
                >
                  <div className="flex justify-between mb-4">
                    <span className="text-orange-500 text-sm font-black">{r.username}</span>
                    {r.isAccepted && (
                      <span className="text-green-500 text-[10px] font-black bg-green-500/10 px-2 py-1 rounded border border-green-500/20 flex items-center gap-1">
                        <Check className="w-3 h-3" /> SOLUTION
                      </span>
                    )}
                  </div>
                  <MarkdownRenderer content={r.text} />
                  {user.uid === request.userId &&
                    !r.isAccepted &&
                    request.status !== 'resolved' && (
                      <button
                        onClick={() => {
                          onAccept(request.id, r.userId, i, request.replies);
                          onClose();
                        }}
                        className="mt-4 text-xs font-black text-green-500 hover:text-green-400 flex items-center gap-1 transition-colors"
                      >
                        <CheckCircle2 className="w-3 h-3" /> Accept & Award XP
                      </button>
                    )}
                </div>
              ))}
              {(!request.replies || request.replies.length === 0) && (
                <p className="text-zinc-600 font-black italic text-sm">No answers yet.</p>
              )}
            </div>
          </div>
        </div>
        <div className="p-4 border-t border-zinc-800 bg-zinc-950 flex gap-3">
          <input
            className="flex-1 bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-white outline-none focus:border-zinc-500 transition-colors font-black placeholder:text-zinc-600"
            placeholder="Type your solution…"
            value={reply}
            onChange={e => setReply(e.target.value)}
          />
          <Button
            onClick={() => {
              onReply(request.id, user.uid, user.displayName, reply);
              onClose();
            }}
            className="bg-white text-black font-black px-6"
          >
            Reply
          </Button>
        </div>
      </div>
    </div>
  );
}
