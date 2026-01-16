import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  deleteDoc,
  updateDoc,
  query, 
  where, 
  serverTimestamp,
  arrayUnion,
  increment
} from "firebase/firestore";
import { db } from "@/lib/firebase";

// --- Types ---
export interface Problem {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: string;
  description: string;
  examples?: string[];
  constraints?: string[];
  solution?: string;
  timeComplexity?: string;
  spaceComplexity?: string;
  relatedTopics?: string[];
}

export interface SolvedProblem {
  problemId: string;
  userId: string;
  solvedAt: string;
  timeTaken?: number; // in minutes
  attempts?: number;
}

// --- Practice Service ---

// Get all practice problems
export async function getAllProblems(): Promise<Problem[]> {
  try {
    const problemsRef = collection(db, "practice_problems");
    const problemsSnap = await getDocs(problemsRef);
    
    return problemsSnap.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Problem[];
  } catch (error) {
    console.error("Error fetching practice problems:", error);
    return [];
  }
}

// Get problems by category
export async function getProblemsByCategory(category: string): Promise<Problem[]> {
  try {
    const problemsQuery = query(
      collection(db, "practice_problems"),
      where("category", "==", category)
    );
    const problemsSnap = await getDocs(problemsQuery);
    
    return problemsSnap.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Problem[];
  } catch (error) {
    console.error("Error fetching problems by category:", error);
    return [];
  }
}

// Get user's solved problems
export async function getUserSolvedProblems(userId: string): Promise<number> {
  try {
    const solvedQuery = collection(db, "users", userId, "solved_problems");
    const solvedSnap = await getDocs(solvedQuery);
    return solvedSnap.size;
  } catch (error) {
    console.error("Error getting solved problems:", error);
    return 0;
  }
}

// Mark a problem as solved
export async function markProblemAsSolved(userId: string, problemId: string, timeTaken?: number, attempts?: number): Promise<void> {
  try {
    const solvedProblem: SolvedProblem = {
      problemId,
      userId,
      solvedAt: new Date().toISOString(),
      timeTaken,
      attempts
    };

    // Add to user's solved problems collection
    await addDoc(collection(db, "users", userId, "solved_problems"), {
      problemId,
      solvedAt: serverTimestamp(),
      timeTaken,
      attempts,
      timestamp: serverTimestamp()
    });

    // Update user stats (XP, streak, etc.)
    const userStatsRef = doc(db, "user_stats", userId);
    const xpReward = calculateXP(problemId);
    
    // This would typically be handled by a more sophisticated XP system
    // For now, we'll add basic XP for solving problems
    await updateDoc(userStatsRef, {
      xp: increment(xpReward),
      lastActive: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    console.log(`Problem ${problemId} marked as solved for user ${userId}`);
  } catch (error) {
    console.error("Error marking problem as solved:", error);
    throw error;
  }
}

// Calculate XP reward for a problem (based on difficulty)
function calculateXP(problemId: string): number {
  // This is a simplified calculation
  // In a real implementation, you'd fetch the problem and check its difficulty
  const baseXP = 10;
  const difficultyMultiplier = {
    'Easy': 1,
    'Medium': 2,
    'Hard': 3
  };
  
  // Default to Medium difficulty if we can't determine it
  return baseXP * (difficultyMultiplier['Medium'] || 2);
}

// Get problem statistics
export async function getProblemStats(userId: string): Promise<{
  totalSolved: number;
  totalAttempts: number;
  averageTime: number;
  difficultyBreakdown: { Easy: number; Medium: number; Hard: number };
}> {
  try {
    const solvedQuery = collection(db, "users", userId, "solved_problems");
    const solvedSnap = await getDocs(solvedQuery);
    
    const solvedProblems = solvedSnap.docs.map(doc => doc.data());
    const totalSolved = solvedSnap.size;
    const totalAttempts = solvedProblems.reduce((sum, problem) => sum + (problem.attempts || 1), 0);
    const totalTime = solvedProblems.reduce((sum, problem) => sum + (problem.timeTaken || 0), 0);
    const averageTime = totalSolved > 0 ? Math.round(totalTime / totalSolved) : 0;
    
    // Simplified difficulty breakdown (would need problem details for accurate calculation)
    const difficultyBreakdown = {
      Easy: Math.floor(totalSolved * 0.4),
      Medium: Math.floor(totalSolved * 0.4),
      Hard: Math.floor(totalSolved * 0.2)
    };

    return {
      totalSolved,
      totalAttempts,
      averageTime,
      difficultyBreakdown
    };
  } catch (error) {
    console.error("Error getting problem stats:", error);
    return {
      totalSolved: 0,
      totalAttempts: 0,
      averageTime: 0,
      difficultyBreakdown: { Easy: 0, Medium: 0, Hard: 0 }
    };
  }
}
