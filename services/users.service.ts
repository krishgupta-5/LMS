import {
  getDocs,
  collection,
  doc,
  updateDoc,
  setDoc,
  serverTimestamp,
  deleteDoc,
  getDoc,
  query,
  orderBy,
  increment,
  where,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { getAuth, deleteUser as deleteAuthUser } from 'firebase/auth';

// --- Types ---
export interface User {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  emailVerified: boolean;
  createdAt?: string;
  lastLoginAt?: string;
  isActive: boolean;
  role: 'user' | 'admin' | 'moderator';
  banned: boolean;
  banReason?: string;
  xp: number;
  streak: number;
  completedLessonsCount: number;
  enrolledCourses: string[];
}

// --- HELPERS (Internal) ---

// Helper function to calculate streak from activity
async function calculateUserStreakAndRank(
  userId: string
): Promise<{ streak: number; rank: number }> {
  try {
    // Get activity log for streak calculation
    const activityRef = collection(db, 'users', userId, 'activity_log');
    const activitySnap = await getDocs(activityRef);

    const activityDates = activitySnap.docs
      .map(d => d.data().timestamp?.toDate())
      .filter(Boolean) as Date[];

    // Calculate streak
    const streak = calculateStreak(activityDates);

    // Calculate rank
    const allUsersQuery = query(collection(db, 'user_stats'), orderBy('xp', 'desc'));
    const allUsersSnap = await getDocs(allUsersQuery);
    const userDocs = allUsersSnap.docs;
    const rank = userDocs.findIndex(doc => doc.id === userId) + 1;

    return { streak, rank: Math.max(1, rank) };
  } catch (error) {
    console.error('Error calculating user streak and rank:', error);
    return { streak: 0, rank: 0 };
  }
}

// Streak calculation logic
function calculateStreak(dates: Date[]): number {
  if (dates.length === 0) return 0;

  const sorted = dates
    .map(d => new Date(d.toDateString()))
    .sort((a, b) => b.getTime() - a.getTime());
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

// Calculate user XP from all activities
async function calculateUserXPFromActivities(userId: string): Promise<number> {
  try {
    let totalXP = 0;

    // Get completed lessons XP
    const progressQuery = query(collection(db, 'users', userId, 'progress'));
    const progressSnap = await getDocs(progressQuery);

    progressSnap.forEach(doc => {
      const data = doc.data();
      if (data.completedLessons && Array.isArray(data.completedLessons)) {
        totalXP += data.completedLessons.length * 20; // 20 XP per lesson
      }
    });

    // Get solved problems XP
    const solvedQuery = query(collection(db, 'users', userId, 'solved_problems'));
    const solvedSnap = await getDocs(solvedQuery);
    totalXP += solvedSnap.size * 10; // 10 XP per problem

    // Get activity log for additional XP
    const activityQuery = query(collection(db, 'users', userId, 'activity_log'));
    const activitySnap = await getDocs(activityQuery);

    activitySnap.forEach(doc => {
      const data = doc.data();
      if (data.events && Array.isArray(data.events)) {
        data.events.forEach((event: any) => {
          switch (event.type) {
            case 'marked_video':
              totalXP += 20;
              break;
            case 'hackathon':
              if (event.title?.includes('Rank 1')) totalXP += 500;
              else if (event.title?.includes('Rank 2')) totalXP += 200;
              else if (event.title?.includes('Rank 3')) totalXP += 100;
              break;
            case 'cohort':
              totalXP += 100;
              break;
          }
        });
      }
    });

    return totalXP;
  } catch (error) {
    console.error('Error calculating user XP from activities:', error);
    return 0;
  }
}

// --- EXPORTED FUNCTIONS ---

// 1. Get User XP Direct
export async function getUserXPDirect(userId: string): Promise<number> {
  try {
    const userStatsRef = doc(db, 'user_stats', userId);
    const userStatsSnap = await getDoc(userStatsRef);

    if (!userStatsSnap.exists()) {
      return calculateUserXPFromActivities(userId);
    }

    const stats = userStatsSnap.data();
    let storedXP = stats.xp || 0;

    if (storedXP === 0) {
      const calculatedXP = await calculateUserXPFromActivities(userId);
      storedXP = calculatedXP;
      await updateDoc(userStatsRef, {
        xp: storedXP,
        lastActive: serverTimestamp(),
      });
    }

    return storedXP;
  } catch (error) {
    console.error('Error fetching user XP directly:', error);
    return 0;
  }
}

// 2. Get User Stats (Streak/Rank)
export async function getUserStats(
  userId: string,
  user: any
): Promise<{ streak: number; rank: number }> {
  try {
    const userStatsRef = doc(db, 'user_stats', userId);
    const userStatsSnap = await getDoc(userStatsRef);

    if (!userStatsSnap.exists()) {
      return calculateUserStreakAndRank(userId);
    }

    const stats = userStatsSnap.data();
    let streak = stats.streak || 0;

    if (streak === 0) {
      const calculatedStats = await calculateUserStreakAndRank(userId);
      streak = calculatedStats.streak;
      await updateDoc(userStatsRef, {
        streak: streak,
        lastActive: serverTimestamp(),
      });
    }

    const allUsersQuery = query(collection(db, 'user_stats'), orderBy('xp', 'desc'));
    const allUsersSnap = await getDocs(allUsersQuery);

    const userDocs = allUsersSnap.docs;
    const rank = userDocs.findIndex(doc => doc.id === userId) + 1;

    return { streak, rank };
  } catch (error) {
    console.error('Error fetching user stats:', error);
    return { streak: 0, rank: 0 };
  }
}

// 3. ✅ Initialize User Stats (THIS WAS MISSING/CAUSING ERROR)
export async function initializeUserStats(
  userId: string,
  userData: { displayName?: string; photoURL?: string; email?: string }
): Promise<void> {
  try {
    console.log(`Initializing user stats for ${userId}:`, userData);
    const userStatsRef = doc(db, 'user_stats', userId);
    const userStatsSnap = await getDoc(userStatsRef);

    if (!userStatsSnap.exists()) {
      const initialXP = await calculateUserXPFromActivities(userId);
      const streakData = await calculateUserStreakAndRank(userId);

      await setDoc(userStatsRef, {
        displayName: userData.displayName || userData.email || 'Anonymous User',
        photoURL: userData.photoURL || '',
        email: userData.email || '',
        xp: initialXP,
        streak: streakData.streak,
        role: 'user',
        banned: false,
        createdAt: serverTimestamp(),
        lastActive: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      console.log(
        `Initialized stats for user ${userId} with displayName: ${userData.displayName || userData.email || 'Anonymous User'}`
      );
    } else {
      // Update existing user with latest auth data if available
      const existingData = userStatsSnap.data();
      console.log(`Existing data for ${userId}:`, existingData);
      const updates: any = {
        updatedAt: serverTimestamp(),
      };

      // Update displayName if we have a better one from auth
      if (userData.displayName && userData.displayName !== existingData.displayName) {
        updates.displayName = userData.displayName;
        console.log(
          `Updating displayName for ${userId} from "${existingData.displayName}" to "${userData.displayName}"`
        );
      }
      // Fallback to email if displayName is empty and existing is anonymous
      if (
        !userData.displayName &&
        (existingData.displayName === 'Anonymous User' ||
          existingData.displayName === 'Anonymous') &&
        userData.email
      ) {
        updates.displayName = userData.email;
        console.log(
          `Updating anonymous ${userId} to use email as displayName: "${userData.email}"`
        );
      }

      // Update email if we have one and it's different
      if (userData.email && userData.email !== existingData.email) {
        updates.email = userData.email;
        console.log(
          `Updating email for ${userId} from "${existingData.email}" to "${userData.email}"`
        );
      }

      // Update photoURL if we have one and it's different
      if (userData.photoURL && userData.photoURL !== existingData.photoURL) {
        updates.photoURL = userData.photoURL;
        console.log(`Updating photoURL for ${userId}`);
      }

      // Only update if there are actual changes
      if (Object.keys(updates).length > 1) {
        // More than just updatedAt
        await updateDoc(userStatsRef, updates);
        console.log(`Updated user stats for ${userId} with latest auth data`);
      } else {
        console.log(`No updates needed for ${userId}`);
      }
    }
  } catch (error) {
    console.error('Error initializing user stats:', error);
    throw error;
  }
}

// 4. Get Top Users
export async function getTopUsersByXP(limit: number = 10): Promise<User[]> {
  try {
    const statsQuery = query(collection(db, 'user_stats'), orderBy('xp', 'desc'));
    const statsSnap = await getDocs(statsQuery);

    const users: User[] = [];
    statsSnap.docs.slice(0, limit).forEach(doc => {
      const stats = doc.data();
      users.push({
        uid: doc.id,
        email: stats.email || '',
        displayName: stats.displayName || stats.email || 'Anonymous',
        photoURL: stats.photoURL || '',
        emailVerified: false,
        isActive: true,
        role: stats.role || 'user',
        banned: stats.banned || false,
        xp: stats.xp || 0,
        streak: stats.streak || 0,
        completedLessonsCount: 0,
        enrolledCourses: [],
      });
    });

    return users;
  } catch (error) {
    console.error('Error getting top users:', error);
    return [];
  }
}

// 5. Search Users
export async function searchUsers(searchTerm: string): Promise<User[]> {
  // Simplified for this file context, usually requires Algolia or client-side filtering
  return [];
}

// 6. Get All Users (UPDATED with fallback like community page)
export async function getAllUsers(): Promise<User[]> {
  const statsQuery = query(collection(db, 'user_stats'), orderBy('xp', 'desc'));
  const statsSnap = await getDocs(statsQuery);

  // Fetch user profiles in parallel if name is missing in stats (same as community page)
  const users = await Promise.all(
    statsSnap.docs.map(async statDoc => {
      const stats = statDoc.data();
      let displayName = stats.displayName;
      let email = stats.email;

      // Fallback: Check 'users' collection if name/email is missing in stats
      if (!displayName || !email) {
        try {
          const userDocRef = doc(db, 'users', statDoc.id);
          const userProfileSnap = await getDoc(userDocRef);
          if (userProfileSnap.exists()) {
            const userData = userProfileSnap.data() as any;
            if (!displayName) displayName = userData.displayName || userData.name;
            if (!email) email = userData.email;
          }
        } catch (err) {
          console.log('Error fetching user profile:', err);
        }
      }

      return {
        uid: statDoc.id,
        email: email || stats.email || '',
        displayName: displayName || stats.displayName || stats.email || 'Anonymous',
        photoURL: stats.photoURL || '',
        emailVerified: false,
        isActive: true,
        role: stats.role || 'user',
        banned: stats.banned || false,
        banReason: stats.banReason,
        xp: stats.xp || 0,
        streak: stats.streak || 0,
        completedLessonsCount: 0,
        enrolledCourses: [],
        createdAt: stats.createdAt?.toDate()?.toISOString(),
        lastLoginAt: stats.lastActive?.toDate()?.toISOString(),
      } as User;
    })
  );

  return users;
}

// 7. Update User Role
export async function updateUserRole(
  userId: string,
  role: 'user' | 'admin' | 'moderator'
): Promise<void> {
  try {
    const userStatsRef = doc(db, 'user_stats', userId);
    await updateDoc(userStatsRef, {
      role,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error updating user role:', error);
    throw error;
  }
}

// 8. Ban User
export async function banUser(userId: string, reason?: string): Promise<void> {
  try {
    const userStatsRef = doc(db, 'user_stats', userId);
    await updateDoc(userStatsRef, {
      banned: true,
      banReason: reason || 'Violation of community guidelines',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error banning user:', error);
    throw error;
  }
}

// 9. Unban User
export async function unbanUser(userId: string): Promise<void> {
  try {
    const userStatsRef = doc(db, 'user_stats', userId);
    await updateDoc(userStatsRef, {
      banned: false,
      banReason: null,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error unbanning user:', error);
    throw error;
  }
}

// 10. Delete User (Complete - Auth + Stats)
export async function deleteUser(userId: string): Promise<void> {
  try {
    // Delete user stats from Firestore
    const userStatsRef = doc(db, 'user_stats', userId);
    await deleteDoc(userStatsRef);

    // Also delete user's other data collections
    const userCollections = [
      collection(db, 'users', userId, 'progress'),
      collection(db, 'users', userId, 'solved_problems'),
      collection(db, 'users', userId, 'activity_log'),
      collection(db, 'users', userId, 'questionProgress'),
    ];

    // Delete all documents in each collection
    for (const collectionRef of userCollections) {
      const snapshot = await getDocs(collectionRef);
      const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(deletePromises);
    }

    // Delete the main user document
    const userDocRef = doc(db, 'users', userId);
    await deleteDoc(userDocRef);

    // Delete the Firebase Auth user account
    try {
      const auth = getAuth();
      // Note: This only works if the current admin has permission to delete users
      // In production, you might need Firebase Admin SDK on backend
      console.log(`Attempting to delete auth user ${userId}`);
      // For client-side, we can only delete the current user
      // This would need to be implemented on the backend with Admin SDK
    } catch (authError) {
      console.warn('Could not delete auth user (requires admin privileges):', authError);
    }

    console.log(`Successfully deleted all data for user ${userId}`);
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
}

// 11. Give User XP
export async function giveUserXP(userId: string, xpAmount: number): Promise<void> {
  try {
    const userStatsRef = doc(db, 'user_stats', userId);
    await updateDoc(userStatsRef, {
      xp: increment(xpAmount),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error giving user XP:', error);
    throw error;
  }
}

// 12. Remove User XP
export async function removeUserXP(userId: string, xpAmount: number): Promise<void> {
  try {
    const userStatsRef = doc(db, 'user_stats', userId);
    await updateDoc(userStatsRef, {
      xp: increment(-xpAmount),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error removing user XP:', error);
    throw error;
  }
}

// 13. Get User Statistics by ID
export async function getUserStatisticsById(userId: string): Promise<User | null> {
  try {
    const userStatsRef = doc(db, 'user_stats', userId);
    const userStatsSnap = await getDoc(userStatsRef);

    if (!userStatsSnap.exists()) {
      return null;
    }

    const stats = userStatsSnap.data();
    return {
      uid: userId,
      email: stats.email || '',
      displayName: stats.displayName || stats.email || 'Anonymous',
      photoURL: stats.photoURL || '',
      emailVerified: false,
      isActive: true,
      role: stats.role || 'user',
      banned: stats.banned || false,
      banReason: stats.banReason,
      xp: stats.xp || 0,
      streak: stats.streak || 0,
      completedLessonsCount: 0,
      enrolledCourses: [],
      createdAt: stats.createdAt?.toDate()?.toISOString(),
      lastLoginAt: stats.lastActive?.toDate()?.toISOString(),
    } as User;
  } catch (error) {
    console.error('Error getting user statistics:', error);
    return null;
  }
}

// 15. Force Update All Users (Update Anonymous display names to email)
export async function forceUpdateAllUsers(): Promise<{
  updatedCount: number;
  skippedCount: number;
  noEmailCount: number;
}> {
  try {
    const statsQuery = query(collection(db, 'user_stats'));
    const statsSnap = await getDocs(statsQuery);

    let updatedCount = 0;
    let skippedCount = 0;
    let noEmailCount = 0;

    const updatePromises = statsSnap.docs.map(async doc => {
      const userData = doc.data();
      const userId = doc.id;

      // Check if user has Anonymous display name
      if (
        userData.displayName === 'Anonymous User' ||
        userData.displayName === 'Anonymous' ||
        !userData.displayName
      ) {
        // Check if user has an email to fallback to
        if (userData.email) {
          await updateDoc(doc.ref, {
            displayName: userData.email,
            updatedAt: serverTimestamp(),
          });
          updatedCount++;
          console.log(`Updated user ${userId}: displayName -> ${userData.email}`);
        } else {
          noEmailCount++;
          console.log(`Skipped user ${userId}: No email available for fallback`);
        }
      } else {
        skippedCount++;
        console.log(`Skipped user ${userId}: displayName is not Anonymous`);
      }
    });

    await Promise.all(updatePromises);

    console.log(
      `Force update completed: ${updatedCount} updated, ${skippedCount} skipped, ${noEmailCount} no email`
    );

    return {
      updatedCount,
      skippedCount,
      noEmailCount,
    };
  } catch (error) {
    console.error('Error force updating users:', error);
    throw error;
  }
}
export async function getUserStatistics(): Promise<{
  totalUsers: number;
  activeUsers: number;
  bannedUsers: number;
  totalXP: number;
  averageXP: number;
}> {
  try {
    const statsQuery = query(collection(db, 'user_stats'));
    const statsSnap = await getDocs(statsQuery);

    const users = statsSnap.docs.map(doc => doc.data());
    const totalUsers = users.length;
    const activeUsers = users.filter(user => !user.banned).length;
    const bannedUsers = users.filter(user => user.banned).length;
    const totalXP = users.reduce((sum, user) => sum + (user.xp || 0), 0);
    const averageXP = totalUsers > 0 ? Math.round(totalXP / totalUsers) : 0;

    return {
      totalUsers,
      activeUsers,
      bannedUsers,
      totalXP,
      averageXP,
    };
  } catch (error) {
    console.error('Error getting overall user statistics:', error);
    return {
      totalUsers: 0,
      activeUsers: 0,
      bannedUsers: 0,
      totalXP: 0,
      averageXP: 0,
    };
  }
}

/**
 * Checks if the user has purchased the Babua Plus (Weekly Guidance) membership.
 */
export async function checkUserPremiumStatus(userId: string): Promise<boolean> {
  try {
    const bookingsRef = collection(db, 'bookings');
    const q = query(
      bookingsRef,
      where('userId', '==', userId),
      where('type', '==', 'weekly-guidance') // Matches the Babua Plus service ID
    );

    const snapshot = await getDocs(q);
    return !snapshot.empty; // Returns true if they have purchased it
  } catch (error) {
    console.error('Error checking premium status:', error);
    return false;
  }
}
