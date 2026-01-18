import {
  collection,
  addDoc,
  getDocs,
  doc,
  deleteDoc,
  updateDoc,
  setDoc,
  query,
  where,
  serverTimestamp,
  arrayUnion,
  increment,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

// --- Types ---
export interface Problem {
  id: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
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

    return problemsSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Problem[];
  } catch (error) {
    console.error("Error fetching practice problems:", error);
    return [];
  }
}

// Get problems by category
export async function getProblemsByCategory(
  category: string,
): Promise<Problem[]> {
  try {
    const problemsQuery = query(
      collection(db, "practice_problems"),
      where("category", "==", category),
    );
    const problemsSnap = await getDocs(problemsQuery);

    return problemsSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Problem[];
  } catch (error) {
    console.error("Error fetching problems by category:", error);
    return [];
  }
}

// Get all solved problems with details (for debugging)
export async function getAllSolvedProblems(userId: string): Promise<any[]> {
  try {
    const solvedQuery = collection(db, "users", userId, "solved_problems");
    const solvedSnap = await getDocs(solvedQuery);

    const solvedProblems = solvedSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    console.log(`All solved problems for user ${userId}:`, solvedProblems);
    return solvedProblems;
  } catch (error) {
    console.error("Error getting all solved problems:", error);
    return [];
  }
}

// Get user's solved problems
export async function getUserSolvedProblems(userId: string): Promise<number> {
  try {
    const solvedQuery = collection(db, "users", userId, "solved_problems");
    const solvedSnap = await getDocs(solvedQuery);

    const solvedCount = solvedSnap.size;
    console.log(`Found ${solvedCount} solved problems for user ${userId}`);

    // Log the problem IDs for debugging
    if (solvedCount > 0) {
      const problemIds = solvedSnap.docs.map((doc) => doc.data().problemId);
      console.log(`Solved problem IDs: ${problemIds}`);

      // Log all solved problem details for better debugging
      solvedSnap.docs.forEach((doc) => {
        const data = doc.data();
        console.log(
          `Solved problem: ${data.problemId}, difficulty: ${data.difficulty}, solvedAt: ${data.solvedAt}`,
        );
      });
    }

    return solvedCount;
  } catch (error) {
    console.error("Error getting solved problems:", error);
    return 0;
  }
}

// Get user's solved problems by category/topic
export async function getTopicWiseProgressFromPractice(
  userId: string,
): Promise<any[]> {
  try {
    // Get all practice problems
    const allProblems = await getAllProblems();
    console.log(
      "All practice problems:",
      allProblems.map((p) => ({
        id: p.id,
        title: p.title,
        category: p.category,
      })),
    );

    // Get user's solved problems from PROGRESS collection (same as dashboard solved count)
    const solvedQuery = collection(db, "users", userId, "progress");
    const solvedSnap = await getDocs(solvedQuery);
    const solvedProblemIds = new Set(solvedSnap.docs.map((doc) => doc.id));
    console.log(
      "Solved problem IDs from progress:",
      Array.from(solvedProblemIds),
    );

    // Group problems by category
    const topicGroups: { [key: string]: any[] } = {};

    allProblems.forEach((problem) => {
      const category = problem.category || "General";
      if (!topicGroups[category]) {
        topicGroups[category] = [];
      }
      topicGroups[category].push(problem);
    });

    console.log(
      "Topic groups:",
      Object.keys(topicGroups).map((topic) => ({
        topic,
        count: topicGroups[topic].length,
      })),
    );

    // Calculate progress for each topic
    const topicProgress: any[] = [];

    Object.keys(topicGroups).forEach((topic) => {
      const topicProblems = topicGroups[topic];
      const totalProblems = topicProblems.length;
      const solvedProblems = topicProblems.filter((problem) =>
        solvedProblemIds.has(problem.id),
      ).length;

      console.log(`Topic ${topic}: ${solvedProblems}/${totalProblems} solved`);

      const progressPercentage =
        totalProblems > 0
          ? Math.round((solvedProblems / totalProblems) * 100)
          : 0;
      const xpEarned = solvedProblems * 10; // 10 XP per problem

      // Get all related topics/patterns for this category
      const allPatterns: string[] = [];
      topicProblems.forEach((problem) => {
        if (problem.relatedTopics && Array.isArray(problem.relatedTopics)) {
          allPatterns.push(...problem.relatedTopics);
        }
      });

      topicProgress.push({
        topic: topic,
        totalVideos: totalProblems, // Reuse field name for compatibility
        watchedVideos: solvedProblems, // Reuse field name for compatibility
        progressPercentage,
        xpEarned,
        patterns: [...new Set(allPatterns)], // Remove duplicates
      });
    });

    // Sort by progress percentage (descending)
    return topicProgress.sort(
      (a, b) => b.progressPercentage - a.progressPercentage,
    );
  } catch (error) {
    console.error("Error getting topic-wise progress from practice:", error);
    return [];
  }
}

// Get weak topics based on practice arena performance
export async function getWeakTopicsFromPractice(
  userId: string,
): Promise<any[]> {
  try {
    const topicProgress = await getTopicWiseProgressFromPractice(userId);

    // Filter topics with low progress (< 50%) and have some problems
    const weakTopics = topicProgress
      .filter((topic) => topic.progressPercentage < 50 && topic.totalVideos > 0)
      .slice(0, 5) // Top 5 weak topics
      .map((topic) => ({
        name: topic.topic,
        reason:
          topic.progressPercentage < 25 ? "Very Low Progress" : "Low Progress",
        progressPercentage: topic.progressPercentage,
        totalVideos: topic.totalVideos, // Reuse field name for compatibility
        watchedVideos: topic.watchedVideos, // Reuse field name for compatibility
      }));

    return weakTopics;
  } catch (error) {
    console.error("Error getting weak topics from practice:", error);
    return [];
  }
}

// Initialize sample practice problems with topics and categories
export async function initializeSamplePracticeProblems(): Promise<void> {
  try {
    const problemsRef = collection(db, "practice_problems");
    const problemsSnap = await getDocs(problemsRef);

    // Only add sample data if no problems exist
    if (problemsSnap.size === 0) {
      console.log("No practice problems found, adding sample data");

      const sampleProblems = [
        {
          id: "two-sum", // Use consistent ID
          title: "Two Sum",
          category: "Arrays",
          difficulty: "Easy",
          description: "Find two numbers that add up to a target sum",
          relatedTopics: ["Hashing", "Two Pointers"],
          timeComplexity: "O(n)",
          spaceComplexity: "O(n)",
        },
        {
          id: "binary-search", // Use consistent ID
          title: "Binary Search",
          category: "Searching",
          difficulty: "Easy",
          description: "Search for a target in a sorted array",
          relatedTopics: ["Divide and Conquer"],
          timeComplexity: "O(log n)",
          spaceComplexity: "O(1)",
        },
        {
          id: "merge-sorted-arrays", // Use consistent ID
          title: "Merge Sorted Arrays",
          category: "Arrays",
          difficulty: "Medium",
          description: "Merge two sorted arrays into one sorted array",
          relatedTopics: ["Two Pointers", "Sorting"],
          timeComplexity: "O(n + m)",
          spaceComplexity: "O(n + m)",
        },
        {
          id: "validate-bst", // Use consistent ID
          title: "Validate BST",
          category: "Trees",
          difficulty: "Medium",
          description: "Validate if a binary tree is a valid BST",
          relatedTopics: ["Binary Tree", "Recursion"],
          timeComplexity: "O(n)",
          spaceComplexity: "O(h)",
        },
        {
          id: "word-ladder", // Use consistent ID
          title: "Word Ladder",
          category: "Graph",
          difficulty: "Hard",
          description:
            "Find the shortest transformation sequence from beginWord to endWord",
          relatedTopics: ["BFS", "Graph Traversal"],
          timeComplexity: "O(N * M^2)",
          spaceComplexity: "O(N * M^2)",
        },
        {
          id: "longest-increasing-subsequence", // Use consistent ID
          title: "Longest Increasing Subsequence",
          category: "Dynamic Programming",
          difficulty: "Medium",
          description:
            "Find the length of the longest strictly increasing subsequence",
          relatedTopics: ["DP", "Binary Search"],
          timeComplexity: "O(n^2)",
          spaceComplexity: "O(n)",
        },
        {
          id: "reverse-linked-list", // Use consistent ID
          title: "Reverse Linked List",
          category: "Linked List",
          difficulty: "Easy",
          description: "Reverse a singly linked list",
          relatedTopics: ["Pointers", "Iteration"],
          timeComplexity: "O(n)",
          spaceComplexity: "O(1)",
        },
        {
          id: "valid-parentheses", // Use consistent ID
          title: "Valid Parentheses",
          category: "Stack",
          difficulty: "Easy",
          description: "Check if parentheses are valid",
          relatedTopics: ["Stack", "String"],
          timeComplexity: "O(n)",
          spaceComplexity: "O(n)",
        },
      ];

      for (const problem of sampleProblems) {
        await setDoc(doc(problemsRef, problem.id), {
          // Use setDoc with specific ID
          ...problem,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      console.log(`Added ${sampleProblems.length} sample practice problems`);
    }
  } catch (error) {
    console.error("Error initializing sample practice problems:", error);
  }
}
export async function initializeSampleSolvedProblems(
  userId: string,
): Promise<void> {
  try {
    const solvedQuery = collection(db, "users", userId, "solved_problems");
    const solvedSnap = await getDocs(solvedQuery);

    // Only add sample data if no solved problems exist
    if (solvedSnap.size === 0) {
      console.log(
        `No solved problems found for user ${userId}, adding sample data`,
      );

      const sampleProblems = [
        { problemId: "two-sum", difficulty: "Easy" },
        { problemId: "binary-search", difficulty: "Easy" },
        { problemId: "merge-sorted-arrays", difficulty: "Medium" },
        { problemId: "validate-bst", difficulty: "Medium" },
        { problemId: "word-ladder", difficulty: "Hard" },
        { problemId: "longest-increasing-subsequence", difficulty: "Medium" },
        { problemId: "reverse-linked-list", difficulty: "Easy" },
        { problemId: "valid-parentheses", difficulty: "Easy" },
      ];

      for (const problem of sampleProblems) {
        await addDoc(collection(db, "users", userId, "solved_problems"), {
          problemId: problem.problemId,
          difficulty: problem.difficulty,
          solvedAt: serverTimestamp(),
          timeTaken: Math.floor(Math.random() * 30) + 5, // 5-35 minutes
          attempts: Math.floor(Math.random() * 3) + 1, // 1-3 attempts
          timestamp: serverTimestamp(),
        });
      }

      console.log(
        `Added ${sampleProblems.length} sample solved problems for user ${userId}`,
      );
    }
  } catch (error) {
    console.error("Error initializing sample solved problems:", error);
  }
}

// Mark a problem as solved
export async function markProblemAsSolved(
  userId: string,
  problemId: string,
  timeTaken?: number,
  attempts?: number,
): Promise<void> {
  try {
    const solvedProblem: SolvedProblem = {
      problemId,
      userId,
      solvedAt: new Date().toISOString(),
      timeTaken,
      attempts,
    };

    // Add to user's solved problems collection
    await addDoc(collection(db, "users", userId, "solved_problems"), {
      problemId,
      solvedAt: serverTimestamp(),
      timeTaken,
      attempts,
      timestamp: serverTimestamp(),
    });

    // Update user stats (XP, streak, etc.)
    const userStatsRef = doc(db, "user_stats", userId);
    const xpReward = calculateXP(problemId);

    // This would typically be handled by a more sophisticated XP system
    // For now, we'll add basic XP for solving problems
    await updateDoc(userStatsRef, {
      xp: increment(xpReward),
      lastActive: serverTimestamp(),
      updatedAt: serverTimestamp(),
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
    Easy: 1,
    Medium: 2,
    Hard: 3,
  };

  // Default to Medium difficulty if we can't determine it
  return baseXP * (difficultyMultiplier["Medium"] || 2);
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

    const solvedProblems = solvedSnap.docs.map((doc) => doc.data());
    const totalSolved = solvedSnap.size;
    const totalAttempts = solvedProblems.reduce(
      (sum, problem) => sum + (problem.attempts || 1),
      0,
    );
    const totalTime = solvedProblems.reduce(
      (sum, problem) => sum + (problem.timeTaken || 0),
      0,
    );
    const averageTime =
      totalSolved > 0 ? Math.round(totalTime / totalSolved) : 0;

    // Simplified difficulty breakdown (would need problem details for accurate calculation)
    const difficultyBreakdown = {
      Easy: Math.floor(totalSolved * 0.4),
      Medium: Math.floor(totalSolved * 0.4),
      Hard: Math.floor(totalSolved * 0.2),
    };

    return {
      totalSolved,
      totalAttempts,
      averageTime,
      difficultyBreakdown,
    };
  } catch (error) {
    console.error("Error getting problem stats:", error);
    return {
      totalSolved: 0,
      totalAttempts: 0,
      averageTime: 0,
      difficultyBreakdown: { Easy: 0, Medium: 0, Hard: 0 },
    };
  }
}
