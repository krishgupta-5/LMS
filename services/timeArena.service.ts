import { db } from '@/lib/firebase';
import {
  collection,
  addDoc,
  updateDoc,
<<<<<<< HEAD
  setDoc,
=======
>>>>>>> c1769da4cf481c51cda67e273e9cfb3d9f5d19f8
  doc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
<<<<<<< HEAD
  getDoc,
  getDocs,
  limit,
  Timestamp,
  arrayUnion,
  increment,
  runTransaction,
  writeBatch,
=======
  limit,
>>>>>>> c1769da4cf481c51cda67e273e9cfb3d9f5d19f8
} from 'firebase/firestore';

// --- TYPES ---
export interface ArenaTask {
  id?: string;
  userId: string;
  title: string;
<<<<<<< HEAD
  description?: string;
  dueDate?: string;
  subtasks?: any[];
=======
  description?: string; // New
  dueDate?: string; // New
  subtasks?: ArenaSubtask[]; // New
>>>>>>> c1769da4cf481c51cda67e273e9cfb3d9f5d19f8
  status: 'personal' | 'in-progress' | 'later' | 'done';
  category: string;
  createdAt: any;
}

export interface ArenaSession {
  id?: string;
  userId: string;
  duration: number; // seconds
  category: string;
  reason?: string;
  completedAt: any;
}

export interface TimerState {
  isActive: boolean;
  endTime: number;
  totalDuration: number;
  category: string;
}

export interface Reply {
  id?: string; // Generated ID or index
  userId: string; // Needed to award XP
  username: string;
  text: string;
  createdAt: any;
  isAccepted?: boolean;
}

export interface HelpRequest {
  id?: string;
  userId: string;
  username: string;
  title: string;
  description: string;
  status: 'open' | 'resolved';
  replies?: Reply[];
  createdAt: any;
}

export interface LeaderboardUser {
  userId: string;
  displayName: string;
  photoURL?: string;
  xp: number;
  rank?: number;
}

// --- PRESENCE SYSTEM ---
export const updatePresence = async (
  userId: string,
  username: string,
  isTimerRunning: boolean,
  timerCategory?: string
) => {
  try {
    const presenceRef = doc(db, 'ta_presence', userId);
    await setDoc(
      presenceRef,
      {
        userId,
        username,
        isOnline: true,
        isTimerRunning,
        timerCategory: isTimerRunning ? timerCategory : null,
        lastSeen: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (e) {
    console.error(e);
  }
};

export const subscribeToOnlineUsers = (
  callback: (data: { count: number; breakdown: Record<string, number> }) => void
) => {
  const q = query(
    collection(db, 'ta_presence'),
    where('isOnline', '==', true),
    where('isTimerRunning', '==', true),
    orderBy('lastSeen', 'desc'),
    limit(100)
  );
  return onSnapshot(
    q,
    snapshot => {
      const now = Date.now();
      let count = 0;
      const breakdown: Record<string, number> = {};
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (!data.lastSeen) return;
        const lastSeenTime = data.lastSeen.toMillis ? data.lastSeen.toMillis() : Date.now();
        if (now - lastSeenTime < 5 * 60 * 1000) {
          count++;
          const cat = data.timerCategory || 'Other';
          breakdown[cat] = (breakdown[cat] || 0) + 1;
        }
      });
      callback({ count, breakdown });
    },
    err => console.log('Presence error:', err)
  );
};

// --- TIMER PERSISTENCE ---
export const saveTimerState = async (userId: string, state: TimerState) => {
  await setDoc(doc(db, 'users', userId, 'timer_state', 'current'), state);
};

export const getTimerState = async (userId: string): Promise<TimerState | null> => {
  const docSnap = await getDoc(doc(db, 'users', userId, 'timer_state', 'current'));
  return docSnap.exists() ? (docSnap.data() as TimerState) : null;
};

export const clearTimerState = async (userId: string) => {
  await deleteDoc(doc(db, 'users', userId, 'timer_state', 'current'));
};

// --- SESSION LOGGING ---
export const saveSession = async (
  userId: string,
  duration: number,
  category: string,
  reason?: string
) => {
  const batch = writeBatch(db);
  const sessionRef = doc(collection(db, 'ta_sessions'));
  batch.set(sessionRef, {
    userId,
    duration,
    category,
    reason: reason || null,
    completedAt: serverTimestamp(),
  });

  // Note: We are tracking XP for Questions now, but you can also add XP for focus time here if desired.
  // For now, only Help Requests give "Time Arena XP" as per prompt.
  await batch.commit();
};

export const subscribeToRecentSessions = (
  userId: string,
  callback: (sessions: ArenaSession[]) => void
) => {
  const q = query(
    collection(db, 'ta_sessions'),
    where('userId', '==', userId),
    orderBy('completedAt', 'desc'),
    limit(10)
  );
  return onSnapshot(q, snap =>
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() }) as ArenaSession))
  );
};

// --- TASKS SERVICE ---
export const subscribeToTasks = (userId: string, callback: (tasks: ArenaTask[]) => void) => {
  const q = query(
    collection(db, 'ta_tasks'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
<<<<<<< HEAD
  );
  return onSnapshot(q, snap =>
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() }) as ArenaTask))
  );
};

export const addTask = async (userId: string, taskData: any) => {
  await addDoc(collection(db, 'ta_tasks'), {
    userId,
    ...taskData,
    status: 'personal',
=======
  );
  return onSnapshot(q, snapshot => {
    const tasks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as ArenaTask);
    callback(tasks);
  });
};

// Updated addTask to handle full details
export const addTask = async (
  userId: string,
  taskData: {
    title: string;
    description: string;
    category: string;
    dueDate: string;
    subtasks: ArenaSubtask[];
  }
) => {
  await addDoc(collection(db, 'ta_tasks'), {
    userId,
    title: taskData.title,
    description: taskData.description,
    category: taskData.category,
    dueDate: taskData.dueDate,
    subtasks: taskData.subtasks,
    status: 'personal', // Default column
>>>>>>> c1769da4cf481c51cda67e273e9cfb3d9f5d19f8
    createdAt: serverTimestamp(),
  });
};

export const updateTaskStatus = async (taskId: string, newStatus: string) => {
<<<<<<< HEAD
  await updateDoc(doc(db, 'ta_tasks', taskId), { status: newStatus });
};

export const toggleSubtask = async (taskId: string, subtasks: any[]) => {
  await updateDoc(doc(db, 'ta_tasks', taskId), { subtasks });
=======
  const taskRef = doc(db, 'ta_tasks', taskId);
  await updateDoc(taskRef, { status: newStatus });
};

export const toggleSubtask = async (taskId: string, subtasks: ArenaSubtask[]) => {
  const taskRef = doc(db, 'ta_tasks', taskId);
  await updateDoc(taskRef, { subtasks });
>>>>>>> c1769da4cf481c51cda67e273e9cfb3d9f5d19f8
};

export const deleteTask = async (taskId: string) => {
  await deleteDoc(doc(db, 'ta_tasks', taskId));
};

<<<<<<< HEAD
// --- HELP REQUESTS & XP SYSTEM ---
=======
// --- TIMER SERVICE ---
export const saveSession = async (userId: string, duration: number, category: string) => {
  await addDoc(collection(db, 'ta_sessions'), {
    userId,
    duration,
    category,
    completedAt: serverTimestamp(),
  });
};

export const subscribeToRecentSessions = (
  userId: string,
  callback: (sessions: ArenaSession[]) => void
) => {
  const q = query(
    collection(db, 'ta_sessions'),
    where('userId', '==', userId),
    orderBy('completedAt', 'desc'),
    limit(20)
  );
  return onSnapshot(q, snapshot => {
    const sessions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as ArenaSession);
    callback(sessions);
  });
};

// --- HELP REQUESTS SERVICE ---
>>>>>>> c1769da4cf481c51cda67e273e9cfb3d9f5d19f8
export const subscribeToHelpRequests = (callback: (requests: HelpRequest[]) => void) => {
  const q = query(
    collection(db, 'ta_requests'),
    where('status', '==', 'open'),
    orderBy('createdAt', 'desc'),
    limit(50)
  );
<<<<<<< HEAD
  return onSnapshot(q, snap =>
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() }) as HelpRequest))
  );
=======
  return onSnapshot(q, snapshot => {
    const requests = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as HelpRequest);
    callback(requests);
  });
>>>>>>> c1769da4cf481c51cda67e273e9cfb3d9f5d19f8
};

export const postHelpRequest = async (
  userId: string,
  username: string,
  title: string,
  description: string
) => {
<<<<<<< HEAD
  // Simple check logic (client side limit check or more robust server side preferred)
  await addDoc(collection(db, 'ta_requests'), {
    userId,
    username,
    title,
    description,
    status: 'open',
    replies: [],
=======
  await addDoc(collection(db, 'ta_requests'), {
    userId,
    username: username || 'Anonymous',
    title,
    description,
    status: 'open',
>>>>>>> c1769da4cf481c51cda67e273e9cfb3d9f5d19f8
    createdAt: serverTimestamp(),
  });
};

export const addReply = async (
  requestId: string,
  userId: string,
  username: string,
  text: string
) => {
  const reqRef = doc(db, 'ta_requests', requestId);
  await updateDoc(reqRef, {
    replies: arrayUnion({
      userId, // Store solver ID
      username,
      text,
      createdAt: Date.now(),
      isAccepted: false,
    }),
  });
};

// ✅ ACCEPT SOLUTION: Awards 10 XP to Solver
export const acceptSolution = async (
  requestId: string,
  solverId: string,
  replyIndex: number,
  allReplies: any[]
) => {
  try {
    await runTransaction(db, async transaction => {
      const requestRef = doc(db, 'ta_requests', requestId);
      const solverRef = doc(db, 'users', solverId);

      // 1. Mark Request Resolved
      // We also update the specific reply to show it's accepted (visual)
      const updatedReplies = [...allReplies];
      if (updatedReplies[replyIndex]) {
        updatedReplies[replyIndex].isAccepted = true;
      }

      transaction.update(requestRef, {
        status: 'resolved',
        replies: updatedReplies,
      });

      // 2. Award 10 XP to Solver
      transaction.set(
        solverRef,
        {
          timeArenaXP: increment(10), // ✅ +10 XP
          lastActive: serverTimestamp(),
        },
        { merge: true }
      );
    });
  } catch (e) {
    console.error('XP Transaction failed:', e);
    throw e;
  }
};

export const resolveHelpRequest = async (requestId: string) => {
<<<<<<< HEAD
  await updateDoc(doc(db, 'ta_requests', requestId), { status: 'resolved' });
};

// ✅ LEADERBOARD SERVICE
export const getLeaderboard = async (): Promise<LeaderboardUser[]> => {
  try {
    // Requires Index: users collection -> timeArenaXP (Desc)
    const q = query(collection(db, 'users'), orderBy('timeArenaXP', 'desc'), limit(10));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc, index) => ({
      userId: doc.id,
      displayName: doc.data().displayName || 'Anonymous',
      photoURL: doc.data().photoURL,
      xp: doc.data().timeArenaXP || 0,
      rank: index + 1,
    }));
  } catch (error) {
    console.error('Leaderboard fetch error:', error);
    return [];
  }
=======
  const reqRef = doc(db, 'ta_requests', requestId);
  await updateDoc(reqRef, { status: 'resolved' });
>>>>>>> c1769da4cf481c51cda67e273e9cfb3d9f5d19f8
};
