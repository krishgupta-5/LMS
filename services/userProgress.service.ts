import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc, updateDoc, deleteDoc, serverTimestamp, Timestamp, collection, onSnapshot, increment } from "firebase/firestore";

export interface ProgressRecord {
  id: string;
  problemTitle: string;
  isSolved: boolean;
  solvedAt: any;
  revisionStage: number; // 0=R0, 1=R1, 2=R2...
  nextReviewAt: any;     // Timestamp when the next review is due
}

// ✅ EXACT INTERVAL LOGIC
// The initial solve (R0) handles the first 1-day gap.
// This array defines the gap AFTER completing a specific stage to get to the NEXT one:
// [0] Currently R0 (Reviewing to become R1) -> Next gap is 3 days (for R2)
// [1] Currently R1 (Reviewing to become R2) -> Next gap is 7 days (for R3)
// [2] Currently R2 (Reviewing to become R3) -> Next gap is 14 days (for R4)
// [3] Currently R3 (Reviewing to become R4) -> Next gap is 30 days (Maintenance)
const REVISION_INTERVALS = [3, 7, 14, 30];

export const updateProblemProgress = async (userId: string, problemId: string, problemTitle: string) => {
  const docRef = doc(db, "users", userId, "progress", problemId);
  const docSnap = await getDoc(docRef);

  const now = new Date();

  if (docSnap.exists()) {
    // --- EXISTING PROBLEM (Reviewing R0 -> R1 -> ... -> R4) ---
    const data = docSnap.data();
    const currentStage = data.revisionStage || 0;

    // If already at Max stage (R4), just update timestamp to keep it "reviewed"
    if (currentStage >= 4) {
        await updateDoc(docRef, {
            solvedAt: serverTimestamp(), 
            // Optional: You could push nextReviewAt by 30 days here if you want R4 to recur
        });
        return;
    }

// Calculate Next Date based on the stage we are completing
    const daysToAdd = REVISION_INTERVALS[currentStage]; 
    const nextDate = new Date();
    nextDate.setDate(now.getDate() + daysToAdd);

    await updateDoc(docRef, {
      isSolved: true,
      revisionStage: currentStage + 1, // Advance stage (e.g., R0 -> R1)
      nextReviewAt: Timestamp.fromDate(nextDate),
      solvedAt: serverTimestamp(),
    });

  } else {
    // --- NEW PROBLEM (Solve -> R0) ---
    // Logic: "r1 will after 1 day of r0 solved"
    
    const nextDate = new Date();
    nextDate.setDate(now.getDate() + 1); // Set Initial gap to 1 Day

    await setDoc(docRef, {
      id: problemId,
      problemTitle,
      isSolved: true,
      revisionStage: 0, // Starts at R0
      nextReviewAt: Timestamp.fromDate(nextDate),
      solvedAt: serverTimestamp(),
    });
  }

  // 3. Update Global XP (10 XP for questions solved)
  const globalStatsRef = doc(db, "user_stats", userId);
  await setDoc(globalStatsRef, { 
    xp: increment(10),
    lastActive: serverTimestamp()
  }, { merge: true });
};

export const removeProblemProgress = async (userId: string, problemId: string) => {
  const docRef = doc(db, "users", userId, "progress", problemId);
  await deleteDoc(docRef);
  
  // Deduct 10 XP from global stats when problem is unmarked
  const globalStatsRef = doc(db, "user_stats", userId);
  await setDoc(globalStatsRef, { 
    xp: increment(-10),
    lastActive: serverTimestamp()
  }, { merge: true });
};

export const subscribeToProgress = (userId: string, callback: (data: Record<string, ProgressRecord>) => void) => {
    // Safety check for Server-Side Rendering
    if (typeof window === 'undefined') return () => {};

    const q = collection(db, "users", userId, "progress");
    
    return onSnapshot(q, (snapshot: any) => {
        const progressData: Record<string, ProgressRecord> = {};
        snapshot.forEach((doc: any) => {
            const data = doc.data();
            progressData[doc.id] = {
                ...data,
                // Convert Firestore Timestamp to ISO string for the frontend
                nextReviewAt: data.nextReviewAt?.toDate ? data.nextReviewAt.toDate().toISOString() : null
            } as ProgressRecord;
        });
        callback(progressData);
    });
};