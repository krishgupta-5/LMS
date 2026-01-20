import { db } from '@/lib/firebase';
import {
  collection,
  addDoc,
  updateDoc,
  setDoc,
  doc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  getDoc,
  getDocs,
  limit,
  Timestamp,
  arrayUnion,
  increment,
  runTransaction,
  writeBatch,
} from 'firebase/firestore';

// --- TYPES ---
export interface ArenaTask {
  id?: string;
  userId: string;
  title: string;
  description?: string;
  dueDate?: string;
  subtasks?: any[];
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
    createdAt: serverTimestamp(),
  });
};

export const updateTaskStatus = async (taskId: string, newStatus: string) => {
  await updateDoc(doc(db, 'ta_tasks', taskId), { status: newStatus });
};

export const toggleSubtask = async (taskId: string, subtasks: any[]) => {
  await updateDoc(doc(db, 'ta_tasks', taskId), { subtasks });
};

export const deleteTask = async (taskId: string) => {
  await deleteDoc(doc(db, 'ta_tasks', taskId));
};

// --- HELP REQUESTS & XP SYSTEM ---

// Helper function to get start of day (12:00 PM)
const getStartOfDay = () => {
  const now = new Date();
  const startOfDay = new Date(now);
  startOfDay.setHours(12, 0, 0, 0); // Set to 12:00 PM today

  // If it's before 12 PM, set to yesterday's 12 PM
  if (now.getHours() < 12) {
    startOfDay.setDate(startOfDay.getDate() - 1);
  }

  return startOfDay;
};

// Check user's daily question count
export const getUserDailyQuestionCount = async (userId: string): Promise<number> => {
  try {
    const startOfDay = getStartOfDay();
    const startTimestamp = Timestamp.fromDate(startOfDay);

    const q = query(
      collection(db, 'ta_requests'),
      where('userId', '==', userId),
      where('createdAt', '>=', startTimestamp),
      limit(10)
    );

    const snapshot = await getDocs(q);
    return snapshot.size;
  } catch (error) {
    console.error('Error checking daily question count:', error);
    return 0;
  }
};

export const subscribeToHelpRequests = (callback: (requests: HelpRequest[]) => void) => {
  const q = query(
    collection(db, 'ta_requests'),
    where('status', '==', 'open'),
    orderBy('createdAt', 'desc'),
    limit(50)
  );
  return onSnapshot(q, snap =>
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() }) as HelpRequest))
  );
};

export const postHelpRequest = async (
  userId: string,
  username: string,
  title: string,
  description: string
) => {
  console.log('postHelpRequest called with:', { userId, username, title, description });

  try {
    // Check daily question limit
    const dailyCount = await getUserDailyQuestionCount(userId);
    if (dailyCount >= 3) {
      throw new Error(
        'Daily question limit reached. You can ask up to 3 questions per day from 12 PM to 12 PM.'
      );
    }

    // Simple check logic (client side limit check or more robust server side preferred)
    const docRef = await addDoc(collection(db, 'ta_requests'), {
      userId,
      username,
      title,
      description,
      status: 'open',
      replies: [],
      createdAt: serverTimestamp(),
    });
    console.log('Document created with ID:', docRef.id);
  } catch (error) {
    console.error('Error posting help request:', error);
    throw error;
  }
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

export const resolveHelpRequest = async (requestId: string, userId?: string) => {
  try {
    // If userId is provided, check if this resolution counts towards daily limit
    if (userId) {
      const dailyCount = await getUserDailyQuestionCount(userId);
      if (dailyCount >= 3) {
        throw new Error(
          'Daily question limit reached. You can ask up to 3 questions per day from 12 PM to 12 PM.'
        );
      }
    }

    await updateDoc(doc(db, 'ta_requests', requestId), { status: 'resolved' });
  } catch (error) {
    console.error('Error resolving help request:', error);
    throw error;
  }
};

// ✅ LEADERBOARD SERVICE
export const getLeaderboard = async (): Promise<LeaderboardUser[]> => {
  try {
    // Requires Index: users collection -> timeArenaXP (Desc)
    const q = query(collection(db, 'users'), orderBy('timeArenaXP', 'desc'), limit(10));
    const snapshot = await getDocs(q);

    // Fetch user profiles in parallel if name is missing (similar to getAllUsers function)
    const leaders = await Promise.all(
      snapshot.docs.map(async (userDoc, index) => {
        const stats = userDoc.data();
        let displayName = stats.displayName;
        let photoURL = stats.photoURL;

        // Fallback: Check 'user_stats' collection if name is missing in users collection
        if (!displayName || displayName === 'Anonymous' || displayName === 'Anonymous User') {
          try {
            const userStatsRef = doc(db, 'user_stats', userDoc.id);
            const userStatsSnap = await getDoc(userStatsRef);
            if (userStatsSnap.exists()) {
              const userStatsData = userStatsSnap.data() as any;
              displayName = userStatsData.displayName || userStatsData.email;
              photoURL = userStatsData.photoURL || photoURL;
            }
          } catch (err) {
            console.log('Error fetching user stats for fallback:', err);
          }
        }

        // Final fallback: Use email if available
        if (!displayName || displayName === 'Anonymous' || displayName === 'Anonymous User') {
          displayName = stats.email || 'Anonymous';
        }

        return {
          userId: userDoc.id,
          displayName: displayName || 'Anonymous',
          photoURL: photoURL,
          xp: stats.timeArenaXP || 0,
          rank: index + 1,
        };
      })
    );

    return leaders;
  } catch (error) {
    console.error('Leaderboard fetch error:', error);
    return [];
  }
};
