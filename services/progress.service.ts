import { 
  doc, 
  getDoc, 
  setDoc, 
  arrayUnion, 
  serverTimestamp, 
  collection, 
  query, 
  getDocs,
  orderBy,
  limit,
  increment 
} from "firebase/firestore";
import { db } from "@/lib/firebase";

// --- Types ---
export type UserStats = {
  xp: number;
  streak: number;
  rank: number;
  completedLessonsCount: number;
};

export type LeaderboardEntry = {
  userId: string;
  displayName: string;
  photoURL?: string;
  xp: number;
  rank: number;
};

// --- Helper: Calculate Streak ---
function calculateStreak(dates: Date[]): number {
  if (dates.length === 0) return 0;
  
  const sorted = dates.map(d => new Date(d.toDateString())).sort((a, b) => b.getTime() - a.getTime());
  const uniqueDates = Array.from(new Set(sorted.map(d => d.getTime()))).map(t => new Date(t));

  const today = new Date(new Date().toDateString());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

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
  lessonId: string,
  lessonTitle: string // ✅ Pass title here
) {
  const userProgressRef = doc(db, "users", userId, "progress", courseId);

  // 1. Mark Lesson as Complete
  await setDoc(userProgressRef, {
      completedLessons: arrayUnion(lessonId),
      lastAccessedLesson: lessonId,
      updatedAt: serverTimestamp(),
    }, { merge: true }
  );

  // 2. ✅ LOG SPECIFIC ACTIVITY (For the Dashboard)
  const dateKey = new Date().toISOString().split('T')[0];
  const activityRef = doc(db, "users", userId, "activity_log", dateKey);
  
  await setDoc(activityRef, { 
      count: increment(1),
      // Store list of actions for the "Day Detail" view
      events: arrayUnion({
          type: "lesson",
          title: lessonTitle,
          time: new Date().toISOString()
      }),
      timestamp: serverTimestamp() 
  }, { merge: true });

  // 3. Update Global XP
  const globalStatsRef = doc(db, "user_stats", userId);
  await setDoc(globalStatsRef, { 
    xp: increment(50),
    lastActive: serverTimestamp()
  }, { merge: true });
}

// ✅ UPDATED: Accepts optional userData to sync name/photo to Leaderboard
export async function getUserStats(
  userId: string, 
  userData?: { displayName?: string | null; photoURL?: string | null }
): Promise<UserStats> {
  
  // 1. Calculate Total Lessons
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

  // 3. Calculate Stats
  const xp = totalLessons * 50;
  const rank = Math.max(1, 10000 - Math.floor(xp / 10)); 

  // 4. ✅ SYNC TO GLOBAL LEADERBOARD
  // This ensures the user appears in the "Top Contributors" list with their Name & Photo
  try {
    const globalStatsRef = doc(db, "user_stats", userId);
    
    const updateData: any = { 
        xp: xp,
        streak: streak,
        lastActive: serverTimestamp()
    };

    // Only update name/photo if provided (prevents overwriting with nulls)
    if (userData?.displayName) updateData.displayName = userData.displayName;
    if (userData?.photoURL) updateData.photoURL = userData.photoURL;

    await setDoc(globalStatsRef, updateData, { merge: true });

  } catch (e) {
    console.error("Failed to sync global stats", e);
  }

  return {
    xp,
    streak,
    rank,
    completedLessonsCount: totalLessons
  };
}

export async function getCourseProgress(userId: string, courseId: string) {
  const ref = doc(db, "users", userId, "progress", courseId);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}

// --- Global Leaderboard Fetcher ---
export const getGlobalLeaderboard = async (): Promise<LeaderboardEntry[]> => {
  try {
    const statsRef = collection(db, "user_stats");
    const q = query(statsRef, orderBy("xp", "desc"), limit(10)); // Top 10 by XP
    
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map((doc, index) => {
      const data = doc.data();
      return {
        userId: doc.id,
        displayName: data.displayName || "Anonymous User",
        photoURL: data.photoURL || "",
        xp: data.xp || 0,
        rank: index + 1
      };
    });
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    return [];
  }
};