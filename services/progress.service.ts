import { 
  doc, 
  getDoc, 
  setDoc, 
  arrayUnion, 
  serverTimestamp, 
  collection, 
  query, 
  getDocs 
} from "firebase/firestore";
import { db } from "@/lib/firebase";

// --- Types ---
export type UserStats = {
  xp: number;
  streak: number;
  rank: number;
  completedLessonsCount: number;
};

// --- Helper: Calculate Streak ---
function calculateStreak(dates: Date[]): number {
  if (dates.length === 0) return 0;
  
  // Sort dates descending
  const sorted = dates.map(d => new Date(d.toDateString())).sort((a, b) => b.getTime() - a.getTime());
  const uniqueDates = Array.from(new Set(sorted.map(d => d.getTime()))).map(t => new Date(t));

  const today = new Date(new Date().toDateString());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  // If latest activity isn't today or yesterday, streak is broken
  if (uniqueDates[0].getTime() < yesterday.getTime()) return 0;

  let streak = 0;
  let currentCheck = uniqueDates[0].getTime() === today.getTime() ? today : yesterday;

  for (const date of uniqueDates) {
    if (date.getTime() === currentCheck.getTime()) {
      streak++;
      currentCheck.setDate(currentCheck.getDate() - 1);
    } else {
      break; 
    }
  }
  return streak;
}

// --- Main Functions ---

// [CRITICAL FIX] This export was missing
export async function enrollCourse(userId: string, courseId: string, firstLessonId: string) {
  const ref = doc(db, "users", userId, "progress", courseId);
  
  await setDoc(ref, {
    lastAccessedLesson: firstLessonId,
    startedAt: serverTimestamp(),
    updatedAt: serverTimestamp(), 
    isEnrolled: true 
  }, { merge: true });
}

export async function markLessonCompleted(
  userId: string,
  courseId: string,
  lessonId: string
) {
  const userProgressRef = doc(db, "users", userId, "progress", courseId);

  // 1. Mark Lesson as Complete
  await setDoc(
    userProgressRef,
    {
      completedLessons: arrayUnion(lessonId),
      lastAccessedLesson: lessonId,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  // 2. Log Activity for Streak Calculation (Store separate doc per day)
  const dateKey = new Date().toISOString().split('T')[0];
  const activityRef = doc(db, "users", userId, "activity_log", dateKey);
  await setDoc(activityRef, { timestamp: serverTimestamp() }, { merge: true });
}

export async function getUserStats(userId: string): Promise<UserStats> {
  // 1. Calculate XP (Total lessons * 50)
  const progressQuery = query(collection(db, "users", userId, "progress"));
  const progressSnap = await getDocs(progressQuery);

  let totalLessons = 0;
  progressSnap.forEach(doc => {
    const data = doc.data();
    if (data.completedLessons && Array.isArray(data.completedLessons)) {
      totalLessons += data.completedLessons.length;
    }
  });

  // 2. Calculate Streak
  const activityQuery = query(collection(db, "users", userId, "activity_log"));
  const activitySnap = await getDocs(activityQuery);
  const activityDates = activitySnap.docs
    .map(d => d.data().timestamp?.toDate())
    .filter(Boolean) as Date[];
  
  const streak = calculateStreak(activityDates);

  // 3. Estimate Rank
  const xp = totalLessons * 50;
  const rank = Math.max(1, 10000 - Math.floor(xp / 10)); 

  return {
    xp,
    streak,
    rank,
    completedLessonsCount: totalLessons
  };
}

export async function getCourseProgress(
  userId: string,
  courseId: string
) {
  const ref = doc(db, "users", userId, "progress", courseId);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}