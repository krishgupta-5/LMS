import { db } from "@/lib/firebase";
import { 
  doc, 
  setDoc, 
  deleteDoc, 
  serverTimestamp, 
  onSnapshot, 
  collection,
  increment, // ✅ Import increment
  arrayUnion // ✅ Import arrayUnion
} from "firebase/firestore";

export interface ProgressRecord {
  solvedAt: string;
  nextReviewAt: string;
  revisionStage: number;
}

// ✅ Updated to accept 'problemTitle'
export const updateProblemProgress = async (
  userId: string, 
  problemId: string, 
  problemTitle: string = "Practice Problem" 
) => {
  // 1. Mark Problem as Solved (Standard Progress)
  const userRef = doc(db, "users", userId, "solved_problems", problemId);
  
  const now = new Date();
  const nextReview = new Date();
  nextReview.setDate(now.getDate() + 3); // Review in 3 days

  await setDoc(userRef, {
    solvedAt: now.toISOString(),
    nextReviewAt: nextReview.toISOString(),
    revisionStage: 1
  }, { merge: true });

  // 2. ✅ LOG ACTIVITY (This makes it show on Dashboard)
  const dateKey = now.toISOString().split('T')[0];
  const activityRef = doc(db, "users", userId, "activity_log", dateKey);
  
  await setDoc(activityRef, { 
      count: increment(1),
      events: arrayUnion({
          type: "question", // Different icon logic in dashboard
          title: problemTitle,
          time: now.toISOString()
      }),
      timestamp: serverTimestamp() 
  }, { merge: true });

  // 3. Update Global XP (10 XP for questions solved)
  const globalStatsRef = doc(db, "user_stats", userId);
  await setDoc(globalStatsRef, { 
    xp: increment(10),
    lastActive: serverTimestamp()
  }, { merge: true });
};

export const removeProblemProgress = async (userId: string, problemId: string) => {
  const userRef = doc(db, "users", userId, "solved_problems", problemId);
  await deleteDoc(userRef);
  // Note: We typically don't remove XP/Activity log on uncheck to prevent abuse/confusion
};

export const subscribeToProgress = (userId: string, callback: (data: Record<string, ProgressRecord>) => void) => {
  const colRef = collection(db, "users", userId, "solved_problems");
  return onSnapshot(colRef, (snapshot) => {
    const data: Record<string, ProgressRecord> = {};
    snapshot.docs.forEach(doc => {
      data[doc.id] = doc.data() as ProgressRecord;
    });
    callback(data);
  });
};