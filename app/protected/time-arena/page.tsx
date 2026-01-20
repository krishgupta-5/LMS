'use client';

import { useState, useEffect } from 'react';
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
  Lock,
  History,
  Check,
  Minimize2,
} from 'lucide-react';

// --- CONSTANTS ---
const VIEWS = { TIMER: 'timer', TASKS: 'tasks', LEADERBOARD: 'leaderboard', SOCKET: 'socket' };

const TASK_COLUMNS = [
  { id: 'personal', label: 'Personal', color: 'purple' },
  { id: 'in-progress', label: 'In Progress', color: 'orange' },
  { id: 'later', label: 'Later', color: 'zinc' },
  { id: 'done', label: 'Done', color: 'green' },
];

const TIMER_DURATIONS = [
  { label: '20m', minutes: 20 },
  { label: '40m', minutes: 40 },
  { label: '60m', minutes: 60 },
  { label: '1.5h', minutes: 90 },
  { label: '2h', minutes: 120 },
  { label: '3h', minutes: 180 },
];

import MarkdownRenderer from '@/components/ui/MarkdownRenderer';
import MarkdownInput from '@/components/ui/MarkdownInput';

// --- MAIN PAGE ---

export default function TimeArenaPage() {
  const user = useAuthGuard();
  const [currentView, setCurrentView] = useState(VIEWS.TIMER);

  // Data State
  const [tasks, setTasks] = useState<ArenaTask[]>([]);
  const [helpRequests, setHelpRequests] = useState<HelpRequest[]>([]);
  const [recentSessions, setRecentSessions] = useState<any[]>([]);

  // Lifted Timer State
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [timerCategory, setTimerCategory] = useState('Coding');

  // Presence State
  const [onlineData, setOnlineData] = useState<{
    count: number;
    breakdown: Record<string, number>;
  }>({ count: 0, breakdown: {} });

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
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

    return () => {
      unsubTasks();
      unsubHelp();
      unsubSessions();
      unsubOnline();
      clearInterval(heartbeatInterval);
    };
  }, [user, isTimerActive, timerCategory]);

  if (!user)
    return (
      <AppShell>
        <div className="h-screen flex flex-col items-center justify-center bg-black text-zinc-500 font-mono">
          <Loader2 className="w-12 h-12 animate-spin mb-6 text-orange-500" />
          <span className="animate-pulse text-xl font-bold tracking-wider">ENTERING ARENA...</span>
        </div>
      </AppShell>
    );

  const renderContent = () => {
    switch (currentView) {
      case VIEWS.TIMER:
        return (
          <TimerView
            user={user}
            recentSessions={recentSessions}
            showToast={showToast}
            isActive={isTimerActive}
            setIsActive={setIsTimerActive}
            category={timerCategory}
            setCategory={setTimerCategory}
          />
        );
      case VIEWS.TASKS:
        return (
          <TaskBoardView
            user={user}
            tasks={tasks}
            onAdd={addTask}
            onUpdate={updateTaskStatus}
            onDelete={deleteTask}
            onToggleSubtask={toggleSubtask}
            showToast={showToast}
          />
        );
      case VIEWS.SOCKET:
        return (
          <SocketOverflowView
            user={user}
            requests={helpRequests}
            onPost={postHelpRequest}
            onResolve={resolveHelpRequest}
            onReply={addReply}
            onAccept={acceptSolution}
            showToast={showToast}
          />
        );
      case VIEWS.LEADERBOARD:
        return <LeaderboardView />;
      default:
        return null;
    }
  };

  return (
    <AppShell>
      {/* --- BACKGROUND LAYER --- */}
      <div className="fixed inset-0 z-0 bg-black pointer-events-none">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_10%,#000_90%)]" />
      </div>

      {/* --- MAIN LAYOUT --- */}
      {/* We use relative to allow absolute positioning of floating islands */}
      <div className="relative z-10 h-[calc(100vh-64px)] w-full overflow-hidden">
        {/* 1. FLOATING NAV ISLAND (Top Center) */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-50 flex items-center justify-center">
          <div className="flex items-center gap-6 px-6 py-3 bg-zinc-950/80 backdrop-blur-2xl border border-white/10 rounded-full shadow-2xl animate-in slide-in-from-top-4 duration-500">
            {/* Brand */}
            <div className="flex items-center gap-3 border-r border-zinc-800 pr-6">
              <Clock className="w-6 h-6 text-orange-600 fill-orange-500/20" />
              <h1 className="text-xl font-black tracking-tighter text-white">
                TIME<span className="text-zinc-400">ARENA</span>
              </h1>
            </div>

            {/* Tabs */}
            <nav className="flex items-center gap-1">
              <NavTab
                active={currentView === VIEWS.TIMER}
                onClick={() => setCurrentView(VIEWS.TIMER)}
                icon={Clock}
                label="Timer"
              />
              <NavTab
                active={currentView === VIEWS.TASKS}
                onClick={() => setCurrentView(VIEWS.TASKS)}
                icon={LayoutGrid}
                label="Tasks"
              />
              <NavTab
                active={currentView === VIEWS.SOCKET}
                onClick={() => setCurrentView(VIEWS.SOCKET)}
                icon={Zap}
                label="Socket"
              />
              <NavTab
                active={currentView === VIEWS.LEADERBOARD}
                onClick={() => setCurrentView(VIEWS.LEADERBOARD)}
                icon={Trophy}
                label="Rankings"
              />
            </nav>
          </div>
        </div>

        {/* 2. FLOATING LIVE ZONE (Right Side) */}
        {/* CHANGED: bottom-6 -> bottom-32 (Makes it shorter/smaller from the bottom) */}
        <aside className="absolute top-6 right-6 bottom-32 w-80 z-40 flex flex-col pointer-events-none">
          {/* The Panel Container (Pointer events auto to allow interaction within) */}
          <div className="flex-1 flex flex-col bg-zinc-950/80 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden pointer-events-auto animate-in slide-in-from-right-4 duration-500">
            {/* A. LIVE STATS */}
            <div className="p-5 relative overflow-hidden shrink-0 border-b border-zinc-900">
              <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-b from-green-500/5 to-transparent pointer-events-none"></div>

              <div className="relative z-10 flex flex-col items-center justify-center py-2">
                <div className="flex items-center gap-2 mb-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                  </span>
                  <span className="text-[10px] font-bold text-green-500 uppercase tracking-[0.2em]">
                    Live Zone
                  </span>
                </div>
                <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-zinc-500 tracking-tighter mb-1 relative z-10">
                  {onlineData.count}
                </span>
                <span className="text-xs font-bold text-zinc-500">Students Online</span>
              </div>

              {/* Mini Breakdown Grid */}
              <div className="mt-4 grid grid-cols-2 gap-2">
                {Object.entries(onlineData.breakdown)
                  .slice(0, 4)
                  .map(([cat, num]: any) => (
                    <div
                      key={cat}
                      className="bg-white/5 backdrop-blur-md border border-white/10 rounded p-2 text-center hover:bg-white/10 transition-all"
                    >
                      <div className="text-sm font-black text-white">{num}</div>
                      <div className="text-[9px] text-zinc-500 uppercase font-bold truncate">
                        {cat}
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* B. ACTIVE QUESTIONS */}
            <div className="flex-1 flex flex-col min-h-0 bg-transparent">
              {/* Header */}
              <div className="px-5 py-3 flex items-center justify-between shrink-0 bg-zinc-900/20">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                  <MessageSquare className="w-3 h-3 text-orange-500" /> Requests
                </span>
                <span className="text-[10px] bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded">
                  {helpRequests.length}
                </span>
              </div>

              <div className="flex-1 overflow-y-auto scrollbar-hide p-3 space-y-3">
                {helpRequests.length > 0 ? (
                  helpRequests.map((req: any) => (
                    <div
                      key={req.id}
                      className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-3 hover:border-white/20 transition-all group relative shadow-sm cursor-default"
                    >
                      <div className="flex justify-between items-start gap-2 mb-1">
                        <span className="text-[10px] font-bold text-orange-500">
                          {req.username}
                        </span>
                        <span className="text-[9px] text-zinc-600">
                          {new Date(req.createdAt?.seconds * 1000).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-300 font-medium line-clamp-2 leading-relaxed mb-2">
                        {req.title}
                      </p>

                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-zinc-800/50">
                        <span className="text-[10px] text-zinc-500 font-mono flex items-center gap-1">
                          <MessageSquare className="w-3 h-3" /> {req.replies?.length || 0}
                        </span>
                        {user.uid === req.userId && (
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              resolveHelpRequest(req.id);
                              showToast('Marked as Resolved');
                            }}
                            className="flex items-center gap-1 text-[10px] bg-green-900/20 text-green-500 px-2 py-1 rounded border border-green-900/30 hover:bg-green-900/40 transition-colors"
                          >
                            <Check className="w-3 h-3" /> Resolve
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-10 text-zinc-700 gap-2">
                    <Zap className="w-4 h-4 opacity-50" />
                    <p className="text-[10px] italic">Quiet on the floor.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* 3. MAIN WORKSPACE (Behind Floating Elements) */}
        {/* We add padding top to clear Nav, padding right to clear Live Zone */}
        <main className="h-full w-full pt-24 pr-0 md:pr-96 pb-4 overflow-hidden">
          <div className="h-full w-full max-w-[1600px] mx-auto">{renderContent()}</div>
        </main>

        {/* --- TOAST NOTIFICATION --- */}
        {toast && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] animate-in slide-in-from-bottom-5 fade-in duration-300">
            <div
              className={`flex items-center gap-3 px-5 py-3 rounded-full border shadow-2xl backdrop-blur-2xl ${toast.type === 'success' ? 'bg-white/10 border-green-500/30 text-white' : 'bg-white/10 border-red-500/30 text-white'}`}
            >
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-green-500" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-red-500" />
              )}
              <span className="font-bold text-xs tracking-wide">{toast.message}</span>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

// --- NAVIGATION COMPONENT ---
function NavTab({ active, onClick, icon: Icon, label }: any) {
  return (
    <button
      onClick={onClick}
      className={`
              h-9 px-4 rounded-full font-bold text-xs transition-all flex items-center gap-2
              ${
                active
                  ? 'bg-zinc-800 text-white shadow-lg'
                  : 'text-zinc-500 hover:text-white hover:bg-zinc-900'
              }
            `}
    >
      <Icon className={`w-3.5 h-3.5 ${active ? 'text-orange-500' : 'text-zinc-500'}`} />
      {label}
    </button>
  );
}

// ----------------------------------------------------------------------
// 1. TIMER VIEW (RESIZED & BALANCED)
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
  const [isLoading, setIsLoading] = useState(true);
  const [isEnding, setIsEnding] = useState(false);
  const [endReason, setEndReason] = useState('');

  // ... Logic ...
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
      setIsLoading(false);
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
    showToast('Session Completed! XP Earned.', 'success');
    setTimeLeft(duration);
  };

  const handleEndEarly = async () => {
    if (!user?.uid) return;
    setIsActive(false);
    setIsEnding(false);
    const timeSpent = totalDuration - timeLeft;
    if (timeSpent > 1) {
      await saveSession(user.uid, timeSpent, category, endReason || 'Stopped Early');
      showToast(`Session Saved: ${Math.floor(timeSpent / 60)}m ${timeSpent % 60}s`, 'success');
    } else {
      showToast('Session too short to save.', 'error');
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

  const handlePause = async () => {
    if (!user?.uid) return;
    setIsActive(false);
    await clearTimerState(user.uid);
  };

  const handleReset = async () => {
    if (!user?.uid) return;
    setIsActive(false);
    setTimeLeft(totalDuration);
    await clearTimerState(user.uid);
  };

  const handleDurationChange = (minutes: number) => {
    if (isActive) return;
    setTotalDuration(minutes * 60);
    setTimeLeft(minutes * 60);
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}:${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (isLoading)
    return (
      <div className="h-full flex flex-col items-center justify-center bg-black text-zinc-500 font-mono">
        <Loader2 className="w-12 h-12 animate-spin mb-6 text-orange-500" />
        <span className="animate-pulse text-xl font-bold tracking-wider">SYNCING SYSTEMS...</span>
      </div>
    );

  return (
    <div className="h-full overflow-y-auto scrollbar-hide px-6 py-2">
      <div className="flex flex-col gap-6 h-full">
        {/* TIMER HUD - Auto Sizing Vertical Space */}
        <div className="flex-1 flex flex-col bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 relative overflow-hidden shadow-2xl justify-center">
          {/* Decoration */}
          <div
            className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-zinc-800 via-zinc-700 to-zinc-800 transition-opacity duration-700 ${isActive ? 'opacity-100' : 'opacity-20'}`}
          ></div>

          {/* Controls Area (Moved to Top corners) */}
          <div className="absolute top-6 left-6 right-6 flex justify-between items-start z-20">
            {/* Left: Mode Selection */}
            <div className="relative w-56 group">
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                disabled={isActive}
                className="w-full appearance-none bg-zinc-800 border border-zinc-700 text-white font-bold py-2.5 pl-4 pr-10 rounded-lg text-sm focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 disabled:opacity-50 transition-all cursor-pointer hover:bg-zinc-700"
              >
                <option value="Coding" className="bg-zinc-800 text-white">
                  Coding
                </option>
                <option value="Debugging" className="bg-zinc-800 text-white">
                  Debugging
                </option>
                <option value="Learning" className="bg-zinc-800 text-white">
                  Learning
                </option>
                <option value="System Design" className="bg-zinc-800 text-white">
                  System Design
                </option>
                <option value="Project" className="bg-zinc-800 text-white">
                  Project
                </option>
              </select>
              <ChevronDown className="absolute right-3 top-3 w-4 h-4 text-zinc-500 pointer-events-none group-hover:text-white transition-colors" />
            </div>

            {/* Right: Duration Buttons */}
            <div className="flex gap-2">
              {TIMER_DURATIONS.map(dur => (
                <button
                  key={dur.label}
                  onClick={() => handleDurationChange(dur.minutes)}
                  disabled={isActive}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                    totalDuration === dur.minutes * 60
                      ? 'bg-white text-black border-white shadow-[0_0_10px_rgba(255,255,255,0.3)]'
                      : 'bg-black text-zinc-500 border-zinc-800 hover:text-white hover:border-zinc-600'
                  } ${isActive ? 'opacity-30 cursor-not-allowed' : ''}`}
                >
                  {dur.label}
                </button>
              ))}
            </div>
          </div>

          {/* THE CLOCK - Adjusted Size */}
          <div className="relative z-10 text-center flex items-center justify-center gap-12 mt-8">
            <div
              className={`text-[12vh] font-black font-mono tracking-tighter tabular-nums transition-colors duration-500 leading-none select-none ${
                isActive ? 'text-white drop-shadow-[0_0_40px_rgba(255,100,0,0.3)]' : 'text-zinc-800'
              }`}
            >
              {formatTime(timeLeft)}
            </div>

            {/* Play Button Inline */}
            <div className="flex flex-col gap-4">
              <button
                onClick={isActive ? handlePause : handleStart}
                className={`w-24 h-24 rounded-[2rem] flex items-center justify-center transition-all shadow-xl border-2 ${
                  isActive
                    ? 'bg-zinc-800 border-orange-500/50 text-orange-500 shadow-[0_0_30px_rgba(234,88,12,0.15)]'
                    : 'bg-zinc-800 border-zinc-600 text-white hover:scale-105 hover:shadow-[0_0_30px_rgba(255,255,255,0.2)] hover:bg-zinc-700'
                }`}
              >
                {isActive ? (
                  <Pause className="fill-current w-10 h-10" />
                ) : (
                  <Play className="fill-current w-10 h-10 ml-1" />
                )}
              </button>

              {!isActive && (
                <div className="flex gap-2 justify-center">
                  {timeLeft !== totalDuration && (
                    <button
                      onClick={() => setIsEnding(true)}
                      className="w-11 h-11 rounded-xl bg-red-950/20 border border-red-900/50 text-red-500 flex items-center justify-center hover:bg-red-900/40 hover:text-white transition-all"
                    >
                      <StopCircle className="w-5 h-5" />
                    </button>
                  )}
                  <button
                    onClick={handleReset}
                    className="w-11 h-11 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-zinc-500 flex items-center justify-center hover:text-white hover:border-white/30 transition-all"
                  >
                    <RotateCcw className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RECENT ACTIVITY SECTION - Bottom Strip */}
        <div className="h-48 shrink-0 flex flex-col gap-3">
          <div className="flex items-center gap-2 px-2">
            <History className="w-4 h-4 text-zinc-500" />
            <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-widest">
              Recent Sessions
            </h3>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide h-full">
            {recentSessions && recentSessions.length > 0 ? (
              recentSessions.slice(0, 10).map((s: any) => (
                <div
                  key={s.id}
                  className="min-w-[280px] w-[280px] bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-2xl flex flex-col justify-between hover:border-white/20 transition-all group shadow-sm"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-white font-black text-xl mb-2 tracking-tight group-hover:text-orange-500 transition-colors">
                        {s.category}
                      </div>
                      <div className="text-xs text-zinc-500 font-mono">
                        {s.completedAt?.toDate
                          ? s.completedAt.toDate().toLocaleDateString()
                          : 'Today'}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-end border-t border-zinc-800/50 pt-3 mt-2">
                    <div className="text-3xl font-mono font-black text-zinc-700 group-hover:text-white transition-colors">
                      {Math.floor(s.duration / 60)}
                      <span className="text-base text-zinc-600">m</span>
                    </div>
                    {s.reason ? (
                      <div className="text-xs text-zinc-500 italic max-w-[100px] truncate">
                        {s.reason}
                      </div>
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-green-900" />
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="w-full h-full flex items-center justify-center border-2 border-dashed border-zinc-900 rounded-2xl text-zinc-600 bg-zinc-950/50">
                No sessions recorded yet. Start the timer above!
              </div>
            )}
          </div>
        </div>
      </div>

      {/* END SESSION MODAL */}
      {isEnding && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-xl w-full max-w-md p-6 shadow-2xl animate-in zoom-in-95">
            <h3 className="text-2xl md:text-3xl font-black text-white mb-2">End Session Early?</h3>
            <p className="text-zinc-400 text-sm md:text-base mb-4">
              Enter a reason to save this partial session.
            </p>
            <input
              autoFocus
              className="w-full bg-white/10 backdrop-blur-md border border-white/20 rounded-lg p-3 text-white focus:border-red-500 focus:outline-none mb-4 placeholder:text-white/50"
              placeholder="e.g. Completed the task early..."
              value={endReason}
              onChange={e => setEndReason(e.target.value)}
            />
            <div className="flex gap-2">
              <button
                onClick={handleEndEarly}
                className="flex-1 bg-red-600 text-white font-bold py-2.5 rounded-lg hover:bg-red-500"
              >
                End & Save
              </button>
              <button
                onClick={() => setIsEnding(false)}
                className="px-4 text-zinc-500 font-bold hover:text-white"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ... (TaskBoardView, LeaderboardView, Modals remain mostly the same but ensure they fit in the container)
// We just need to ensure the other views are wrapped to fit the layout if they were not already.
// TaskBoardView Example Fix for new Container:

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

  // DnD handlers remain same
  const handleDragStart = (e: React.DragEvent, taskId: string) =>
    e.dataTransfer.setData('taskId', taskId);
  const handleDrop = (e: React.DragEvent, statusId: string) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) onUpdate(taskId, statusId);
  };
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();

  return (
    <div className="h-full flex flex-col p-4 scrollbar-hide">
      {/* Header matched to screenshot */}
      <div className="flex justify-between items-start mb-6 shrink-0 mt-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-white mb-1">Task Board</h2>
          <p className="text-zinc-400 text-xs md:text-sm">
            Drag and drop tasks between columns to update their status
          </p>
        </div>
        <button
          onClick={() => setIsCreating(true)}
          className="bg-white/10 backdrop-blur-md hover:bg-white/15 text-white border border-white/20 px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-3 transition-all shadow-lg"
        >
          <Plus className="w-5 h-5" /> New Task
        </button>
      </div>

      {/* Full Height Column Container */}
      <div className="flex-1 flex gap-4 min-w-0 min-h-0 overflow-hidden pb-2">
        {TASK_COLUMNS.map(col => {
          const colTasks = tasks.filter((t: any) => t.status === col.id);
          // Map color names to specific tailwind classes for text/border
          const colorMap: any = {
            purple: 'text-purple-500 border-purple-900/30',
            orange: 'text-orange-500 border-orange-900/30',
            zinc: 'text-zinc-400 border-zinc-800',
            green: 'text-green-500 border-green-900/30',
          };
          const colorClass = colorMap[col.color];

          return (
            <div
              key={col.id}
              className="flex-1 flex flex-col h-full bg-white/5 backdrop-blur-md rounded-xl border border-white/10 min-w-[240px]"
              onDrop={e => handleDrop(e, col.id)}
              onDragOver={handleDragOver}
            >
              {/* Column Header */}
              <div className="p-4 flex justify-between items-center shrink-0">
                <span
                  className={`text-[10px] font-black uppercase tracking-[0.2em] ${colorClass.split(' ')[0]}`}
                >
                  {col.label}
                </span>
                <span className="bg-white/10 backdrop-blur-md text-zinc-300 text-[10px] px-2 py-0.5 rounded font-mono font-bold">
                  {colTasks.length}
                </span>
              </div>

              {/* Column Body - Dashed border logic from screenshot */}
              <div className="flex-1 p-2 overflow-y-auto scrollbar-hide relative mx-2 mb-2 rounded-lg border-2 border-dashed border-zinc-900 bg-zinc-950/30">
                {colTasks.length === 0 && (
                  <div className="absolute inset-0 flex items-center justify-center text-zinc-800 text-xs font-medium pointer-events-none">
                    Drop tasks here
                  </div>
                )}
                <div className="space-y-3 relative z-10">
                  {colTasks.map((task: any) => (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={e => handleDragStart(e, task.id)}
                      onClick={() => setViewingTask(task)}
                      className="group p-3 bg-white/5 backdrop-blur-md border border-white/10 rounded-lg cursor-grab active:cursor-grabbing hover:border-white/20 transition-all hover:shadow-lg hover:-translate-y-1"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[9px] font-bold text-zinc-600 uppercase border border-zinc-800 px-1.5 rounded bg-black">
                          {task.category}
                        </span>
                      </div>
                      <p className="text-sm text-zinc-200 font-medium leading-relaxed mb-2 line-clamp-2">
                        {task.title}
                      </p>
                      {task.subtasks && task.subtasks.length > 0 && (
                        <div className="flex items-center gap-2">
                          <div className="h-1 flex-1 bg-zinc-900 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-zinc-600 group-hover:bg-orange-500 transition-colors"
                              style={{
                                width: `${(task.subtasks.filter((s: any) => s.completed).length / task.subtasks.length) * 100}%`,
                              }}
                            ></div>
                          </div>
                          <span className="text-[9px] text-zinc-600 font-mono">
                            {task.subtasks.filter((s: any) => s.completed).length}/
                            {task.subtasks.length}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* --- MODALS --- */}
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
            showToast('Task Deleted', 'error');
          }}
          onToggleSubtask={onToggleSubtask}
        />
      )}
    </div>
  );
}

// SocketOverflowView and LeaderboardView can use standard container
function SocketOverflowView({
  user,
  requests,
  onPost,
  onResolve,
  onReply,
  onAccept,
  showToast,
}: any) {
  const [isPosting, setIsPosting] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<HelpRequest | null>(null);
  const [newPost, setNewPost] = useState({ title: '', description: '' });

  // --- SEPARATE THE DATA ---
  const myQuestions = requests.filter((r: any) => r.userId === user.uid);
  const communityQuestions = requests.filter((r: any) => r.userId !== user.uid);

  // Check daily question limit
  const checkDailyLimit = () => {
    const today = new Date().toDateString();
    const userRequests = requests.filter(
      (req: HelpRequest) =>
        req.userId === user.uid && req.createdAt?.toDate?.().toDateString() === today
    );
    return userRequests.length < 3;
  };

  const handlePost = async () => {
    if (!newPost.title || !newPost.description) {
      showToast('Please fill in both title and description', 'error');
      return;
    }

    if (!checkDailyLimit()) {
      showToast(
        'Daily limit reached: You can only ask 3 questions per day. Try again tomorrow!',
        'error'
      );
      return;
    }

    try {
      await onPost(user.uid, user.displayName, newPost.title, newPost.description);
      setIsPosting(false);
      setNewPost({ title: '', description: '' });
      showToast('Question Posted!');
    } catch (e: any) {
      console.error('Post error:', e);
      showToast(e.message || 'Failed to post', 'error');
    }
  };

  // --- HELPER COMPONENT FOR RENDERING A CARD ---
  const RequestCard = ({ req, isMine }: { req: any; isMine: boolean }) => (
    <div
      onClick={() => setSelectedRequest(req)}
      className={`group backdrop-blur-md border p-6 rounded-xl transition-all cursor-pointer relative ${
        isMine
          ? 'bg-orange-950/10 border-orange-500/20 hover:border-orange-500/40 hover:bg-orange-950/20'
          : 'bg-white/5 border-white/10 hover:border-white/20'
      }`}
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <span
            className={`text-xs md:text-sm font-black px-3 py-1 rounded-lg border ${
              isMine
                ? 'text-orange-400 bg-orange-950/40 border-orange-500/30'
                : 'text-zinc-400 bg-zinc-900 border-zinc-700'
            }`}
          >
            {isMine ? 'YOU' : req.username}
          </span>
          <span className="text-xs md:text-sm text-zinc-500">
            {new Date(req.createdAt?.seconds * 1000).toLocaleDateString()}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-zinc-400 text-sm md:text-base font-bold flex items-center gap-1">
            <MessageSquare className="w-4 h-4" /> {req.replies?.length || 0}
          </span>
          {req.status === 'resolved' && <CheckCircle2 className="w-4 h-4 text-green-500" />}
          {req.status !== 'resolved' && isMine && (
            <button
              onClick={e => {
                e.stopPropagation();
                onResolve(req.id);
                showToast('Question marked as resolved');
              }}
              className="text-xs md:text-sm bg-green-900/20 text-green-500 px-2 py-1 rounded border border-green-900/30 hover:bg-green-900/40 transition-colors z-20"
            >
              Resolve
            </button>
          )}
        </div>
      </div>
      <h4
        className={`text-xl md:text-2xl font-black transition-colors mb-3 ${
          isMine
            ? 'text-orange-100 group-hover:text-orange-400'
            : 'text-white group-hover:text-blue-400'
        }`}
      >
        {req.title}
      </h4>
      <p className="text-sm md:text-base text-zinc-400 line-clamp-2 leading-relaxed">
        {req.description}
      </p>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto h-full overflow-y-auto scrollbar-hide p-6 mt-8">
      {/* Banner */}
      <div className="bg-white/5 backdrop-blur-2xl border border-white/10 p-6 rounded-2xl mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h3 className="text-2xl md:text-3xl font-black text-white flex items-center gap-3">
            <Zap className="w-6 h-6 text-orange-500 fill-orange-500" /> Socket Overflow
          </h3>
          <p className="text-zinc-400 text-sm md:text-base mt-2">
            Community debugging. Ask up to 3 questions/day.
          </p>
        </div>
        <button
          onClick={() => {
            if (!checkDailyLimit()) {
              showToast(
                'Daily limit reached: You can only ask 3 questions per day. Try again tomorrow!',
                'error'
              );
              return;
            }
            setIsPosting(!isPosting);
          }}
          className="bg-white text-black font-black uppercase tracking-wider px-6 py-3 rounded-lg text-sm md:text-base hover:scale-105 transition-transform shadow-lg"
        >
          {isPosting ? 'Cancel' : 'Ask Question'}
        </button>
      </div>

      {isPosting && (
        <div className="bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-xl mb-8 animate-in slide-in-from-top-4">
          <input
            className="w-full bg-white/10 backdrop-blur-md border border-white/20 rounded p-4 text-white mb-3 focus:border-orange-500 outline-none font-bold placeholder:text-white/50"
            placeholder="Question Title"
            value={newPost.title}
            onChange={e => setNewPost({ ...newPost, title: e.target.value })}
          />
          <MarkdownInput
            value={newPost.description}
            onChange={value => setNewPost({ ...newPost, description: value })}
            placeholder="Describe your problem... (Markdown supported)"
            rows={6}
            className="mb-6"
            previewPosition="bottom"
            showPreview={true}
          />
          <div className="mt-4">
            <button
              onClick={handlePost}
              className="bg-orange-600 text-white font-black px-8 py-3 rounded-lg hover:bg-orange-500 w-full text-sm md:text-base transition-colors"
            >
              POST TO COMMUNITY
            </button>
          </div>
        </div>
      )}

      {/* --- SECTION 1: MY QUESTIONS --- */}
      {myQuestions.length > 0 && (
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-4 px-2">
            <Activity className="w-4 h-4 text-orange-500" />
            <h3 className="text-sm font-black text-zinc-400 uppercase tracking-widest">
              My Questions
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {myQuestions.map((req: any) => (
              <RequestCard key={req.id} req={req} isMine={true} />
            ))}
          </div>
        </div>
      )}

      {/* --- SECTION 2: COMMUNITY QUESTIONS --- */}
      <div>
        <div className="flex items-center gap-2 mb-4 px-2">
          <LayoutGrid className="w-4 h-4 text-zinc-500" />
          <h3 className="text-sm font-black text-zinc-400 uppercase tracking-widest">
            Community Requests
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-4">
          {communityQuestions.length > 0 ? (
            communityQuestions.map((req: any) => (
              <RequestCard key={req.id} req={req} isMine={false} />
            ))
          ) : (
            <div className="text-center py-12 md:py-16 bg-white/5 border border-white/10 rounded-xl">
              <p className="text-zinc-500 italic text-sm md:text-base">
                No active community questions right now.
              </p>
            </div>
          )}
        </div>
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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getLeaderboard().then(data => {
      setLeaders(data);
      setLoading(false);
    });
  }, []);

  if (loading)
    return (
      <div className="h-full flex flex-col items-center justify-center bg-black text-zinc-500 font-mono">
        <Loader2 className="w-12 h-12 animate-spin mb-6 text-orange-500" />
        <span className="animate-pulse text-xl font-bold tracking-wider">LOADING RANKINGS...</span>
      </div>
    );

  const top3 = leaders.slice(0, 3);

  return (
    <div className="h-full overflow-y-auto scrollbar-hide p-4 flex flex-col items-center mt-8">
      <div className="w-full max-w-5xl mt-6">
        {/* Header */}
        <div className="text-center mb-12">
          <Trophy className="w-8 h-8 text-blue-500 mx-auto mb-2" />
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-white mb-2">
            Helper Quality
          </h2>
          <p className="text-zinc-400 text-sm md:text-base">Ranked by reputation score</p>
        </div>

        {/* BLUE PODIUM (Rank 2, 1, 3) */}
        <div className="flex justify-center items-end gap-4 md:gap-6 mb-16 h-auto">
          {/* RANK 2 (Left) */}
          {leaders[1] && (
            <div className="flex flex-col items-center w-36 md:w-40 group">
              <div className="mb-6 flex flex-col items-center">
                <div className="w-14 h-14 rounded-full bg-blue-600 flex items-center justify-center text-base md:text-lg font-bold text-white mb-3 shadow-lg shadow-blue-500/20 border-2 border-black">
                  {leaders[1].displayName === 'Anonymous' ? 'U' : leaders[1].displayName[0]}
                </div>
                <span className="text-base md:text-lg text-blue-300 font-black truncate max-w-full">
                  {leaders[1].displayName === 'Anonymous'
                    ? `User ${leaders[1].userId.slice(-6)}`
                    : leaders[1].displayName}
                </span>
                <span className="text-sm md:text-base bg-blue-900/50 text-white px-3 py-2 rounded-full border border-blue-500/30 mt-2 font-bold">
                  {leaders[1].xp} XP
                </span>
              </div>
              {/* Bar */}
              <div className="w-full h-40 bg-gradient-to-b from-blue-500 to-blue-700 rounded-t-lg relative flex items-center justify-center shadow-lg shadow-blue-600/20">
                <span className="text-6xl md:text-7xl font-black text-white drop-shadow-md">2</span>
              </div>
            </div>
          )}
          {/* RANK 1 (Center) */}
          {leaders[0] && (
            <div className="flex flex-col items-center w-44 md:w-48 group z-10">
              <div className="mb-6 flex flex-col items-center">
                <Crown className="w-8 h-8 text-yellow-400 mb-3 animate-bounce" />
                <div className="w-20 h-20 rounded-full bg-blue-500 flex items-center justify-center text-2xl md:text-3xl font-bold text-white mb-3 shadow-xl shadow-blue-500/40 border-4 border-black">
                  {leaders[0].displayName === 'Anonymous' ? 'U' : leaders[0].displayName[0]}
                </div>
                <span className="text-lg md:text-xl text-blue-200 font-black truncate max-w-full">
                  {leaders[0].displayName === 'Anonymous'
                    ? `User ${leaders[0].userId.slice(-6)}`
                    : leaders[0].displayName}
                </span>
                <span className="text-base md:text-lg bg-blue-500 text-white px-4 py-2 rounded-full font-black mt-2 shadow-lg shadow-blue-500/40">
                  {leaders[0].xp} XP
                </span>
              </div>
              {/* Bar */}
              <div className="w-full h-56 bg-gradient-to-b from-blue-400 to-blue-600 rounded-t-lg relative flex items-center justify-center shadow-xl shadow-blue-600/30">
                <span className="text-7xl md:text-8xl font-black text-white drop-shadow-md">1</span>
              </div>
            </div>
          )}
          {/* RANK 3 (Right) */}
          {leaders[2] && (
            <div className="flex flex-col items-center w-32 group">
              <div className="mb-4 flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-blue-700 flex items-center justify-center text-sm font-bold text-white mb-2 shadow-lg shadow-blue-500/20 border-2 border-black">
                  {leaders[2].displayName === 'Anonymous' ? 'U' : leaders[2].displayName[0]}
                </div>
                <span className="text-[10px] text-blue-300 font-bold truncate max-w-full">
                  {leaders[2].displayName === 'Anonymous'
                    ? `User ${leaders[2].userId.slice(-6)}`
                    : leaders[2].displayName}
                </span>
                <span className="text-[9px] bg-blue-900/50 text-white px-2 py-0.5 rounded-full border border-blue-500/30 mt-1">
                  {leaders[2].xp} XP
                </span>
              </div>
              {/* Bar */}
              <div className="w-full h-24 bg-gradient-to-b from-blue-600 to-blue-800 rounded-t-lg relative flex items-center justify-center shadow-lg shadow-blue-600/20">
                <span className="text-4xl font-black text-white drop-shadow-md">3</span>
              </div>
            </div>
          )}
        </div>

        {/* LIST 4-10 (Full Width) */}
        <div className="w-full space-y-2 pb-8">
          {leaders.slice(3).map((l, idx) => (
            <div
              key={l.userId}
              className="flex items-center justify-between p-4 bg-[#09090b] border border-zinc-800 rounded-xl hover:border-zinc-700 transition-colors w-full group"
            >
              <div className="flex items-center gap-6">
                <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-sm font-bold text-zinc-500 border border-zinc-700">
                  {l.rank}
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-blue-900/20 text-blue-400 flex items-center justify-center text-sm font-bold border border-blue-900/50">
                    {l.displayName === 'Anonymous' ? 'U' : l.displayName[0]}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-zinc-200 font-bold text-sm group-hover:text-blue-400 transition-colors">
                      {l.displayName === 'Anonymous' ? `User ${l.userId.slice(-6)}` : l.displayName}
                    </span>
                    <span className="text-[10px] text-zinc-600">4 helps • 2 excellent</span>
                  </div>
                </div>
              </div>
              <span className="text-zinc-400 text-xs font-bold bg-black border border-zinc-800 px-3 py-1.5 rounded">
                {l.xp} XP
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ... Modals (CreateTaskModal, ViewTaskModal, QuestionDetailModal) are standard modals, ensure z-index is > 50
function CreateTaskModal({ user, onClose, onAdd }: any) {
  // ... state ...
  const [data, setData] = useState({
    title: '',
    description: '',
    category: 'Coding',
    subtasks: [] as any[],
  });
  const [subtaskInput, setSubtaskInput] = useState('');
  const handleAddSubtask = () => {
    if (!subtaskInput) return;
    setData({
      ...data,
      subtasks: [
        ...data.subtasks,
        { id: Date.now().toString(), title: subtaskInput, completed: false },
      ],
    });
    setSubtaskInput('');
  };
  const handleRemoveSubtask = (id: string) =>
    setData({ ...data, subtasks: data.subtasks.filter(s => s.id !== id) });

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-in fade-in">
      {/* Content same as before */}
      <div className="bg-[#09090b] border border-zinc-800 rounded-2xl w-full max-w-lg p-8 shadow-2xl">
        <h3 className="text-white font-black text-2xl mb-6">NEW OBJECTIVE</h3>
        <input
          autoFocus
          className="w-full bg-black border border-zinc-800 rounded p-4 text-white mb-4 focus:border-white outline-none"
          placeholder="Task Title"
          value={data.title}
          onChange={e => setData({ ...data, title: e.target.value })}
        />
        <div className="mb-6">
          <div className="flex gap-2 mb-2">
            <input
              className="flex-1 bg-black border border-zinc-800 rounded p-3 text-white text-sm focus:border-white outline-none"
              placeholder="Add subtask..."
              value={subtaskInput}
              onChange={e => setSubtaskInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddSubtask()}
            />
            <button
              onClick={handleAddSubtask}
              className="bg-zinc-800 text-white px-4 rounded hover:bg-zinc-700"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-2">
            {data.subtasks.map(s => (
              <div
                key={s.id}
                className="flex justify-between items-center text-zinc-400 text-xs px-3 py-2 bg-zinc-900 rounded border border-zinc-800"
              >
                <span>{s.title}</span>
                <button onClick={() => handleRemoveSubtask(s.id)}>
                  <X className="w-3 h-3 hover:text-red-500" />
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => {
              onAdd(user.uid, data);
              onClose();
            }}
            className="flex-1 bg-white text-black font-bold py-3 rounded hover:bg-zinc-200"
          >
            INITIATE TASK
          </button>
          <button onClick={onClose} className="px-6 text-zinc-500 font-bold hover:text-white">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// ... Repeat for other modals with z-[60]
function ViewTaskModal({ task, onClose, onUpdate, onDelete, onToggleSubtask }: any) {
  const currentStatusLabel = TASK_COLUMNS.find(c => c.id === task.status)?.label;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-in fade-in">
      {/* Content same as before */}
      <div className="bg-[#09090b] border border-zinc-800 rounded-2xl w-full max-w-lg p-8 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-zinc-600 hover:text-white">
          <X className="w-6 h-6" />
        </button>
        <h3 className="text-white font-black text-2xl mb-2">{task.title}</h3>
        <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-6 block">
          Status: {currentStatusLabel}
        </span>
        <div className="flex flex-wrap gap-2 mb-8">
          {TASK_COLUMNS.filter(c => c.id !== task.status).map(col => (
            <button
              key={col.id}
              onClick={() => {
                onUpdate(task.id, col.id);
                onClose();
              }}
              className="text-[10px] font-bold uppercase bg-zinc-900 border border-zinc-800 text-zinc-400 px-3 py-2 rounded hover:text-white hover:border-zinc-600 transition-colors"
            >
              Move to {col.label}
            </button>
          ))}
        </div>
        {task.subtasks && (
          <div className="space-y-3 mb-8">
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
                className="flex items-center gap-3 cursor-pointer p-3 bg-zinc-900/50 rounded-lg hover:bg-zinc-900 border border-transparent hover:border-zinc-800 transition-all"
              >
                <div
                  className={`w-5 h-5 rounded border flex items-center justify-center ${s.completed ? 'bg-green-500 border-green-500' : 'border-zinc-600'}`}
                >
                  {s.completed && <CheckSquare className="w-3 h-3 text-black" />}
                </div>
                <span
                  className={`text-sm ${s.completed ? 'text-zinc-500 line-through' : 'text-zinc-300'}`}
                >
                  {s.title}
                </span>
              </div>
            ))}
          </div>
        )}
        <button
          onClick={() => {
            onDelete(task.id);
            onClose();
          }}
          className="w-full py-3 text-red-500 text-sm font-bold bg-red-950/20 border border-red-900/50 rounded hover:bg-red-900/30 transition-colors flex items-center justify-center gap-2"
        >
          <Trash2 className="w-4 h-4" /> TERMINATE TASK
        </button>
      </div>
    </div>
  );
}

function QuestionDetailModal({
  request,
  user,
  onClose,
  onReply,
  onAccept,
  onResolve,
  showToast,
}: any) {
  const [viewMode, setViewMode] = useState<'read' | 'reply'>('read');
  const [replyText, setReplyText] = useState('');
  const handleSendReply = async () => {
    if (!replyText.trim()) return;
    await onReply(request.id, user.uid, user.displayName || 'User', replyText);
    showToast('Reply sent!');
    onClose();
  };
  const handleAccept = async (solverId: string, idx: number) => {
    if (confirm('Accept this answer? The solver will earn 10 XP.')) {
      try {
        await onAccept(request.id, solverId, idx, request.replies);
        showToast('Answer Accepted!', 'success');
        onClose();
      } catch (e) {
        showToast('Failed to award XP', 'error');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-in fade-in">
      {/* Content same as before */}
      <div className="bg-[#09090b] border border-zinc-800 rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl">
        <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/50 rounded-t-2xl">
          <h2 className="text-xl font-bold text-white max-w-lg truncate">{request.title}</h2>
          <button onClick={onClose}>
            <X className="text-zinc-500 hover:text-white" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto scrollbar-hide p-8">
          {viewMode === 'read' ? (
            <>
              <div className="mb-10 text-zinc-300 leading-relaxed">
                <MarkdownRenderer content={request.description} />
              </div>
              <div className="border-t border-zinc-800 pt-6">
                <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-6">
                  Community Answers
                </h3>
                <div className="space-y-6">
                  {request.replies?.map((reply: any, idx: number) => (
                    <div
                      key={idx}
                      className={`p-6 rounded-xl border ${reply.isAccepted ? 'bg-green-950/20 border-green-900/50' : 'bg-zinc-900/30 border-zinc-800'}`}
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-orange-500 text-sm">
                            {reply.username}
                          </span>
                          {reply.isAccepted && (
                            <span className="text-[10px] font-bold text-green-500 bg-green-900/20 px-2 py-0.5 rounded">
                              ACCEPTED SOLUTION
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-zinc-600">
                          {new Date(reply.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <MarkdownRenderer content={reply.text} />
                      {user.uid === request.userId && request.status !== 'resolved' && (
                        <button
                          onClick={() => handleAccept(reply.userId || user.uid, idx)}
                          className="mt-4 text-xs font-bold text-green-400 hover:text-green-300 flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3 h-3" /> Accept & Award XP
                        </button>
                      )}
                    </div>
                  ))}
                  {(!request.replies || request.replies.length === 0) && (
                    <p className="text-zinc-600 italic text-sm">No answers yet.</p>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col">
              <MarkdownInput
                value={replyText}
                onChange={setReplyText}
                placeholder="Type your solution..."
                rows={8}
                className="flex-1"
                previewPosition="bottom"
                showPreview={true}
              />
            </div>
          )}
        </div>
        <div className="p-6 border-t border-zinc-800 bg-zinc-900/50 rounded-b-2xl flex justify-end gap-3">
          {viewMode === 'read' ? (
            <button
              onClick={() => setViewMode('reply')}
              className="bg-white text-black font-bold px-6 py-2 rounded hover:bg-zinc-200"
            >
              Reply to Thread
            </button>
          ) : (
            <>
              <button
                onClick={() => setViewMode('read')}
                className="text-zinc-500 font-bold px-4 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleSendReply}
                className="bg-orange-600 text-white font-bold px-6 py-2 rounded hover:bg-orange-500"
              >
                Post Reply
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
