import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
  orderBy,
  limit,
  increment,
  DocumentSnapshot,
  getDoc,
  setDoc,
  arrayUnion,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';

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

export interface UserStats {
  xp: number;
  streak: number;
  rank: number;
  completedLessonsCount: number;
}

// --- Helper: Sanitize Firestore Data ---
const sanitizeUserData = (doc: DocumentSnapshot) => {
  const data = doc.data();
  if (!data) return null;
  return {
    uid: doc.id,
    ...data,
    createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : null,
    lastLoginAt: data.lastLoginAt?.toDate ? data.lastLoginAt.toDate().toISOString() : null,
  };
};

// --- USER MANAGEMENT OPERATIONS ---

// Get all users with their stats
export async function getAllUsers(): Promise<User[]> {
  try {
    // Get user stats
    const statsQuery = query(collection(db, 'user_stats'), orderBy('xp', 'desc'));
    const statsSnap = await getDocs(statsQuery);
    const statsMap = new Map();

    statsSnap.forEach(doc => {
      statsMap.set(doc.id, doc.data());
    });

    // Get basic user info from users collection (contains email from Google Auth)
    const usersQuery = query(collection(db, 'users'));
    const usersSnap = await getDocs(usersQuery);
    const usersMap = new Map();

    usersSnap.forEach(doc => {
      usersMap.set(doc.id, doc.data());
    });

    // Get basic user info from Firebase Auth or user_profiles collection
    // Since we're using Firebase Auth, we'll get user data from user_stats and any additional profiles
    const users: User[] = [];

    statsSnap.forEach(doc => {
      const stats = doc.data();
      const userInfo = usersMap.get(doc.id) || {};
      const user: User = {
        uid: doc.id,
        email: stats.email || userInfo.email || 'No email',
        displayName: stats.displayName || userInfo.name || 'Anonymous User',
        photoURL: stats.photoURL || userInfo.photoURL || '',
        emailVerified: stats.emailVerified || false,
        createdAt: stats.createdAt?.toDate ? stats.createdAt.toDate().toISOString() : null,
        lastLoginAt: stats.lastActive?.toDate ? stats.lastActive.toDate().toISOString() : null,
        isActive: true,
        role: stats.role || 'user',
        banned: stats.banned || false,
        banReason: stats.banReason || '',
        xp: stats.xp || 0, // Use common XP
        streak: stats.streak || 0,
        completedLessonsCount: 0,
        enrolledCourses: [],
      };
      users.push(user);
    });

    return users;
  } catch (error) {
    console.error('Error fetching all users:', error);
    throw error;
  }
}

// Get user by ID with full details
export async function getUserById(userId: string): Promise<User | null> {
  try {
    const userStatsRef = doc(db, 'user_stats', userId);
    const userStatsSnap = await getDoc(userStatsRef);

    if (!userStatsSnap.exists()) {
      return null;
    }

    const stats = userStatsSnap.data();

    // Get user info from users collection (contains Google Auth data)
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    const userInfo = userSnap.exists() ? userSnap.data() : {};

    // Get enrolled courses
    const progressQuery = query(collection(db, 'users', userId, 'progress'));
    const progressSnap = await getDocs(progressQuery);
    const enrolledCourses = progressSnap.docs.map(doc => doc.id);

    // Get completed lessons count
    let completedLessonsCount = 0;
    progressSnap.forEach(doc => {
      const data = doc.data();
      if (data.completedLessons && Array.isArray(data.completedLessons)) {
        completedLessonsCount += data.completedLessons.length;
      }
    });

    const user: User = {
      uid: userId,
      email: stats.email || userInfo.email || 'No email',
      displayName: stats.displayName || userInfo.name || 'Anonymous User',
      photoURL: stats.photoURL || userInfo.photoURL || '',
      emailVerified: stats.emailVerified || false,
      createdAt: stats.createdAt?.toDate ? stats.createdAt.toDate().toISOString() : null,
      lastLoginAt: stats.lastActive?.toDate ? stats.lastActive.toDate().toISOString() : null,
      isActive: true,
      role: stats.role || 'user',
      banned: stats.banned || false,
      banReason: stats.banReason || '',
      xp: stats.xp || 0, // Use common XP
      streak: stats.streak || 0,
      completedLessonsCount,
      enrolledCourses,
    };

    return user;
  } catch (error) {
    console.error('Error fetching user by ID:', error);
    throw error;
  }
}

// Update user role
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

// Ban/Unban user
export async function banUser(userId: string, banReason?: string): Promise<void> {
  try {
    const userStatsRef = doc(db, 'user_stats', userId);
    await updateDoc(userStatsRef, {
      banned: true,
      banReason: banReason || 'Violation of community guidelines',
      bannedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error banning user:', error);
    throw error;
  }
}

export async function unbanUser(userId: string): Promise<void> {
  try {
    const userStatsRef = doc(db, 'user_stats', userId);
    await updateDoc(userStatsRef, {
      banned: false,
      banReason: '',
      bannedAt: null,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error unbanning user:', error);
    throw error;
  }
}

// Delete user (admin only - use with caution)
export async function deleteUser(userId: string): Promise<void> {
  if (
    typeof window !== 'undefined' &&
    !confirm(
      '⚠️ DANGER: This will permanently delete all user data including progress, stats, and activity logs. This action cannot be undone. Continue?'
    )
  ) {
    return;
  }

  try {
    // Delete user stats
    const userStatsRef = doc(db, 'user_stats', userId);
    await deleteDoc(userStatsRef);

    // Delete user progress
    const progressQuery = query(collection(db, 'users', userId, 'progress'));
    const progressSnap = await getDocs(progressQuery);
    const deletePromises = progressSnap.docs.map(doc => deleteDoc(doc.ref));
    await Promise.all(deletePromises);

    // Delete user activity logs
    const activityQuery = query(collection(db, 'users', userId, 'activity_log'));
    const activitySnap = await getDocs(activityQuery);
    const activityDeletePromises = activitySnap.docs.map(doc => deleteDoc(doc.ref));
    await Promise.all(activityDeletePromises);

    // Delete solved problems
    const solvedQuery = query(collection(db, 'users', userId, 'solved_problems'));
    const solvedSnap = await getDocs(solvedQuery);
    const solvedDeletePromises = solvedSnap.docs.map(doc => deleteDoc(doc.ref));
    await Promise.all(solvedDeletePromises);

    console.log(`User ${userId} and all associated data deleted successfully`);
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
}

// XP Management
export async function giveUserXP(
  userId: string,
  amount: number,
  reason: string = 'Admin bonus'
): Promise<void> {
  try {
    if (amount <= 0) {
      throw new Error('XP amount must be positive');
    }

    // Get current XP first
    const userStatsRef = doc(db, 'user_stats', userId);
    const userStatsSnap = await getDoc(userStatsRef);

    let currentXP = 0;
    if (userStatsSnap.exists()) {
      const data = userStatsSnap.data();
      currentXP = data.xp || 0;
    }

    // Add to current XP
    const newXP = currentXP + amount;

    // Update global stats with new total XP
    await setDoc(
      userStatsRef,
      {
        xp: newXP, // Set to new total
        lastActive: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    // Log the XP grant
    const dateKey = new Date().toISOString().split('T')[0];
    const activityRef = doc(db, 'users', userId, 'activity_log', dateKey);

    await setDoc(
      activityRef,
      {
        count: increment(1),
        events: arrayUnion({
          type: 'admin_bonus',
          title: `${reason} (+${amount} XP)`,
          amount: amount,
          time: new Date().toISOString(),
        }),
        timestamp: serverTimestamp(),
      },
      { merge: true }
    );

    console.log(`Added ${amount} XP to user ${userId}. New total: ${newXP} XP`);
  } catch (error) {
    console.error('Error giving user XP:', error);
    throw error;
  }
}

export async function removeUserXP(
  userId: string,
  amount: number,
  reason: string = 'Admin penalty'
): Promise<void> {
  try {
    if (amount <= 0) {
      throw new Error('XP amount must be positive');
    }

    // Get current XP first
    const userStatsRef = doc(db, 'user_stats', userId);
    const userStatsSnap = await getDoc(userStatsRef);

    if (!userStatsSnap.exists()) {
      throw new Error('User not found');
    }

    const currentXP = userStatsSnap.data().xp || 0;
    const newXP = Math.max(0, currentXP - amount);

    // Update global stats with new total XP
    await updateDoc(userStatsRef, {
      xp: newXP, // Set to new total
      lastActive: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Log the XP removal
    const dateKey = new Date().toISOString().split('T')[0];
    const activityRef = doc(db, 'users', userId, 'activity_log', dateKey);

    await setDoc(
      activityRef,
      {
        count: increment(1),
        events: arrayUnion({
          type: 'admin_penalty',
          title: `${reason} (-${amount} XP)`,
          amount: -amount,
          time: new Date().toISOString(),
        }),
        timestamp: serverTimestamp(),
      },
      { merge: true }
    );

    console.log(`Removed ${amount} XP from user ${userId}. New total: ${newXP} XP`);
  } catch (error) {
    console.error('Error removing user XP:', error);
    throw error;
  }
}

// Get user XP directly without recalculation (for dashboard display)
export async function getUserXPDirect(userId: string): Promise<number> {
  try {
    const userStatsRef = doc(db, 'user_stats', userId);
    const userStatsSnap = await getDoc(userStatsRef);

    if (!userStatsSnap.exists()) {
      // If no stats exist, calculate XP from activities
      return calculateUserXPFromActivities(userId);
    }

    const stats = userStatsSnap.data();
    let storedXP = stats.xp || 0;
    
    // If XP is 0, try to calculate from activities
    if (storedXP === 0) {
      const calculatedXP = await calculateUserXPFromActivities(userId);
      storedXP = calculatedXP;
      
      // Update the stored XP
      await updateDoc(userStatsRef, { 
        xp: storedXP,
        lastActive: serverTimestamp()
      });
    }
    
    return storedXP;
  } catch (error) {
    console.error('Error fetching user XP directly:', error);
    return 0;
  }
}

// Calculate user XP from all activities
async function calculateUserXPFromActivities(userId: string): Promise<number> {
  try {
    let totalXP = 0;
    
    // Get completed lessons XP
    const progressQuery = query(collection(db, "users", userId, "progress"));
    const progressSnap = await getDocs(progressQuery);
    
    progressSnap.forEach(doc => {
      const data = doc.data();
      if (data.completedLessons && Array.isArray(data.completedLessons)) {
        totalXP += data.completedLessons.length * 20; // 20 XP per lesson
      }
    });
    
    // Get solved problems XP
    const solvedQuery = query(collection(db, "users", userId, "solved_problems"));
    const solvedSnap = await getDocs(solvedQuery);
    totalXP += solvedSnap.size * 10; // 10 XP per problem
    
    // Get activity log for additional XP (video watching, etc.)
    const activityQuery = query(collection(db, "users", userId, "activity_log"));
    const activitySnap = await getDocs(activityQuery);
    
    activitySnap.forEach(doc => {
      const data = doc.data();
      if (data.events && Array.isArray(data.events)) {
        data.events.forEach((event: any) => {
          switch (event.type) {
            case 'video':
            case 'marked_video':
              totalXP += 20; // 20 XP per video activity
              break;
            case 'hackathon':
              // Hackathon XP varies by rank
              if (event.title?.includes('Rank 1')) totalXP += 500;
              else if (event.title?.includes('Rank 2')) totalXP += 200;
              else if (event.title?.includes('Rank 3')) totalXP += 100;
              break;
            case 'cohort':
              totalXP += 100; // 100 XP per cohort completion
              break;
          }
        });
      }
    });
    
    console.log(`Calculated XP for user ${userId}: ${totalXP}`);
    return totalXP;
  } catch (error) {
    console.error("Error calculating user XP from activities:", error);
    return 0;
  }
}

// User Statistics
export async function getUserStatistics(): Promise<{
  totalUsers: number;
  activeUsers: number;
  bannedUsers: number;
  totalXP: number;
  averageXP: number;
}> {
  try {
    const users = await getAllUsers();

    const totalUsers = users.length;
    const activeUsers = users.filter(user => !user.banned).length;
    const bannedUsers = users.filter(user => user.banned).length;
    const totalXP = users.reduce((sum, user) => sum + user.xp, 0);
    const averageXP = totalUsers > 0 ? Math.round(totalXP / totalUsers) : 0;

    return {
      totalUsers,
      activeUsers,
      bannedUsers,
      totalXP,
      averageXP,
    };
  } catch (error) {
    console.error('Error getting user statistics:', error);
    throw error;
  }
}

// Search users by name or email
export async function searchUsers(searchTerm: string): Promise<User[]> {
  try {
    const allUsers = await getAllUsers();
    const filteredUsers = allUsers.filter(
      user =>
        user.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    return filteredUsers;
  } catch (error) {
    console.error('Error searching users:', error);
    throw error;
  }
}

// Get users by role
export async function getUsersByRole(role: 'user' | 'admin' | 'moderator'): Promise<User[]> {
  try {
    const allUsers = await getAllUsers();
    return allUsers.filter(user => user.role === role);
  } catch (error) {
    console.error('Error getting users by role:', error);
    throw error;
  }
}

// Get user stats (streak and rank)
export async function getUserStats(
  userId: string,
  user: any
): Promise<{ streak: number; rank: number }> {
  try {
    const userStatsRef = doc(db, 'user_stats', userId);
    const userStatsSnap = await getDoc(userStatsRef);

    if (!userStatsSnap.exists()) {
      console.log(`No user stats found for ${userId}, calculating from activity`);
      // Calculate streak from activity if no stats exist
      return calculateUserStreakAndRank(userId);
    }

    const stats = userStatsSnap.data();
    let streak = stats.streak || 0;
    
    // If streak is 0, try to calculate from activity
    if (streak === 0) {
      const calculatedStats = await calculateUserStreakAndRank(userId);
      streak = calculatedStats.streak;
      
      // Update the stored streak
      await updateDoc(userStatsRef, { 
        streak: streak,
        lastActive: serverTimestamp()
      });
    }
    
    console.log(`Found streak for ${userId}: ${streak}`);

    // Calculate rank based on XP
    const allUsersQuery = query(collection(db, 'user_stats'), orderBy('xp', 'desc'));
    const allUsersSnap = await getDocs(allUsersQuery);

    const userDocs = allUsersSnap.docs;
    const rank = userDocs.findIndex(doc => doc.id === userId) + 1;
    console.log(`Calculated rank for ${userId}: ${rank} out of ${userDocs.length} users`);

    return { streak, rank };
  } catch (error) {
    console.error('Error fetching user stats:', error);
    return { streak: 0, rank: 0 };
  }
}

// Helper function to calculate streak from activity
async function calculateUserStreakAndRank(userId: string): Promise<{ streak: number; rank: number }> {
  try {
    // Get activity log for streak calculation
    const activityRef = collection(db, "users", userId, "activity_log");
    const activitySnap = await getDocs(activityRef);
    
    const activityDates = activitySnap.docs
      .map(d => d.data().timestamp?.toDate())
      .filter(Boolean) as Date[];
    
    // Calculate streak using the same logic as progress.service
    const streak = calculateStreak(activityDates);
    
    // Calculate rank
    const allUsersQuery = query(collection(db, "user_stats"), orderBy("xp", "desc"));
    const allUsersSnap = await getDocs(allUsersQuery);
    const userDocs = allUsersSnap.docs;
    const rank = userDocs.findIndex(doc => doc.id === userId) + 1;
    
    return { streak, rank: Math.max(1, rank) };
  } catch (error) {
    console.error("Error calculating user streak and rank:", error);
    return { streak: 0, rank: 0 };
  }
}

// Streak calculation function (copied from progress.service)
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

// Initialize user stats if they don't exist
export async function initializeUserStats(userId: string, userData: { displayName?: string; photoURL?: string; email?: string }): Promise<void> {
  try {
    const userStatsRef = doc(db, "user_stats", userId);
    const userStatsSnap = await getDoc(userStatsRef);
    
    if (!userStatsSnap.exists()) {
      // Calculate initial XP and streak
      const initialXP = await calculateUserXPFromActivities(userId);
      const streakData = await calculateUserStreakAndRank(userId);
      
      await setDoc(userStatsRef, {
        displayName: userData.displayName || 'Anonymous User',
        photoURL: userData.photoURL || '',
        email: userData.email || '',
        xp: initialXP,
        streak: streakData.streak,
        role: 'user',
        banned: false,
        createdAt: serverTimestamp(),
        lastActive: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      console.log(`Initialized stats for user ${userId} with XP: ${initialXP}, Streak: ${streakData.streak}`);
    }
  } catch (error) {
    console.error("Error initializing user stats:", error);
    throw error;
  }
}
export async function getTopUsersByXP(limit: number = 10): Promise<User[]> {
  try {
    const allUsers = await getAllUsers();
    return allUsers.sort((a, b) => b.xp - a.xp).slice(0, limit);
  } catch (error) {
    console.error('Error getting top users by XP:', error);
    throw error;
  }
}
