import { db } from "@/lib/firebase";
import { 
  collection, 
  addDoc, 
  updateDoc, 
  doc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  serverTimestamp,
  limit
} from "firebase/firestore";

// --- TYPES ---
export interface ArenaSubtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface ArenaTask {
  id?: string;
  userId: string;
  title: string;
  description?: string; // New
  dueDate?: string;     // New
  subtasks?: ArenaSubtask[]; // New
  status: 'personal' | 'in-progress' | 'later' | 'done';
  category: string;
  createdAt: any;
}

export interface HelpRequest {
  id?: string;
  userId: string;
  username: string;
  title: string;
  description: string;
  status: 'open' | 'resolved';
  createdAt: any;
}

export interface ArenaSession {
  id?: string;
  userId: string;
  duration: number;
  category: string;
  completedAt: any;
}

// --- TASKS SERVICE ---
export const subscribeToTasks = (userId: string, callback: (tasks: ArenaTask[]) => void) => {
  const q = query(
    collection(db, "ta_tasks"),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(q, (snapshot) => {
    const tasks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ArenaTask));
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
    subtasks: ArenaSubtask[] 
  }
) => {
  await addDoc(collection(db, "ta_tasks"), {
    userId,
    title: taskData.title,
    description: taskData.description,
    category: taskData.category,
    dueDate: taskData.dueDate,
    subtasks: taskData.subtasks,
    status: 'personal', // Default column
    createdAt: serverTimestamp()
  });
};

export const updateTaskStatus = async (taskId: string, newStatus: string) => {
  const taskRef = doc(db, "ta_tasks", taskId);
  await updateDoc(taskRef, { status: newStatus });
};

export const toggleSubtask = async (taskId: string, subtasks: ArenaSubtask[]) => {
  const taskRef = doc(db, "ta_tasks", taskId);
  await updateDoc(taskRef, { subtasks });
};

export const deleteTask = async (taskId: string) => {
  await deleteDoc(doc(db, "ta_tasks", taskId));
};

// --- TIMER SERVICE ---
export const saveSession = async (userId: string, duration: number, category: string) => {
  await addDoc(collection(db, "ta_sessions"), {
    userId,
    duration,
    category,
    completedAt: serverTimestamp()
  });
};

export const subscribeToRecentSessions = (userId: string, callback: (sessions: ArenaSession[]) => void) => {
  const q = query(
    collection(db, "ta_sessions"),
    where("userId", "==", userId),
    orderBy("completedAt", "desc"),
    limit(20)
  );
  return onSnapshot(q, (snapshot) => {
    const sessions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ArenaSession));
    callback(sessions);
  });
};

// --- HELP REQUESTS SERVICE ---
export const subscribeToHelpRequests = (callback: (requests: HelpRequest[]) => void) => {
  const q = query(
    collection(db, "ta_requests"),
    where("status", "==", "open"),
    orderBy("createdAt", "desc"),
    limit(50)
  );
  return onSnapshot(q, (snapshot) => {
    const requests = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HelpRequest));
    callback(requests);
  });
};

export const postHelpRequest = async (userId: string, username: string, title: string, description: string) => {
  await addDoc(collection(db, "ta_requests"), {
    userId,
    username: username || "Anonymous",
    title,
    description,
    status: 'open',
    createdAt: serverTimestamp()
  });
};

export const resolveHelpRequest = async (requestId: string) => {
  const reqRef = doc(db, "ta_requests", requestId);
  await updateDoc(reqRef, { status: 'resolved' });
};