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
      return 0;
    }

    const stats = userStatsSnap.data();
    return stats.xp || 0; // Just return current XP
  } catch (error) {
    console.error('Error fetching user XP directly:', error);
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
      return { streak: 0, rank: 0 };
    }

    const stats = userStatsSnap.data();
    const streak = stats.streak || 0;

    // Calculate rank based on XP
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

// Get top users by XP
export async function getTopUsersByXP(limit: number = 10): Promise<User[]> {
  try {
    const allUsers = await getAllUsers();
    return allUsers.sort((a, b) => b.xp - a.xp).slice(0, limit);
  } catch (error) {
    console.error('Error getting top users by XP:', error);
    throw error;
  }
}
