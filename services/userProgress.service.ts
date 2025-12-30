import { db } from "@/lib/firebase"; // Importing from your existing file
import { doc, setDoc, deleteDoc, onSnapshot, collection } from "firebase/firestore";

export type ProgressRecord = {
  problemId: string;
  solvedAt: string;       // ISO Date
  nextReviewAt: string;   // ISO Date
  revisionStage: number;  // 0 = Just Solved, 1 = Rev 1 Done, etc.
};

// --- SPACED REPETITION LOGIC ---
export function calculateNextReview(stage: number): Date {
  const now = new Date();
  
  // Logic based on your request:
  // Stage 0 (Initial Solve) -> Revision 1 is +1 Day later
  // Stage 1 (Rev 1 Complete) -> Revision 2 is +3 Days later
  // Stage 2+ (Mastered) -> Push +7 days (or consider done)
  
  let daysToAdd = 1; // Default +1 day
  if (stage === 1) daysToAdd = 3;
  if (stage >= 2) daysToAdd = 7; 
  
  now.setDate(now.getDate() + daysToAdd);
  return now;
}

// 1. Mark as Solved OR Complete a Revision
export async function updateProblemProgress(userId: string, problemId: string, currentRecord?: ProgressRecord) {
const userProgressRef = doc(db, "users", userId, "progress", problemId);
  const now = new Date().toISOString();
  
  let newStage = 0;
  
  if (currentRecord) {
    // If it's already solved, we are "Reviewing" it, so we increase the stage
    newStage = currentRecord.revisionStage + 1;
  }

  const nextDate = calculateNextReview(newStage);

  const data: ProgressRecord = {
    problemId,
    solvedAt: currentRecord ? currentRecord.solvedAt : now, // Keep original solved date
    nextReviewAt: nextDate.toISOString(),
    revisionStage: newStage
  };

  // Merge: true ensures we don't overwrite other fields if you add them later
  await setDoc(userProgressRef, data, { merge: true });
}

// 2. Unmark (Delete progress)
export async function removeProblemProgress(userId: string, problemId: string) {
  const userProgressRef = doc(db, "users", userId, "progress", problemId);
  await deleteDoc(userProgressRef);
}

// 3. Real-time Sync Hook
export function subscribeToProgress(userId: string, onUpdate: (data: Record<string, ProgressRecord>) => void) {
const colRef = collection(db, "users", userId, "progress");
  
  // onSnapshot gives us real-time updates automatically
  return onSnapshot(colRef, (snapshot) => {
    const progressMap: Record<string, ProgressRecord> = {};
    snapshot.forEach((doc) => {
      progressMap[doc.id] = doc.data() as ProgressRecord;
    });
    onUpdate(progressMap);
  });
}