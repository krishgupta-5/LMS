'use client';

import { useState, useEffect } from 'react';
import AppShell from '@/components/ui/AppShell';
import { useAuthGuard } from '@/lib/useAuthGuard';
import {
<<<<<<< HEAD
    subscribeToTasks, addTask, updateTaskStatus, deleteTask, toggleSubtask,
    saveSession, subscribeToRecentSessions, saveTimerState, getTimerState, clearTimerState,
    subscribeToHelpRequests, postHelpRequest, resolveHelpRequest, updatePresence, subscribeToOnlineUsers, addReply, acceptSolution, getLeaderboard,
    ArenaTask, HelpRequest, LeaderboardUser
} from "@/services/timeArena.service";
import {
    Clock, CheckSquare, Trophy, AlertCircle, Zap,
    Play, Pause, RotateCcw, Plus, X,
    Trash2, Loader2, StopCircle, CheckCircle2, AlertTriangle, MessageSquare, Image as ImageIcon, Link as LinkIcon, Bold, Crown
} from "lucide-react";

// --- CONSTANTS ---
const VIEWS = { TIMER: 'timer', TASKS: 'tasks', LEADERBOARD: 'leaderboard', SOCKET: 'socket' };
=======
  subscribeToTasks,
  addTask,
  updateTaskStatus,
  deleteTask,
  toggleSubtask,
  saveSession,
  subscribeToRecentSessions,
  subscribeToHelpRequests,
  postHelpRequest,
  resolveHelpRequest,
  ArenaTask,
  HelpRequest,
} from '@/services/timeArena.service';
import {
  Clock,
  CheckSquare,
  Trophy,
  AlertCircle,
  Zap,
  Play,
  Pause,
  RotateCcw,
  Plus,
  X,
  Terminal,
  Calendar,
  Type,
  List,
  Trash2,
  ArrowRight,
} from 'lucide-react';

// --- CONSTANTS ---
const VIEWS = {
  TIMER: 'timer',
  TASKS: 'tasks',
  LEADERBOARD: 'leaderboard',
  SOCKET: 'socket',
};
>>>>>>> c1769da4cf481c51cda67e273e9cfb3d9f5d19f8

const TASK_COLUMNS = [
  { id: 'personal', label: 'Personal Task', color: 'purple' },
  { id: 'in-progress', label: 'In Progress', color: 'orange' },
  { id: 'later', label: 'Will See Later', color: 'zinc' },
  { id: 'done', label: 'Done', color: 'green' },
];

const TIMER_DURATIONS = [
    { label: '20m', minutes: 20 },
    { label: '40m', minutes: 40 },
    { label: '60m', minutes: 60 },
    { label: '1h 30m', minutes: 90 },
    { label: '2h', minutes: 120 },
    { label: '3h', minutes: 180 },
];

const MarkdownText = ({ text }: { text: string }) => {
    if (!text) return null;
    const parseMarkdown = (input: string) => {
        let output = input
            .replace(/\!\[(.*?)\]\((.*?)\)/g, '<br/><img src="$2" alt="$1" class="max-w-full h-auto rounded-lg my-2 border border-zinc-700" /><br/>')
            .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" class="text-blue-400 hover:underline">$1</a>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br/>');
        return { __html: output };
    };
    return <div className="text-zinc-300 text-sm leading-relaxed" dangerouslySetInnerHTML={parseMarkdown(text)} />;
};

export default function TimeArenaPage() {
  const user = useAuthGuard();
  const [currentView, setCurrentView] = useState(VIEWS.TIMER);

  // Data State
  const [tasks, setTasks] = useState<ArenaTask[]>([]);
  const [helpRequests, setHelpRequests] = useState<HelpRequest[]>([]);
  const [recentSessions, setRecentSessions] = useState<any[]>([]);

<<<<<<< HEAD
    // Lifted Timer State
    const [isTimerActive, setIsTimerActive] = useState(false);
    const [timerCategory, setTimerCategory] = useState("Coding");

    // Presence State
    const [onlineData, setOnlineData] = useState<{ count: number, breakdown: Record<string, number> }>({ count: 0, breakdown: {} });

    const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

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

        const sendHeartbeat = () => { updatePresence(user.uid, user.displayName || 'User', isTimerActive, timerCategory); };
        sendHeartbeat();
        const heartbeatInterval = setInterval(sendHeartbeat, 2 * 60 * 1000);

        return () => { unsubTasks(); unsubHelp(); unsubSessions(); unsubOnline(); clearInterval(heartbeatInterval); };
    }, [user, isTimerActive, timerCategory]);

    if (!user) return <AppShell><div className="h-screen flex items-center justify-center bg-black text-zinc-500"><Loader2 className="w-6 h-6 animate-spin mr-2" /> Loading Arena...</div></AppShell>;

    const renderContent = () => {
        switch (currentView) {
            case VIEWS.TIMER: return <TimerView user={user} recentSessions={recentSessions} showToast={showToast} isActive={isTimerActive} setIsActive={setIsTimerActive} category={timerCategory} setCategory={setTimerCategory} />;
            case VIEWS.TASKS: return <TaskBoardView user={user} tasks={tasks} onAdd={addTask} onUpdate={updateTaskStatus} onDelete={deleteTask} onToggleSubtask={toggleSubtask} showToast={showToast} />;
            // ✅ PASSED onAccept PROP HERE
            case VIEWS.SOCKET: return <SocketOverflowView user={user} requests={helpRequests} onPost={postHelpRequest} onResolve={resolveHelpRequest} onReply={addReply} onAccept={acceptSolution} showToast={showToast} />;
            case VIEWS.LEADERBOARD: return <LeaderboardView />;
            default: return <TimerView user={user} recentSessions={recentSessions} showToast={showToast} isActive={isTimerActive} setIsActive={setIsTimerActive} category={timerCategory} setCategory={setTimerCategory} />;
        }
=======
  // Subscriptions
  useEffect(() => {
    if (!user) return;
    const unsubTasks = subscribeToTasks(user.uid, setTasks);
    const unsubHelp = subscribeToHelpRequests(setHelpRequests);
    const unsubSessions = subscribeToRecentSessions(user.uid, setRecentSessions);

    return () => {
      unsubTasks();
      unsubHelp();
      unsubSessions();
>>>>>>> c1769da4cf481c51cda67e273e9cfb3d9f5d19f8
    };
  }, [user]);

<<<<<<< HEAD
    return (
        <AppShell>
            <div className="flex h-[calc(100vh-64px)] bg-black text-zinc-300 overflow-hidden font-sans relative">
                <aside className="w-64 bg-[#050505] border-r border-zinc-900 flex flex-col shrink-0 hidden md:flex">
                    <div className="p-6">
                        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2"><Clock className="w-6 h-6 text-white" />Time<span className="text-zinc-500">Arena</span></h1>
                        <div className="mt-2 text-xs text-zinc-600 font-mono">@{user.email?.split('@')[0] || 'User'}</div>
                    </div>
                    <nav className="flex-1 px-3 space-y-1">
                        <SidebarItem active={currentView === VIEWS.TIMER} onClick={() => setCurrentView(VIEWS.TIMER)} icon={Clock} label="Timer" />
                        <SidebarItem active={currentView === VIEWS.TASKS} onClick={() => setCurrentView(VIEWS.TASKS)} icon={CheckSquare} label="Tasks" />
                        <SidebarItem active={currentView === VIEWS.LEADERBOARD} onClick={() => setCurrentView(VIEWS.LEADERBOARD)} icon={Trophy} label="Leaderboard" />
                        <SidebarItem active={currentView === VIEWS.SOCKET} onClick={() => setCurrentView(VIEWS.SOCKET)} icon={AlertCircle} label="Socket Overflow" />
                    </nav>
                </aside>
                <main className="flex-1 overflow-y-auto bg-black relative custom-scrollbar">{renderContent()}</main>

                {/* RIGHT SIDEBAR */}
                <aside className="w-80 bg-[#050505] border-l border-zinc-900 flex flex-col shrink-0 hidden lg:flex">
                    <div className="h-14 border-b border-zinc-900 flex items-center justify-between px-5"><span className="text-sm font-bold text-white flex items-center gap-2"><Zap className="w-4 h-4 text-orange-500" /> Activity</span></div>
                    <div className="p-5 space-y-6">
                        <div className="p-4 rounded-xl bg-zinc-900/30 border border-zinc-800 text-center relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-2 h-2 m-2 rounded-full bg-green-500 animate-pulse"></div>
                            <div className="text-3xl font-black text-white mb-1">{onlineData.count}</div>
                            <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Active Timers</p>
                            {onlineData.count > 0 && (<div className="mt-3 pt-3 border-t border-zinc-800 flex flex-wrap justify-center gap-2">{Object.entries(onlineData.breakdown).map(([cat, num]) => (<span key={cat} className="text-[10px] bg-zinc-900 px-2 py-1 rounded-full border border-zinc-800 text-zinc-400"><b className="text-white">{num}</b> {cat}</span>))}</div>)}
                            {onlineData.count === 0 && (<div className="mt-3 text-[10px] text-zinc-600 border-t border-zinc-800 pt-2">No one is grinding right now. Be the first!</div>)}
                        </div>
                        <div>
                            <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3">Community Pulse</h4>
                            <div className="space-y-3">
                                {helpRequests.slice(0, 4).map(req => (
                                    <div key={req.id} className="text-xs group cursor-pointer" onClick={() => setCurrentView(VIEWS.SOCKET)}>
                                        <span className="text-white font-bold group-hover:text-orange-400 transition-colors">{req.username}</span>
                                        <span className="text-zinc-500"> asked: </span>
                                        <span className="text-zinc-400 block truncate mt-0.5 pl-2 border-l-2 border-zinc-800 group-hover:border-orange-500/50 transition-colors">"{req.title}"</span>
                                    </div>
                                ))}
                                {helpRequests.length === 0 && <p className="text-xs text-zinc-600 italic">No recent activity.</p>}
                            </div>
                        </div>
                    </div>
                </aside>
                {toast && (
                    <div className="fixed bottom-6 right-6 z-[100] animate-in slide-in-from-bottom-5 fade-in duration-300">
                        <div className={`flex items-center gap-3 px-6 py-4 rounded-xl border shadow-2xl ${toast.type === 'success' ? 'bg-zinc-900 border-green-500/50 text-white' : 'bg-zinc-900 border-red-500/50 text-white'}`}>
                            {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-green-500" /> : <AlertTriangle className="w-5 h-5 text-red-500" />}
                            <span className="font-bold text-sm">{toast.message}</span>
                        </div>
                    </div>
                )}
=======
  // Main Content Switcher
  const renderContent = () => {
    switch (currentView) {
      case VIEWS.TIMER:
        return (
          <TimerView user={user} onSaveSession={saveSession} recentSessions={recentSessions} />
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
          />
        );
      case VIEWS.SOCKET:
        return (
          <SocketOverflowView
            user={user}
            requests={helpRequests}
            onPost={postHelpRequest}
            onResolve={resolveHelpRequest}
          />
        );
      case VIEWS.LEADERBOARD:
        return <LeaderboardView />;
      default:
        return (
          <TimerView user={user} onSaveSession={saveSession} recentSessions={recentSessions} />
        );
    }
  };

  return (
    <AppShell>
      <div className="flex h-[calc(100vh-64px)] bg-black text-zinc-300 overflow-hidden font-sans">
        {/* === LEFT SIDEBAR === */}
        <aside className="w-64 bg-[#050505] border-r border-zinc-900 flex flex-col shrink-0">
          <div className="p-6">
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <Clock className="w-6 h-6 text-white" />
              Time<span className="text-zinc-500">Arena</span>
            </h1>
            <div className="mt-2 text-xs text-zinc-600 font-mono">
              @{user?.email?.split('@')[0] || 'Guest'}
>>>>>>> c1769da4cf481c51cda67e273e9cfb3d9f5d19f8
            </div>
          </div>

          <nav className="flex-1 px-3 space-y-1">
            <SidebarItem
              active={currentView === VIEWS.TIMER}
              onClick={() => setCurrentView(VIEWS.TIMER)}
              icon={Clock}
              label="Timer"
            />
            <SidebarItem
              active={currentView === VIEWS.TASKS}
              onClick={() => setCurrentView(VIEWS.TASKS)}
              icon={CheckSquare}
              label="Tasks"
            />
            <SidebarItem
              active={currentView === VIEWS.LEADERBOARD}
              onClick={() => setCurrentView(VIEWS.LEADERBOARD)}
              icon={Trophy}
              label="Leaderboard"
            />
            <SidebarItem
              active={currentView === VIEWS.SOCKET}
              onClick={() => setCurrentView(VIEWS.SOCKET)}
              icon={AlertCircle}
              label="Socket Overflow"
            />
          </nav>
        </aside>

        {/* === CENTER CONTENT === */}
        <main className="flex-1 overflow-y-auto bg-black relative custom-scrollbar">
          {renderContent()}
        </main>

        {/* === RIGHT ACTIVITY PANEL === */}
        <aside className="w-80 bg-[#050505] border-l border-zinc-900 flex flex-col shrink-0">
          <div className="h-14 border-b border-zinc-900 flex items-center justify-between px-5">
            <span className="text-sm font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-orange-500" /> Activity
            </span>
          </div>

          <div className="p-5 space-y-6">
            {/* Online Status */}
            <div className="p-4 rounded-xl bg-zinc-900/30 border border-zinc-800 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-white font-bold text-sm">Online Now</span>
              </div>
              <p className="text-xs text-zinc-500">Presence data is synced with your cohort.</p>
            </div>

            {/* Recent Activity Feed */}
            <div>
              <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3">
                Community Pulse
              </h4>
              <div className="space-y-3">
                {helpRequests.slice(0, 4).map(req => (
                  <div key={req.id} className="text-xs">
                    <span className="text-white font-bold">{req.username}</span>
                    <span className="text-zinc-500"> asked: </span>
                    <span className="text-zinc-400 block truncate mt-0.5 pl-2 border-l-2 border-zinc-800">
                      "{req.title}"
                    </span>
                  </div>
                ))}
                {helpRequests.length === 0 && (
                  <p className="text-xs text-zinc-600 italic">No recent activity.</p>
                )}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}

// ----------------------------------------------------------------------
// 3. SOCKET OVERFLOW VIEW (WITH ACCEPT BUTTON FIXED)
// ----------------------------------------------------------------------
function SocketOverflowView({ user, requests, onPost, onResolve, onReply, onAccept, showToast }: any) {
    const [isPosting, setIsPosting] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState<HelpRequest | null>(null);
    const [newPost, setNewPost] = useState({ title: "", description: "" });

<<<<<<< HEAD
    const insertMarkup = (tag: string) => {
        const textarea = document.getElementById('ask-textarea') as HTMLTextAreaElement;
        if (!textarea) return;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const text = newPost.description;
        const insert = tag === 'img' ? '![alt](url)' : tag === 'link' ? '[text](url)' : '**bold**';
        setNewPost({ ...newPost, description: text.substring(0, start) + insert + text.substring(end) });
    };

    const handlePost = async () => {
        if (!newPost.title || !newPost.description) return;
        try {
            await onPost(user.uid, user.displayName, newPost.title, newPost.description);
            setIsPosting(false);
            setNewPost({ title: "", description: "" });
            showToast("Question Posted!");
        } catch (e: any) {
            showToast(e.message || "Failed to post", "error");
        }
    };

    return (
        <div className="p-8 max-w-5xl mx-auto">
            <div className="bg-[#09090b] border border-zinc-800 p-6 rounded-2xl mb-8 flex justify-between items-center">
                <div><h3 className="text-white font-bold flex gap-2"><AlertCircle className="w-5 h-5 text-orange-500" /> Socket Overflow</h3><p className="text-zinc-500 text-xs mt-1">Ask up to 3 questions/day. Unlimited replies.</p></div>
                <button onClick={() => setIsPosting(!isPosting)} className="bg-white text-black font-bold px-4 py-2 rounded text-sm hover:bg-zinc-200 transition-colors">{isPosting ? "Cancel" : "Ask Question"}</button>
            </div>

            {isPosting && (
                <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-xl mb-6 animate-in slide-in-from-top-4">
                    <input className="w-full bg-black border-zinc-800 rounded p-3 text-white mb-3 focus:border-orange-500 outline-none" placeholder="Question Title" value={newPost.title} onChange={e => setNewPost({ ...newPost, title: e.target.value })} />
                    <div className="flex gap-2 mb-2">
                        <button onClick={() => insertMarkup('bold')} className="p-1.5 bg-zinc-800 rounded hover:bg-zinc-700 text-zinc-400" title="Bold"><Bold className="w-4 h-4" /></button>
                        <button onClick={() => insertMarkup('link')} className="p-1.5 bg-zinc-800 rounded hover:bg-zinc-700 text-zinc-400" title="Link"><LinkIcon className="w-4 h-4" /></button>
                        <button onClick={() => insertMarkup('img')} className="p-1.5 bg-zinc-800 rounded hover:bg-zinc-700 text-zinc-400" title="Image"><ImageIcon className="w-4 h-4" /></button>
                    </div>
                    <textarea id="ask-textarea" className="w-full bg-black border-zinc-800 rounded p-3 text-white mb-4 h-32 focus:border-orange-500 outline-none font-mono text-sm" placeholder="Describe your problem... (Markdown supported)" value={newPost.description} onChange={e => setNewPost({ ...newPost, description: e.target.value })} />
                    <button onClick={handlePost} className="bg-orange-600 text-white font-bold px-6 py-2 rounded hover:bg-orange-500">Post Question</button>
                </div>
            )}

            <div className="space-y-4">
                {requests.map((r: any) => (
                    <div key={r.id} onClick={() => setSelectedRequest(r)} className="bg-[#09090b] border border-zinc-800 p-5 rounded-xl hover:border-zinc-600 transition-all cursor-pointer group relative">
                        <div className="flex justify-between items-start">
                            <div>
                                <h4 className="text-lg font-bold text-white group-hover:text-orange-400 transition-colors">{r.title}</h4>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-xs font-bold text-zinc-500 bg-zinc-900 px-2 py-0.5 rounded">{r.username}</span>
                                    <span className="text-xs text-zinc-600">{r.replies?.length || 0} replies</span>
                                </div>
                            </div>
                            {r.status === 'resolved' && <span className="bg-green-500/10 text-green-500 text-[10px] font-bold px-2 py-1 rounded border border-green-500/20">RESOLVED</span>}
                        </div>
                        <p className="text-sm text-zinc-400 mt-3 line-clamp-2">{r.description}</p>
                    </div>
                ))}
            </div>

            {/* --- DETAILED QUESTION POPUP --- */}
            {selectedRequest && (
                <QuestionDetailModal
                    request={selectedRequest}
                    user={user}
                    onClose={() => setSelectedRequest(null)}
                    onReply={onReply}
                    onAccept={onAccept} // ✅ Passed prop correctly
                    onResolve={onResolve}
                    showToast={showToast}
                />
            )}
        </div>
    );
}

// --- QUESTION DETAIL POPUP (Updated) ---
function QuestionDetailModal({ request, user, onClose, onReply, onAccept, onResolve, showToast }: any) {
    const [viewMode, setViewMode] = useState<'read' | 'reply'>('read');
    const [replyText, setReplyText] = useState("");

    const insertReplyMarkup = (tag: string) => {
        const textarea = document.getElementById('reply-textarea') as HTMLTextAreaElement;
        if (!textarea) return;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const text = replyText;
        const insert = tag === 'img' ? '![alt](url)' : tag === 'link' ? '[text](url)' : '**bold**';
        setReplyText(text.substring(0, start) + insert + text.substring(end));
    };

    const handleSendReply = async () => {
        if (!replyText.trim()) return;
        await onReply(request.id, user.displayName || "User", replyText);
        showToast("Reply sent!");
        onClose();
    };

    const handleAccept = async (solverId: string, idx: number) => {
        if (confirm("Accept this answer? The solver will earn 10 XP.")) {
            try {
                await onAccept(request.id, solverId, idx, request.replies);
                showToast("Answer Accepted! XP Awarded.", "success");
                onClose();
            } catch (e) {
                showToast("Failed to award XP", "error");
            }
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-[#09090b] border border-zinc-800 rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl">
                <div className="flex justify-between items-center p-6 border-b border-zinc-800 shrink-0">
                    <div>
                        <h2 className="text-xl font-bold text-white">{request.title}</h2>
                        <div className="flex gap-2 mt-1">
                            <span className="text-xs text-zinc-500">Asked by {request.username}</span>
                            {request.status === 'resolved' && <span className="text-xs text-green-500 font-bold border border-green-500/20 px-1.5 rounded">Resolved</span>}
                        </div>
                    </div>
                    <button onClick={onClose}><X className="text-zinc-500 hover:text-white" /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                    {viewMode === 'read' ? (
                        <>
                            <div className="mb-8"><MarkdownText text={request.description} /></div>
                            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">Replies ({request.replies?.length || 0})</h3>
                            <div className="space-y-4">
                                {request.replies?.map((reply: any, idx: number) => (
                                    <div key={idx} className={`p-4 rounded-xl border ${reply.isAccepted ? 'bg-green-900/10 border-green-500/30' : 'bg-zinc-900/50 border-zinc-800/50'}`}>
                                        <div className="flex justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-bold text-orange-500">{reply.username}</span>
                                                {reply.isAccepted && <span className="flex items-center gap-1 text-[10px] font-bold text-green-500 bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20"><CheckCircle2 className="w-3 h-3" /> Solution</span>}
                                            </div>
                                            <span className="text-[10px] text-zinc-600">{new Date(reply.createdAt).toLocaleDateString()}</span>
                                        </div>
                                        <MarkdownText text={reply.text} />

                                        {/* ✅ ACCEPT BUTTON: Visible for owner when not resolved. Removed `user.uid !== reply.userId` for testing ease. */}
                                        {user.uid === request.userId && request.status !== 'resolved' && (
                                            <div className="mt-3 pt-3 border-t border-zinc-800/50">
                                                <button onClick={() => handleAccept(reply.userId || user.uid, idx)} className="text-xs flex items-center gap-1 text-green-400 hover:text-green-300 transition-colors font-bold bg-green-500/10 px-3 py-1.5 rounded border border-green-500/20">
                                                    <CheckCircle2 className="w-3 h-3" /> Accept & Award 10 XP
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                                {(!request.replies || request.replies.length === 0) && <p className="text-zinc-600 text-sm italic">No replies yet. Be the first!</p>}
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col h-full">
                            <h3 className="text-sm font-bold text-white mb-4">Your Answer</h3>
                            <div className="flex gap-2 mb-2 bg-zinc-900 p-2 rounded-t-lg border border-zinc-800 border-b-0"><button onClick={() => insertReplyMarkup('bold')} className="p-1 hover:bg-zinc-800 rounded text-zinc-400"><Bold className="w-4 h-4" /></button><button onClick={() => insertReplyMarkup('link')} className="p-1 hover:bg-zinc-800 rounded text-zinc-400"><LinkIcon className="w-4 h-4" /></button><button onClick={() => insertReplyMarkup('img')} className="p-1 hover:bg-zinc-800 rounded text-zinc-400"><ImageIcon className="w-4 h-4" /></button></div>
                            <textarea id="reply-textarea" autoFocus className="flex-1 bg-black border border-zinc-800 p-4 text-zinc-300 outline-none rounded-b-lg resize-none font-mono text-sm focus:border-orange-500" placeholder="Type your solution here (Markdown supported)..." value={replyText} onChange={e => setReplyText(e.target.value)} />
                        </div>
                    )}
                </div>

                <div className="p-4 border-t border-zinc-800 bg-zinc-900/30 shrink-0 flex justify-between items-center rounded-b-2xl">
                    {viewMode === 'read' ? (
                        <><div className="flex-1"></div><button onClick={() => setViewMode('reply')} className="bg-white text-black font-bold px-6 py-2 rounded-lg hover:bg-zinc-200 text-sm flex items-center gap-2"><MessageSquare className="w-4 h-4" /> Reply</button></>
                    ) : (
                        <div className="flex gap-3 w-full justify-end"><button onClick={() => setViewMode('read')} className="text-zinc-400 font-bold px-4 py-2 hover:text-white text-sm">Cancel</button><button onClick={handleSendReply} className="bg-orange-600 text-white font-bold px-6 py-2 rounded-lg hover:bg-orange-500 text-sm">Post Reply</button></div>
                    )}
                </div>
            </div>
        </div>
=======
// 1. TASK BOARD VIEW
function TaskBoardView({ user, tasks, onAdd, onUpdate, onDelete, onToggleSubtask }: any) {
  const [isCreating, setIsCreating] = useState(false);
  const [viewingTask, setViewingTask] = useState<ArenaTask | null>(null);

  // Drag and Drop Logic
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDrop = (e: React.DragEvent, statusId: string) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) onUpdate(taskId, statusId);
  };

  const handleDragOver = (e: React.DragEvent) => e.preventDefault();

  return (
    <div className="p-8 h-full flex flex-col">
      <div className="flex justify-between items-end mb-8 shrink-0">
        <div>
          <h2 className="text-3xl font-bold text-white">Task Board</h2>
          <p className="text-zinc-500 text-sm mt-1">Manage your personal and coding tasks.</p>
        </div>
        <button
          onClick={() => setIsCreating(true)}
          className="bg-white text-black hover:bg-zinc-200 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" /> Create Task
        </button>
      </div>

      <div className="flex-1 flex gap-4 overflow-x-auto pb-4 min-h-0">
        {TASK_COLUMNS.map(col => {
          const colTasks = tasks.filter((t: any) => t.status === col.id);
          return (
            <div
              key={col.id}
              className="flex-1 min-w-[280px] flex flex-col bg-[#09090b] border border-zinc-900 rounded-xl overflow-hidden"
              onDrop={e => handleDrop(e, col.id)}
              onDragOver={handleDragOver}
            >
              <div className={`p-4 border-b border-zinc-900 flex justify-between items-center`}>
                <span
                  className={`text-[11px] font-black uppercase tracking-widest text-${col.color === 'zinc' ? 'zinc-400' : col.color + '-500'}`}
                >
                  {col.label}
                </span>
                <span className="bg-zinc-900 text-zinc-500 text-[10px] px-2 py-0.5 rounded-full font-bold">
                  {colTasks.length}
                </span>
              </div>

              <div className="flex-1 p-3 space-y-3 overflow-y-auto custom-scrollbar bg-[#050505]">
                {colTasks.map((task: any) => (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={e => handleDragStart(e, task.id)}
                    onClick={() => setViewingTask(task)} // Open View Modal
                    className="group p-4 bg-zinc-900/40 border border-zinc-800/60 rounded-lg cursor-pointer hover:border-zinc-700 hover:bg-zinc-900 transition-all relative"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded border border-zinc-700">
                        {task.category}
                      </span>
                      {task.dueDate && (
                        <span className="text-[10px] text-zinc-500 flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {task.dueDate}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-zinc-300 font-medium leading-relaxed">
                      {task.title}
                    </p>

                    {/* Subtask Progress Bar */}
                    {task.subtasks?.length > 0 && (
                      <div className="mt-3 pt-2 border-t border-zinc-800/50 flex gap-2">
                        <div className="h-1 flex-1 bg-zinc-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-500"
                            style={{
                              width: `${(task.subtasks.filter((s: any) => s.completed).length / task.subtasks.length) * 100}%`,
                            }}
                          ></div>
                        </div>
                        <span className="text-[10px] text-zinc-500">
                          {task.subtasks.filter((s: any) => s.completed).length}/
                          {task.subtasks.length}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
                {colTasks.length === 0 && (
                  <div className="h-full flex items-center justify-center border-2 border-dashed border-zinc-900/50 rounded-lg m-1">
                    <span className="text-[10px] text-zinc-700 font-medium uppercase">
                      Drop Here
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* MODALS */}
      {isCreating && (
        <CreateTaskModal user={user} onClose={() => setIsCreating(false)} onAdd={onAdd} />
      )}
      {viewingTask && (
        <ViewTaskModal
          task={viewingTask}
          onClose={() => setViewingTask(null)}
          onUpdate={onUpdate}
          onDelete={onDelete}
          onToggleSubtask={onToggleSubtask}
        />
      )}
    </div>
  );
}

// --- CREATE TASK MODAL ---
function CreateTaskModal({ user, onClose, onAdd }: any) {
  const [data, setData] = useState({
    title: '',
    description: '',
    category: 'Coding',
    dueDate: '',
    subtasks: [] as any[],
  });
  const [subtaskInput, setSubtaskInput] = useState('');

  const handleAddSubtask = () => {
    if (!subtaskInput.trim() || data.subtasks.length >= 5) return;
    setData({
      ...data,
      subtasks: [
        ...data.subtasks,
        { id: Date.now().toString(), title: subtaskInput, completed: false },
      ],
    });
    setSubtaskInput('');
  };

  const handleRemoveSubtask = (id: string) => {
    setData({ ...data, subtasks: data.subtasks.filter(s => s.id !== id) });
  };

  const handleSubmit = () => {
    if (!data.title.trim()) return;
    onAdd(user.uid, data);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-[#09090b] border border-zinc-800 rounded-xl w-full max-w-2xl p-6 shadow-2xl animate-in zoom-in-95">
        <h3 className="text-xl font-bold text-white mb-6 border-b border-zinc-800 pb-4">
          Create New Task
        </h3>

        <div className="space-y-5">
          {/* Title */}
          <div>
            <label className="text-xs font-bold text-zinc-500 uppercase block mb-2">
              Task Title
            </label>
            <input
              autoFocus
              className="w-full bg-black border border-zinc-800 rounded-lg p-3 text-white focus:border-blue-500 focus:outline-none"
              placeholder="e.g. Learn Dynamic Programming"
              value={data.title}
              onChange={e => setData({ ...data, title: e.target.value })}
            />
          </div>

          {/* Description */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold text-zinc-500 uppercase">Description</label>
              <div className="flex gap-2">
                <button className="p-1 hover:bg-zinc-800 rounded text-zinc-500">
                  <Type className="w-3 h-3" />
                </button>
                <button className="p-1 hover:bg-zinc-800 rounded text-zinc-500">
                  <List className="w-3 h-3" />
                </button>
              </div>
            </div>
            <textarea
              className="w-full bg-black border border-zinc-800 rounded-lg p-3 text-sm text-zinc-300 focus:border-blue-500 focus:outline-none h-24 resize-none"
              placeholder="What do you want to accomplish?"
              value={data.description}
              onChange={e => setData({ ...data, description: e.target.value })}
            />
          </div>

          {/* Meta Row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-zinc-500 uppercase block mb-2">
                Category
              </label>
              <select
                className="w-full bg-black border border-zinc-800 rounded-lg p-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                value={data.category}
                onChange={e => setData({ ...data, category: e.target.value })}
              >
                <option>Coding</option>
                <option>Debugging</option>
                <option>Research</option>
                <option>Writing</option>
                <option>Learning</option>
                <option>Planning</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-zinc-500 uppercase block mb-2">
                Due Date (Optional)
              </label>
              <input
                type="date"
                className="w-full bg-black border border-zinc-800 rounded-lg p-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                value={data.dueDate}
                onChange={e => setData({ ...data, dueDate: e.target.value })}
              />
            </div>
          </div>

          {/* Subtasks */}
          <div>
            <label className="text-xs font-bold text-zinc-500 uppercase block mb-2">
              Subtasks (Max 5)
            </label>
            <div className="flex gap-2 mb-2">
              <input
                className="flex-1 bg-black border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                placeholder="Add a subtask..."
                value={subtaskInput}
                onChange={e => setSubtaskInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddSubtask()}
              />
              <button
                onClick={handleAddSubtask}
                className="bg-zinc-800 hover:bg-zinc-700 text-white px-3 rounded-lg"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {data.subtasks.map(st => (
                <div
                  key={st.id}
                  className="flex justify-between items-center bg-zinc-900/50 px-3 py-2 rounded border border-zinc-800"
                >
                  <span className="text-sm text-zinc-300">{st.title}</span>
                  <button
                    onClick={() => handleRemoveSubtask(st.id)}
                    className="text-zinc-600 hover:text-red-500"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-zinc-800">
            <button
              onClick={handleSubmit}
              className="flex-1 py-2.5 bg-white text-black font-bold rounded-lg hover:bg-zinc-200"
            >
              Create Task
            </button>
            <button
              onClick={onClose}
              className="px-6 py-2.5 border border-zinc-800 text-zinc-400 font-bold rounded-lg hover:bg-zinc-800 hover:text-white"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- VIEW TASK MODAL ---
function ViewTaskModal({ task, onClose, onUpdate, onDelete, onToggleSubtask }: any) {
  const currentStatusLabel = TASK_COLUMNS.find(c => c.id === task.status)?.label;

  const handleStatusChange = (newStatus: string) => {
    onUpdate(task.id, newStatus);
    onClose();
  };

  const handleSubtaskToggle = (subtaskId: string) => {
    const updatedSubtasks = task.subtasks.map((s: any) =>
      s.id === subtaskId ? { ...s, completed: !s.completed } : s
>>>>>>> c1769da4cf481c51cda67e273e9cfb3d9f5d19f8
    );
    onToggleSubtask(task.id, updatedSubtasks);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-[#09090b] border border-zinc-800 rounded-xl w-full max-w-2xl p-6 shadow-2xl animate-in zoom-in-95">
        {/* Header */}
        <div className="flex justify-between items-start mb-6 border-b border-zinc-800 pb-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-bold text-zinc-500 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded uppercase">
                {task.category}
              </span>
              {task.dueDate && (
                <span className="text-[10px] font-bold text-zinc-500 flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> {task.dueDate}
                </span>
              )}
            </div>
            <h3 className="text-2xl font-bold text-white">{task.title}</h3>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Status Moving Logic */}
          <div className="flex items-center gap-4 bg-zinc-900/50 p-3 rounded-lg border border-zinc-800">
            <span className="text-xs font-bold text-zinc-500 uppercase">Current:</span>
            <span
              className={`text-xs font-bold px-2 py-1 rounded bg-zinc-800 text-white border border-zinc-700`}
            >
              {currentStatusLabel}
            </span>
            <div className="flex-1"></div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-zinc-600 uppercase font-bold">Move to:</span>
              {/* Filter out current status to show movement options */}
              {TASK_COLUMNS.filter(c => c.id !== task.status && c.id !== 'personal').map(col => (
                <button
                  key={col.id}
                  onClick={() => handleStatusChange(col.id)}
                  className="text-[10px] px-2 py-1 rounded bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-zinc-400 hover:text-white transition-all"
                >
                  {col.label}
                </button>
              ))}
              {/* Allow moving back to Personal if needed */}
              {task.status !== 'personal' && (
                <button
                  onClick={() => handleStatusChange('personal')}
                  className="text-[10px] px-2 py-1 rounded bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-zinc-400 hover:text-white transition-all"
                >
                  Personal
                </button>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <h4 className="text-xs font-bold text-zinc-500 uppercase mb-2">Description</h4>
            <div className="p-4 bg-black border border-zinc-800 rounded-lg text-sm text-zinc-300 min-h-[100px] leading-relaxed whitespace-pre-wrap">
              {task.description || (
                <span className="italic text-zinc-600">No description provided.</span>
              )}
            </div>
          </div>

          {/* Subtasks */}
          {task.subtasks && task.subtasks.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-zinc-500 uppercase mb-2">Subtasks</h4>
              <div className="space-y-2">
                {task.subtasks.map((st: any) => (
                  <button
                    key={st.id}
                    onClick={() => handleSubtaskToggle(st.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-all ${st.completed ? 'bg-zinc-900/30 border-zinc-800 opacity-50' : 'bg-black border-zinc-800 hover:border-zinc-700'}`}
                  >
                    <div
                      className={`w-4 h-4 rounded border flex items-center justify-center ${st.completed ? 'bg-green-500 border-green-500' : 'border-zinc-600'}`}
                    >
                      {st.completed && <CheckSquare className="w-3 h-3 text-black" />}
                    </div>
                    <span
                      className={`text-sm ${st.completed ? 'text-zinc-500 line-through' : 'text-zinc-200'}`}
                    >
                      {st.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex justify-end pt-4 border-t border-zinc-800">
            <button
              onClick={() => {
                if (confirm('Delete task?')) {
                  onDelete(task.id);
                  onClose();
                }
              }}
              className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" /> Delete Task
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

<<<<<<< HEAD
// 4. LEADERBOARD VIEW
function LeaderboardView() {
    const [leaders, setLeaders] = useState<LeaderboardUser[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getLeaderboard().then(data => { setLeaders(data); setLoading(false); });
    }, []);

    if (loading) return <div className="p-20 text-center text-zinc-500"><Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" /> Loading Rankings...</div>;

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <div className="text-center mb-12"><h2 className="text-4xl font-black text-white mb-2 uppercase tracking-tight">Time Arena <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">Legends</span></h2><p className="text-zinc-500">Top contributors solving community questions.</p></div>
            <div className="flex justify-center items-end gap-4 mb-16">
                {leaders[1] && (<div className="flex flex-col items-center"><div className="w-20 h-20 rounded-full border-4 border-zinc-500 bg-zinc-800 flex items-center justify-center text-2xl font-bold text-zinc-400 mb-2 relative">{leaders[1].displayName[0]}<div className="absolute -bottom-3 bg-zinc-500 text-black text-[10px] font-bold px-2 py-0.5 rounded-full">#2</div></div><div className="text-center"><div className="font-bold text-white text-sm">{leaders[1].displayName}</div><div className="text-zinc-500 text-xs font-mono">{leaders[1].xp} XP</div></div><div className="w-24 h-32 bg-gradient-to-t from-zinc-800 to-zinc-900 rounded-t-lg mt-4 opacity-50"></div></div>)}
                {leaders[0] && (<div className="flex flex-col items-center z-10"><div className="w-28 h-28 rounded-full border-4 border-yellow-500 bg-zinc-800 flex items-center justify-center text-4xl font-bold text-yellow-500 mb-2 relative shadow-[0_0_30px_rgba(234,179,8,0.3)]"><Crown className="w-12 h-12 absolute -top-8 text-yellow-500 fill-yellow-500/20 animate-bounce" />{leaders[0].displayName[0]}<div className="absolute -bottom-3 bg-yellow-500 text-black text-xs font-bold px-3 py-0.5 rounded-full">#1</div></div><div className="text-center"><div className="font-bold text-white text-lg">{leaders[0].displayName}</div><div className="text-yellow-500 text-sm font-bold font-mono">{leaders[0].xp} XP</div></div><div className="w-32 h-44 bg-gradient-to-t from-yellow-900/40 to-yellow-600/20 rounded-t-lg mt-4 border-t border-yellow-500/30"></div></div>)}
                {leaders[2] && (<div className="flex flex-col items-center"><div className="w-20 h-20 rounded-full border-4 border-orange-700 bg-zinc-800 flex items-center justify-center text-2xl font-bold text-orange-700 mb-2 relative">{leaders[2].displayName[0]}<div className="absolute -bottom-3 bg-orange-700 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">#3</div></div><div className="text-center"><div className="font-bold text-white text-sm">{leaders[2].displayName}</div><div className="text-zinc-500 text-xs font-mono">{leaders[2].xp} XP</div></div><div className="w-24 h-24 bg-gradient-to-t from-zinc-800 to-zinc-900 rounded-t-lg mt-4 opacity-50"></div></div>)}
            </div>
            <div className="space-y-2">
                {leaders.slice(3).map((l) => (<div key={l.userId} className="flex items-center justify-between p-4 bg-zinc-900/50 border border-zinc-800 rounded-xl hover:bg-zinc-900 transition-colors"><div className="flex items-center gap-4"><span className="text-zinc-600 font-bold font-mono w-6">#{l.rank}</span><div className="flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-400">{l.displayName[0]}</div><span className="text-zinc-300 font-medium">{l.displayName}</span></div></div><span className="text-zinc-500 font-mono text-sm font-bold">{l.xp} XP</span></div>))}
                {leaders.length === 0 && <div className="text-center text-zinc-600 py-10">No rankings yet. Start solving questions!</div>}
            </div>
        </div>
    );
}

// [Other components: TaskBoardView, CreateTaskModal, ViewTaskModal, TimerView, SidebarItem unchanged]
// ... (Include other components)
function TaskBoardView({ user, tasks, onAdd, onUpdate, onDelete, onToggleSubtask, showToast }: any) {
    const [isCreating, setIsCreating] = useState(false);
    const [viewingTask, setViewingTask] = useState<ArenaTask | null>(null);
    const handleDragStart = (e: React.DragEvent, taskId: string) => e.dataTransfer.setData("taskId", taskId);
    const handleDrop = (e: React.DragEvent, statusId: string) => { e.preventDefault(); const taskId = e.dataTransfer.getData("taskId"); if (taskId) onUpdate(taskId, statusId); };
    const handleDragOver = (e: React.DragEvent) => e.preventDefault();
    return (
        <div className="p-8 h-full flex flex-col"><div className="flex justify-between items-end mb-8 shrink-0"><div><h2 className="text-3xl font-bold text-white">Task Board</h2><p className="text-zinc-500 text-sm mt-1">Manage your tasks.</p></div><button onClick={() => setIsCreating(true)} className="bg-white text-black hover:bg-zinc-200 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-colors"><Plus className="w-4 h-4" /> Create Task</button></div><div className="flex-1 flex gap-4 overflow-x-auto pb-4 min-h-0">{TASK_COLUMNS.map((col) => { const colTasks = tasks.filter((t: any) => t.status === col.id); return (<div key={col.id} className="flex-1 min-w-[280px] flex flex-col bg-[#09090b] border border-zinc-900 rounded-xl overflow-hidden" onDrop={(e) => handleDrop(e, col.id)} onDragOver={handleDragOver}><div className="p-4 border-b border-zinc-900 flex justify-between items-center"><span className={`text-[11px] font-black uppercase tracking-widest text-${col.color === 'zinc' ? 'zinc-400' : col.color + '-500'}`}>{col.label}</span><span className="bg-zinc-900 text-zinc-500 text-[10px] px-2 py-0.5 rounded-full font-bold">{colTasks.length}</span></div><div className="flex-1 p-3 space-y-3 overflow-y-auto custom-scrollbar bg-[#050505]">{colTasks.map((task: any) => (<div key={task.id} draggable onDragStart={(e) => handleDragStart(e, task.id)} onClick={() => setViewingTask(task)} className="group p-4 bg-zinc-900/40 border border-zinc-800/60 rounded-lg cursor-pointer hover:border-zinc-700 hover:bg-zinc-900 transition-all relative"><div className="flex justify-between items-start mb-2"><span className="text-[10px] bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded border border-zinc-700">{task.category}</span></div><p className="text-sm text-zinc-300 font-medium leading-relaxed">{task.title}</p></div>))}</div></div>); })}</div>{isCreating && <CreateTaskModal user={user} onClose={() => setIsCreating(false)} onAdd={(...args: any) => { onAdd(...args); showToast("Task Created"); }} />}{viewingTask && <ViewTaskModal task={viewingTask} onClose={() => setViewingTask(null)} onUpdate={onUpdate} onDelete={(...args: any) => { onDelete(...args); showToast("Task Deleted", "error"); }} onToggleSubtask={onToggleSubtask} />}</div>
    );
}

function CreateTaskModal({ user, onClose, onAdd }: any) {
    const [data, setData] = useState({ title: "", description: "", category: "Coding", dueDate: "", subtasks: [] as any[] });
    const [subtaskInput, setSubtaskInput] = useState("");
    const handleAddSubtask = () => { if (!subtaskInput) return; setData({ ...data, subtasks: [...data.subtasks, { id: Date.now().toString(), title: subtaskInput, completed: false }] }); setSubtaskInput(""); };
    const handleRemoveSubtask = (id: string) => { setData({ ...data, subtasks: data.subtasks.filter(s => s.id !== id) }); };
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"><div className="bg-[#09090b] border border-zinc-800 rounded-xl w-full max-w-lg p-6"><h3 className="text-white font-bold mb-4">New Task</h3><input autoFocus className="w-full bg-black border border-zinc-800 rounded p-3 text-white mb-4" placeholder="Title" value={data.title} onChange={e => setData({ ...data, title: e.target.value })} /><div className="mb-4"><label className="text-xs text-zinc-500 block mb-1">Subtasks</label><div className="flex gap-2 mb-2"><input className="flex-1 bg-black border border-zinc-800 rounded p-2 text-white text-sm" placeholder="Add subtask..." value={subtaskInput} onChange={e => setSubtaskInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddSubtask()} /><button onClick={handleAddSubtask} className="bg-zinc-800 text-white px-3 rounded"><Plus className="w-4 h-4" /></button></div><div className="space-y-1">{data.subtasks.map(s => (<div key={s.id} className="flex justify-between items-center text-zinc-400 text-xs px-2 py-1 bg-zinc-900 rounded"><span>{s.title}</span><button onClick={() => handleRemoveSubtask(s.id)}><X className="w-3 h-3 text-zinc-500 hover:text-red-500" /></button></div>))}</div></div><div className="flex gap-2"><button onClick={() => { onAdd(user.uid, data); onClose(); }} className="flex-1 bg-white text-black font-bold py-2 rounded">Create</button><button onClick={onClose} className="px-4 text-zinc-500">Cancel</button></div></div></div>
    );
}

function ViewTaskModal({ task, onClose, onUpdate, onDelete, onToggleSubtask }: any) {
    const currentStatusLabel = TASK_COLUMNS.find(c => c.id === task.status)?.label;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"><div className="bg-[#09090b] border border-zinc-800 rounded-xl w-full max-w-lg p-6"><div className="flex justify-between mb-4"><h3 className="text-white font-bold text-xl">{task.title}</h3><button onClick={onClose}><X className="text-zinc-500 w-5 h-5" /></button></div><div className="flex gap-2 mb-6 items-center flex-wrap"><span className="text-zinc-500 text-xs">Status: <span className="text-white font-bold">{currentStatusLabel}</span></span><div className="flex-1"></div>{TASK_COLUMNS.filter(c => c.id !== task.status && c.id !== 'personal').map(col => (<button key={col.id} onClick={() => { onUpdate(task.id, col.id); onClose(); }} className="text-xs bg-zinc-900 border border-zinc-800 text-zinc-400 px-3 py-1 rounded hover:text-white">Move to {col.label}</button>))} {task.status !== 'personal' && <button onClick={() => { onUpdate(task.id, 'personal'); onClose(); }} className="text-xs bg-zinc-900 border border-zinc-800 text-zinc-400 px-3 py-1 rounded hover:text-white">Personal</button>}</div>{task.subtasks && <div className="space-y-2 mb-6">{task.subtasks.map((s: any) => <div key={s.id} onClick={() => onToggleSubtask(task.id, task.subtasks.map((st: any) => st.id === s.id ? { ...st, completed: !st.completed } : st))} className="flex items-center gap-2 cursor-pointer p-2 hover:bg-zinc-900 rounded"><div className={`w-4 h-4 rounded border flex items-center justify-center ${s.completed ? 'bg-green-500 border-green-500' : 'border-zinc-600'}`}>{s.completed && <CheckSquare className="w-3 h-3 text-black" />}</div><span className={`text-sm ${s.completed ? 'text-zinc-500 line-through' : 'text-zinc-300'}`}>{s.title}</span></div>)}</div>}<button onClick={() => { onDelete(task.id); onClose(); }} className="text-red-500 text-xs font-bold flex items-center gap-1"><Trash2 className="w-3 h-3" /> Delete Task</button></div></div>
    );
}

function TimerView({ user, recentSessions, showToast, isActive, setIsActive, category, setCategory }: any) {
    const [timeLeft, setTimeLeft] = useState(0);
    const [totalDuration, setTotalDuration] = useState(20 * 60);
    const [isLoading, setIsLoading] = useState(true);
    const [isEnding, setIsEnding] = useState(false);
    const [endReason, setEndReason] = useState("");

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
                setTimeLeft((prev) => {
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
        showToast("Session Completed! XP Earned.", "success");
        setTimeLeft(duration);
    };

    const handleEndEarly = async () => {
        if (!user?.uid) return;
        setIsActive(false);
        setIsEnding(false);
        const timeSpent = totalDuration - timeLeft;
        if (timeSpent > 1) {
            await saveSession(user.uid, timeSpent, category, endReason || "Stopped Early");
            showToast(`Session Saved: ${Math.floor(timeSpent / 60)}m ${timeSpent % 60}s`, "success");
        } else {
            showToast("Session too short to save.", "error");
        }
        await clearTimerState(user.uid);
        setTimeLeft(totalDuration);
        setEndReason("");
    };

    const handleStart = async () => {
        if (!user?.uid) return;
        setIsActive(true);
        const endTime = Date.now() + (timeLeft * 1000);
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
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    if (isLoading) return <div className="p-10 text-zinc-500">Syncing Timer...</div>;

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <div className="mb-8">
                <span className="px-2 py-1 rounded bg-orange-500/10 text-orange-500 text-[10px] font-bold uppercase tracking-wider border border-orange-500/20">Beta</span>
                <h2 className="text-3xl font-bold text-white mt-2">Focus Timer</h2>
                <p className="text-zinc-500 text-sm">Your time is saved automatically.</p>
            </div>
            <div className="bg-[#09090b] border border-zinc-800 rounded-2xl p-8 mb-8 relative overflow-hidden shadow-2xl">
                <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-600 to-red-600 transition-opacity ${isActive ? 'opacity-100' : 'opacity-30'}`}></div>
                <div className="mb-8">
                    <label className="text-xs font-bold text-zinc-500 uppercase mb-2 block">I am working on</label>
                    <select value={category} onChange={(e) => setCategory(e.target.value)} disabled={isActive} className="w-full sm:w-64 bg-black border border-zinc-800 text-white p-3 rounded-lg focus:outline-none focus:border-orange-600 disabled:opacity-50">
                        <option>Coding</option>
                        <option>Debugging</option>
                        <option>Learning</option>
                        <option>System Design</option>
                        <option>Project</option>
                    </select>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mb-8">
                    {TIMER_DURATIONS.map((dur) => (
                        <button key={dur.label} onClick={() => handleDurationChange(dur.minutes)} disabled={isActive} className={`py-3 px-2 rounded-xl text-sm font-bold border transition-all ${totalDuration === dur.minutes * 60 ? 'bg-white text-black border-white' : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:bg-zinc-800 hover:text-white'} ${isActive ? 'opacity-30 cursor-not-allowed' : ''}`}>{dur.label}</button>
                    ))}
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-between bg-black rounded-2xl p-8 border border-zinc-800 relative">
                    <div className={`text-6xl sm:text-8xl font-mono font-bold text-white tracking-tighter tabular-nums ${isActive ? 'text-white' : 'text-zinc-500'}`}>{formatTime(timeLeft)}</div>
                    <div className="flex gap-4 mt-6 sm:mt-0">
                        <button onClick={isActive ? handlePause : handleStart} className={`w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-xl ${isActive ? 'bg-zinc-900 text-yellow-500 border border-yellow-500/20' : 'bg-white text-black hover:scale-105'}`}>
                            {isActive ? <Pause className="fill-current w-8 h-8" /> : <Play className="fill-current w-8 h-8 ml-1" />}
                        </button>
                        {!isActive && timeLeft !== totalDuration && (
                            <button onClick={() => setIsEnding(true)} className="w-20 h-20 rounded-full bg-red-600 text-white flex items-center justify-center hover:bg-red-500 transition-all shadow-lg shadow-red-900/30" title="Stop & Save">
                                <StopCircle className="w-8 h-8" />
                            </button>
                        )}
                        {(!isActive) && (
                            <button onClick={handleReset} className="w-20 h-20 rounded-full border border-zinc-700 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-900 transition-all" title="Reset (Discard)">
                                <RotateCcw className="w-6 h-6" />
                            </button>
                        )}
                    </div>
                </div>
            </div>
            {isEnding && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <div className="bg-[#09090b] border border-zinc-800 rounded-xl w-full max-w-md p-6 shadow-2xl animate-in zoom-in-95">
                        <h3 className="text-white font-bold text-lg mb-2">End Session Early?</h3>
                        <p className="text-zinc-500 text-sm mb-4">You are stopping the timer. Enter a reason to save this session to your history.</p>
                        <input autoFocus className="w-full bg-black border border-zinc-800 rounded-lg p-3 text-white focus:border-red-500 focus:outline-none mb-4" placeholder="e.g. Completed the task early..." value={endReason} onChange={(e) => setEndReason(e.target.value)} />
                        <div className="flex gap-2">
                            <button onClick={handleEndEarly} className="flex-1 bg-red-600 text-white font-bold py-2.5 rounded-lg hover:bg-red-500">End & Save</button>
                            <button onClick={() => setIsEnding(false)} className="px-4 text-zinc-500 font-bold hover:text-white">Cancel</button>
                        </div>
                    </div>
                </div>
            )}
            <div className="mt-12">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">Previous Sessions</h3>
                    <span className="text-[10px] text-zinc-500 bg-zinc-900 px-2 py-1 rounded">Last 10 entries</span>
                </div>
                <div className="space-y-2">
                    {recentSessions.length > 0 ? recentSessions.map((s: any) => (
                        <div key={s.id} className="flex justify-between items-center p-4 bg-zinc-900/30 border border-zinc-800 hover:border-zinc-700 rounded-xl text-sm transition-all group">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400">
                                    <Clock className="w-4 h-4" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-white font-bold">{s.category}</span>
                                    {s.reason && (
                                        <span className="text-[10px] text-orange-400 italic mt-0.5">Note: {s.reason}</span>
                                    )}
                                    <span className="text-[10px] text-zinc-500">{s.completedAt?.toDate ? s.completedAt.toDate().toLocaleString() : 'Just now'}</span>
                                </div>
                            </div>
                            <span className="text-zinc-300 font-mono font-bold bg-zinc-900 px-3 py-1 rounded border border-zinc-800">{Math.floor(s.duration / 60)} min</span>
                        </div>
                    )) : (
                        <div className="p-8 text-center border border-dashed border-zinc-800 rounded-xl">
                            <p className="text-zinc-600 text-sm">No sessions recorded yet.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function SidebarItem({ active, onClick, icon: Icon, label }: any) { return <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${active ? 'bg-zinc-900 text-white border border-zinc-800' : 'text-zinc-500 hover:text-white'}`}><Icon className={`w-4 h-4 ${active ? 'text-orange-500' : 'text-zinc-600'}`} /> {label}</button>; }
=======
// 2. TIMER VIEW
function TimerView({ user, onSaveSession, recentSessions }: any) {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<'pomodoro' | 'extended'>('pomodoro');
  const [category, setCategory] = useState('Coding');

  useEffect(() => {
    let interval: any;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      onSaveSession(user.uid, mode === 'pomodoro' ? 25 * 60 : 45 * 60, category);
      alert('Session Completed! XP Added.');
      setTimeLeft(mode === 'pomodoro' ? 25 * 60 : 45 * 60);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, mode, user, category, onSaveSession]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <span className="px-2 py-1 rounded bg-orange-500/10 text-orange-500 text-[10px] font-bold uppercase tracking-wider border border-orange-500/20">
          Beta
        </span>
        <h2 className="text-3xl font-bold text-white mt-2">Focus Timer</h2>
        <p className="text-zinc-500 text-sm">Track your productive time with focus sessions.</p>
      </div>

      <div className="bg-[#09090b] border border-zinc-800 rounded-2xl p-8 mb-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-600 to-red-600"></div>
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => {
              setMode('pomodoro');
              setTimeLeft(25 * 60);
              setIsActive(false);
            }}
            className={`flex-1 py-4 px-6 rounded-xl border text-left transition-all ${mode === 'pomodoro' ? 'bg-orange-600 border-orange-500 text-white' : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:bg-zinc-800'}`}
          >
            <div className="text-2xl font-bold">25 min</div>
            <div className="text-xs opacity-80">Classic Pomodoro</div>
          </button>
          <button
            onClick={() => {
              setMode('extended');
              setTimeLeft(45 * 60);
              setIsActive(false);
            }}
            className={`flex-1 py-4 px-6 rounded-xl border text-left transition-all ${mode === 'extended' ? 'bg-orange-600 border-orange-500 text-white' : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:bg-zinc-800'}`}
          >
            <div className="text-2xl font-bold">45 min</div>
            <div className="text-xs opacity-80">Extended Focus</div>
          </button>
        </div>
        <div className="flex items-center justify-between bg-black rounded-xl p-6 border border-zinc-800">
          <div className="text-6xl font-mono font-bold text-white tracking-tighter">
            {formatTime(timeLeft)}
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setIsActive(!isActive)}
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${isActive ? 'bg-zinc-800 text-red-500 hover:bg-zinc-700' : 'bg-white text-black hover:scale-105'}`}
            >
              {isActive ? (
                <Pause className="fill-current w-6 h-6" />
              ) : (
                <Play className="fill-current w-6 h-6 ml-1" />
              )}
            </button>
            <button
              onClick={() => {
                setIsActive(false);
                setTimeLeft(mode === 'pomodoro' ? 25 * 60 : 45 * 60);
              }}
              className="w-14 h-14 rounded-full border border-zinc-700 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="mt-6 space-y-4">
          <div>
            <label className="text-xs font-bold text-zinc-500 uppercase mb-2 block">Category</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 text-white p-3 rounded-lg focus:outline-none focus:border-zinc-600"
            >
              <option>Coding</option>
              <option>Debugging</option>
              <option>Learning</option>
              <option>System Design</option>
            </select>
          </div>
        </div>
      </div>
      <div>
        <h3 className="text-sm font-bold text-white mb-4">Recent Sessions</h3>
        <div className="space-y-2">
          {recentSessions.length > 0 ? (
            recentSessions.map((s: any) => (
              <div
                key={s.id}
                className="flex justify-between p-3 bg-zinc-900/50 border border-zinc-800/50 rounded-lg text-sm"
              >
                <span className="text-zinc-300">{s.category}</span>
                <span className="text-zinc-500">{Math.floor(s.duration / 60)} mins</span>
              </div>
            ))
          ) : (
            <p className="text-zinc-600 text-sm italic">No recent sessions recorded.</p>
          )}
        </div>
      </div>
    </div>
  );
}

// 3. SOCKET OVERFLOW VIEW
function SocketOverflowView({ user, requests, onPost, onResolve }: any) {
  const [isPosting, setIsPosting] = useState(false);
  const [newPost, setNewPost] = useState({ title: '', description: '' });
  const handlePost = () => {
    if (!newPost.title || !newPost.description) return;
    onPost(user.uid, user.email?.split('@')[0], newPost.title, newPost.description);
    setNewPost({ title: '', description: '' });
    setIsPosting(false);
  };
  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <span className="px-2 py-1 rounded bg-orange-500/10 text-orange-500 text-[10px] font-bold uppercase tracking-wider border border-orange-500/20">
          Beta
        </span>
        <h2 className="text-3xl font-bold text-white mt-2">Socket Overflow</h2>
        <p className="text-zinc-500 text-sm">Instant answers from your cohort.</p>
      </div>
      <div className="bg-[#09090b] border border-zinc-800 p-6 rounded-2xl mb-8 flex justify-between items-center">
        <div>
          <h3 className="text-white font-bold flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-orange-500" /> Need Help?
          </h3>
          <p className="text-sm text-zinc-500 mt-1 max-w-xl">
            Post your blockers here. Helpers earn{' '}
            <span className="text-blue-400 font-bold">XP</span>.
          </p>
        </div>
        <button
          onClick={() => setIsPosting(!isPosting)}
          className="bg-white text-black font-bold px-6 py-2.5 rounded-lg hover:bg-zinc-200 transition-colors"
        >
          {isPosting ? 'Cancel' : 'Ask for Help'}
        </button>
      </div>
      {isPosting && (
        <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl mb-8 animate-in slide-in-from-top-4">
          <div className="space-y-4">
            <input
              className="w-full bg-black border border-zinc-800 rounded-lg p-3 text-white focus:border-orange-500 focus:outline-none"
              placeholder="Title"
              value={newPost.title}
              onChange={e => setNewPost({ ...newPost, title: e.target.value })}
            />
            <textarea
              className="w-full bg-black border border-zinc-800 rounded-lg p-3 text-white focus:border-orange-500 focus:outline-none h-32 resize-none"
              placeholder="Describe your problem..."
              value={newPost.description}
              onChange={e => setNewPost({ ...newPost, description: e.target.value })}
            />
            <button
              onClick={handlePost}
              className="w-full py-3 bg-orange-600 text-white font-bold rounded-lg hover:bg-orange-500"
            >
              Post to Radar
            </button>
          </div>
        </div>
      )}
      <div className="space-y-4">
        {requests.map((req: any) => (
          <div
            key={req.id}
            className="bg-[#09090b] border border-zinc-800 p-6 rounded-xl hover:border-zinc-700 transition-all"
          >
            <h4 className="text-lg font-bold text-white mb-2">{req.title}</h4>
            <p className="text-sm text-zinc-400 leading-relaxed mb-4">{req.description}</p>
            <div className="flex gap-2 border-t border-zinc-900 pt-4">
              <button className="text-xs font-bold text-white bg-zinc-800 px-4 py-2 rounded hover:bg-zinc-700">
                Reply
              </button>
              {user.uid === req.userId && (
                <button
                  onClick={() => onResolve(req.id)}
                  className="text-xs font-bold text-green-500 bg-green-500/10 border border-green-500/20 px-4 py-2 rounded hover:bg-green-500/20"
                >
                  Mark Resolved
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 4. LEADERBOARD VIEW
function LeaderboardView() {
  return (
    <div className="p-8 max-w-4xl mx-auto text-center mt-20">
      <Trophy className="w-16 h-16 text-yellow-600 mx-auto mb-6 opacity-50" />
      <h2 className="text-2xl font-bold text-white mb-2">Leaderboard Loading...</h2>
      <p className="text-zinc-500">Rankings are calculated every Sunday.</p>
    </div>
  );
}

// Sidebar Helper
function SidebarItem({ active, onClick, icon: Icon, label }: any) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${active ? 'bg-zinc-900 text-white border border-zinc-800 shadow-sm' : 'text-zinc-500 hover:text-white hover:bg-zinc-900/50'}`}
    >
      <Icon className={`w-4 h-4 ${active ? 'text-orange-500' : 'text-zinc-600'}`} />
      {label}
    </button>
  );
}
>>>>>>> c1769da4cf481c51cda67e273e9cfb3d9f5d19f8
