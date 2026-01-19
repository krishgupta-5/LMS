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

// ✅ UPDATED COLUMNS (No Cohort)
const TASK_COLUMNS = [
  { id: 'personal', label: 'Personal Task', color: 'purple' },
  { id: 'in-progress', label: 'In Progress', color: 'orange' },
  { id: 'later', label: 'Will See Later', color: 'zinc' },
  { id: 'done', label: 'Done', color: 'green' },
];

export default function TimeArenaPage() {
  const user = useAuthGuard();
  const [currentView, setCurrentView] = useState(VIEWS.TIMER);

  // Data State
  const [tasks, setTasks] = useState<ArenaTask[]>([]);
  const [helpRequests, setHelpRequests] = useState<HelpRequest[]>([]);
  const [recentSessions, setRecentSessions] = useState<any[]>([]);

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
    };
  }, [user]);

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

// ======================= VIEW COMPONENTS =======================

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
