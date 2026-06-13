import { db } from '@/lib/firebase';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  Timestamp,
  collection,
  onSnapshot,
  increment,
  runTransaction,
} from 'firebase/firestore';

export interface ProgressRecord {
  id: string;
  problemTitle: string;
  isSolved: boolean;
  solvedAt: any;
  revisionStage: number;
  nextReviewAt: any;
}

// Spaced Repetition Intervals (Days)
const REVISION_INTERVALS = [3, 7, 14, 30];

// --- HELPER: Update Activity Log for Heatmap ---
const updateActivityLog = async (userId: string) => {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  const activityRef = doc(db, 'users', userId, 'activity_log', today);

  const activitySnap = await getDoc(activityRef);

  if (activitySnap.exists()) {
    await updateDoc(activityRef, {
      count: increment(1),
      timestamp: serverTimestamp(),
    });
  } else {
    await setDoc(activityRef, {
      date: today,
      count: 1,
      timestamp: serverTimestamp(),
    });
  }
};

// --- EXPORTED FUNCTIONS ---

// 1. ✅ Subscribe to Progress (Fixes the Build Error)
export const subscribeToProgress = (
  userId: string,
  callback: (data: Record<string, ProgressRecord>) => void
) => {
  if (typeof window === 'undefined') return () => {};

  // Listens to "questionProgress" where practice problems are stored
  const q = collection(db, 'users', userId, 'questionProgress');

  return onSnapshot(
    q,
    (snapshot: any) => {
      const progressData: Record<string, ProgressRecord> = {};
      snapshot.forEach((doc: any) => {
        const data = doc.data();
        progressData[doc.id] = {
          ...data,
          // Safely convert Firestore timestamp to string if needed
          nextReviewAt: data.nextReviewAt?.toDate ? data.nextReviewAt.toDate().toISOString() : null,
        } as ProgressRecord;
      });
      callback(progressData);
    },
    error => {
      console.error('❌ User progress subscription error:', error);
      // Return empty data on permission error to prevent crashes
      callback({});
    }
  );
};

// 2. Update/Mark Problem as Solved
export const updateProblemProgress = async (
  userId: string,
  problemId: string,
  problemTitle: string
) => {
  const docRef = doc(db, 'users', userId, 'questionProgress', problemId);
  const docSnap = await getDoc(docRef);

  const now = new Date();

  // Update Question Progress Collection
  if (docSnap.exists()) {
    const data = docSnap.data();
    const currentStage = data.revisionStage || 0;

    if (currentStage >= 4) {
      await updateDoc(docRef, { solvedAt: serverTimestamp() });
    } else {
      const daysToAdd = REVISION_INTERVALS[currentStage];
      const nextDate = new Date();
      nextDate.setDate(now.getDate() + daysToAdd);

      await updateDoc(docRef, {
        isSolved: true,
        revisionStage: currentStage + 1,
        nextReviewAt: Timestamp.fromDate(nextDate),
        solvedAt: serverTimestamp(),
      });
    }
  } else {
    // First time solving
    const nextDate = new Date();
    nextDate.setDate(now.getDate() + 1);

    await setDoc(docRef, {
      id: problemId,
      problemTitle,
      isSolved: true,
      revisionStage: 0,
      nextReviewAt: Timestamp.fromDate(nextDate),
      solvedAt: serverTimestamp(),
    });
  }

  // Update Activity Log (For Heatmap & Weekly Graph)
  await updateActivityLog(userId);

  // Award XP only once per problem
  const solvedRef = doc(db, 'users', userId, 'solved_problems', problemId);
  const userStatsRef = doc(db, 'user_stats', userId);
  await runTransaction(db, async tx => {
    const solvedSnap = await tx.get(solvedRef);
    if (solvedSnap.exists()) return;

    tx.set(solvedRef, {
      problemId,
      problemTitle,
      solvedAt: serverTimestamp(),
      timestamp: serverTimestamp(),
    });

    tx.set(
      userStatsRef,
      {
        xp: increment(10),
        lastActive: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  });
};

// 3. Remove Progress (Uncheck box)
export const removeProblemProgress = async (userId: string, problemId: string) => {
  const docRef = doc(db, 'users', userId, 'questionProgress', problemId);
  await deleteDoc(docRef);
  // Note: We usually don't decrement activity log to preserve history of "work done"
};
