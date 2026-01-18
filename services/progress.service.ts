import {
  doc,
  getDoc,
  getDocs,
  setDoc,
  arrayUnion,
  serverTimestamp,
  collection,
  query,
  orderBy,
  limit,
  increment,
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

  const sorted = dates
    .map((d) => new Date(d.toDateString()))
    .sort((a, b) => b.getTime() - a.getTime());
  const uniqueDates = Array.from(new Set(sorted.map((d) => d.getTime()))).map(
    (t) => new Date(t),
  );

  const today = new Date(new Date().toDateString());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (uniqueDates[0].getTime() < yesterday.getTime()) return 0;

  let streak = 0;
  let currentCheck =
    uniqueDates[0].getTime() === today.getTime() ? today : yesterday;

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

// --- XP System Functions ---

// Add XP for video watching (20 XP) - INCREMENTS COMMON XP
export async function addVideoWatchXP(
  userId: string,
  videoTitle: string = "Video Watch",
) {
  const dateKey = new Date().toISOString().split("T")[0];
  const activityRef = doc(db, "users", userId, "activity_log", dateKey);

  await setDoc(
    activityRef,
    {
      count: increment(1),
      events: arrayUnion({
        type: "video",
        title: videoTitle,
        time: new Date().toISOString(),
      }),
      timestamp: serverTimestamp(),
    },
    { merge: true },
  );

  const userStatsRef = doc(db, "user_stats", userId);
  await setDoc(
    userStatsRef,
    {
      xp: increment(20), // Increment common XP
      lastActive: serverTimestamp(),
    },
    { merge: true },
  );
}

// Add XP for marking video (20 XP) - INCREMENTS COMMON XP
export async function addMarkedVideoXP(
  userId: string,
  videoTitle: string = "Marked Video",
) {
  const dateKey = new Date().toISOString().split("T")[0];
  const activityRef = doc(db, "users", userId, "activity_log", dateKey);

  await setDoc(
    activityRef,
    {
      count: increment(1),
      events: arrayUnion({
        type: "marked_video",
        title: videoTitle,
        time: new Date().toISOString(),
      }),
      timestamp: serverTimestamp(),
    },
    { merge: true },
  );

  const userStatsRef = doc(db, "user_stats", userId);
  await setDoc(
    userStatsRef,
    {
      xp: increment(20), // Increment common XP
      lastActive: serverTimestamp(),
    },
    { merge: true },
  );

  // Update user stats to ensure displayName is set
  await getUserStats(userId, { displayName: null, photoURL: null });
}

// Add XP for hackathon winners - INCREMENTS COMMON XP
export async function addHackathonWinnerXP(userId: string, rank: 1 | 2 | 3) {
  const xpRewards = { 1: 500, 2: 200, 3: 100 };
  const xp = xpRewards[rank];

  const dateKey = new Date().toISOString().split("T")[0];
  const activityRef = doc(db, "users", userId, "activity_log", dateKey);

  await setDoc(
    activityRef,
    {
      count: increment(1),
      events: arrayUnion({
        type: "hackathon",
        title: `Hackathon Winner - Rank ${rank}`,
        time: new Date().toISOString(),
      }),
      timestamp: serverTimestamp(),
    },
    { merge: true },
  );

  const userStatsRef = doc(db, "user_stats", userId);
  await setDoc(
    userStatsRef,
    {
      xp: increment(xp), // Increment common XP
      lastActive: serverTimestamp(),
    },
    { merge: true },
  );
}

// Add XP for cohort completion (100 XP) - INCREMENTS COMMON XP
export async function addCohortCompletionXP(
  userId: string,
  cohortName: string = "Cohort",
) {
  const dateKey = new Date().toISOString().split("T")[0];
  const activityRef = doc(db, "users", userId, "activity_log", dateKey);

  await setDoc(
    activityRef,
    {
      count: increment(1),
      events: arrayUnion({
        type: "cohort",
        title: `${cohortName} Completed`,
        time: new Date().toISOString(),
      }),
      timestamp: serverTimestamp(),
    },
    { merge: true },
  );

  const userStatsRef = doc(db, "user_stats", userId);
  await setDoc(
    userStatsRef,
    {
      xp: increment(100), // Increment common XP
      lastActive: serverTimestamp(),
    },
    { merge: true },
  );
}

// --- Main Functions ---

export async function enrollCourse(
  userId: string,
  courseId: string,
  firstLessonId: string,
) {
  const ref = doc(db, "users", userId, "progress", courseId);
  await setDoc(
    ref,
    {
      lastAccessedLesson: firstLessonId,
      startedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      isEnrolled: true,
    },
    { merge: true },
  );
}

export async function markLessonCompleted(
  userId: string,
  courseId: string,
  lessonId: string,
  lessonTitle: string, // ✅ Pass title here
) {
  const userProgressRef = doc(db, 'users', userId, 'progress', courseId);

  // 1. Mark Lesson as Complete
  await setDoc(
    userProgressRef,
    {
      completedLessons: arrayUnion(lessonId),
      lastAccessedLesson: lessonId,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );

  // 2. ✅ LOG SPECIFIC ACTIVITY (For the Dashboard)
  const dateKey = new Date().toISOString().split("T")[0];
  const activityRef = doc(db, "users", userId, "activity_log", dateKey);

  await setDoc(
    activityRef,
    {
      count: increment(1),
      // Store list of actions for the "Day Detail" view
      events: arrayUnion({
        type: "lesson",
        title: lessonTitle,
        time: new Date().toISOString(),
      }),
      timestamp: serverTimestamp(),
    },
    { merge: true },
  );

  // 3. Update user stats to ensure displayName is set in leaderboard
  await getUserStats(userId, { displayName: null, photoURL: null });
}

//  UPDATED: Accepts optional userData to sync name/photo to Leaderboard
export async function getUserStats(
  userId: string,
  userData?: { displayName?: string | null; photoURL?: string | null },
): Promise<UserStats> {
  // 1. Calculate Total Lessons
  const progressQuery = query(collection(db, "users", userId, "progress"));
  const progressSnap = await getDocs(progressQuery);

  let totalLessons = 0;
  progressSnap.forEach((doc) => {
    const data = doc.data();
    if (data.completedLessons && Array.isArray(data.completedLessons)) {
      totalLessons += data.completedLessons.length;
    }
  });

  // 2. Calculate Total Questions Solved
  const questionsQuery = query(
    collection(db, "users", userId, "solved_problems"),
  );
  const questionsSnap = await getDocs(questionsQuery);
  const totalQuestionsSolved = questionsSnap.size;

  // 3. Calculate Streak
  const activityQuery = query(collection(db, "users", userId, "activity_log"));
  const activitySnap = await getDocs(activityQuery);
  const activityDates = activitySnap.docs
    .map((d) => d.data().timestamp?.toDate())
    .filter(Boolean) as Date[];

  const streak = calculateStreak(activityDates);

  // 4. Calculate Stats (XP from lessons + questions) - COMMON XP SYSTEM
  const lessonXP = totalLessons * 20; // 20 XP per lesson
  const questionXP = totalQuestionsSolved * 10; // 10 XP per question
  const calculatedXP = lessonXP + questionXP;
  const rank = Math.max(1, 10000 - Math.floor(calculatedXP / 10));

  // Get current XP from database
  let currentXP = 0;

  // 5.  SYNC TO GLOBAL LEADERBOARD
  // This ensures that user appears in "Top Contributors" list with their Name & Photo
  try {
    const globalStatsRef = doc(db, "user_stats", userId);
    const currentStatsSnap = await getDoc(globalStatsRef);

    if (currentStatsSnap.exists()) {
      const data = currentStatsSnap.data();
      currentXP = data.xp || 0;
    }

    const updateData: any = {
      xp: currentXP, // Keep current XP as is
      streak: streak,
      lastActive: serverTimestamp(),
    };

    // Always update displayName and photoURL if provided
    if (userData?.displayName) updateData.displayName = userData.displayName;
    if (userData?.photoURL) updateData.photoURL = userData.photoURL;

    await setDoc(globalStatsRef, updateData, { merge: true });
  } catch (e) {
    console.error('Failed to sync global stats', e);
  }

  return {
    xp: currentXP,
    streak,
    rank,
    completedLessonsCount: totalLessons,
  };
}

export async function updateLastAccessedLesson(
  userId: string,
  courseId: string,
  lessonId: string,
) {
  const ref = doc(db, "users", userId, "progress", courseId);
  await setDoc(
    ref,
    {
      lastAccessedLesson: lessonId,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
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

    console.log(
      "Leaderboard snapshot docs:",
      snapshot.docs.map((doc) => ({ id: doc.id, data: doc.data() })),
    );

    return snapshot.docs.map((doc, index) => {
      const data = doc.data();
      console.log(`User ${doc.id} data:`, data);
      return {
        userId: doc.id,
        displayName: data.displayName || "Anonymous User",
        photoURL: data.photoURL || "",
        xp: data.xp || 0,
        rank: index + 1,
      };
    });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return [];
  }
};
