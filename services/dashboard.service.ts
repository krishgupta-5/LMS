import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  DocumentSnapshot,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { listPublishedLessonsByCourseId } from './lessons.service';
import { listPublishedModulesByCourseId } from './modules.service';
import { checkUserPremiumStatus } from './users.service';

// --- Types ---
export interface TopicProgress {
  topic: string;
  totalVideos: number;
  watchedVideos: number;
  progressPercentage: number;
  xpEarned: number;
  patterns?: string[];
}

export interface WeakTopic {
  name: string;
  reason: string;
  progressPercentage: number;
  totalVideos: number;
  watchedVideos: number;
}

export interface WeeklyActivity {
  day: string;
  activity: number;
}

export interface PlatformStats {
  avgTimeOnPlatform: number; // in minutes
  totalWatchTime: number; // in minutes
  lastActiveDate: string;
}

export interface ProblemStats {
  totalSolved: number;
  easy: number;
  medium: number;
  hard: number;
}

// --- Helper Functions ---
const sanitizeData = (doc: DocumentSnapshot) => {
  const data = doc.data();
  if (!data) return null;
  return {
    id: doc.id,
    ...data,
    createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : null,
    updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : null,
  };
};

// Extract topic from lesson title and metadata
const extractTopicFromLesson = (lesson: any): string => {
  // Try to extract topic from title or module
  const title = lesson.title?.toLowerCase() || '';
  const description = lesson.description?.toLowerCase() || '';

  // Common DSA topics
  const topics = [
    'arrays',
    'strings',
    'linked list',
    'stack',
    'queue',
    'tree',
    'binary tree',
    'graph',
    'dynamic programming',
    'dp',
    'recursion',
    'backtracking',
    'sorting',
    'searching',
    'binary search',
    'hashing',
    'heap',
    'trie',
    'greedy',
    'sliding window',
    'two pointers',
    'math',
    'bit manipulation',
  ];

  for (const topic of topics) {
    if (title.includes(topic) || description.includes(topic)) {
      return topic.charAt(0).toUpperCase() + topic.slice(1);
    }
  }

  // Default fallback
  return 'General';
};

// Extract patterns from lesson
const extractPatternsFromLesson = (lesson: any): string[] => {
  const patterns: string[] = [];
  const title = lesson.title?.toLowerCase() || '';
  const description = lesson.description?.toLowerCase() || '';

  // Common DSA patterns
  const patternKeywords = [
    'sliding window',
    'two pointers',
    'fast slow',
    'merge intervals',
    'cyclic sort',
    'in-place reversal',
    'tree bfs',
    'tree dfs',
    'backtracking',
    'dynamic programming',
    'knapsack',
    'unbounded knapsack',
    'fibonacci',
    'palindromic',
    'longest common substring',
    'top k elements',
    'k-way merge',
    'topological sort',
    'modified binary search',
    'simple binary search',
    'breadth first search',
    'depth first search',
    'dijkstra',
    'bellman ford',
    'floyd warshall',
    'minimum spanning tree',
    'kruskal',
    'prim',
  ];

  patternKeywords.forEach(pattern => {
    if (title.includes(pattern) || description.includes(pattern)) {
      patterns.push(pattern.charAt(0).toUpperCase() + pattern.slice(1));
    }
  });

  return patterns;
};

// --- Main Functions ---

// Get topic-wise progress for a user
export async function getTopicWiseProgress(
  userId: string,
  courseId: string
): Promise<TopicProgress[]> {
  try {
    // Get all lessons for the course
    const lessons = await listPublishedLessonsByCourseId(courseId);

    // Get user's video progress
    const progressRef = doc(db, 'users', userId, 'progress', courseId);
    const progressSnap = await getDoc(progressRef);
    const userProgress = progressSnap.exists() ? progressSnap.data() : {};
    const completedLessons = userProgress.completedLessons || [];

    // Group lessons by topic
    const topicGroups: { [key: string]: any[] } = {};

    lessons.forEach(lesson => {
      const topic = extractTopicFromLesson(lesson);
      if (!topicGroups[topic]) {
        topicGroups[topic] = [];
      }
      topicGroups[topic].push(lesson);
    });

    // Calculate progress for each topic
    const topicProgress: TopicProgress[] = [];

    Object.keys(topicGroups).forEach(topic => {
      const topicLessons = topicGroups[topic];
      const totalVideos = topicLessons.length;
      const watchedVideos = topicLessons.filter(lesson =>
        completedLessons.includes(lesson.id)
      ).length;

      const progressPercentage =
        totalVideos > 0 ? Math.round((watchedVideos / totalVideos) * 100) : 0;
      const xpEarned = watchedVideos * 20; // 20 XP per video

      // Extract all patterns for this topic
      const allPatterns: string[] = [];
      topicLessons.forEach(lesson => {
        allPatterns.push(...extractPatternsFromLesson(lesson));
      });

      topicProgress.push({
        topic,
        totalVideos,
        watchedVideos,
        progressPercentage,
        xpEarned,
        patterns: [...new Set(allPatterns)], // Remove duplicates
      });
    });

    // Sort by progress percentage (descending)
    return topicProgress.sort((a, b) => b.progressPercentage - a.progressPercentage);
  } catch (error) {
    console.error('Error getting topic-wise progress:', error);
    return [];
  }
}

// Get weak topics based on progress
export async function getWeakTopics(userId: string, courseId: string): Promise<WeakTopic[]> {
  try {
    const topicProgress = await getTopicWiseProgress(userId, courseId);

    // Filter topics with low progress (< 50%) and have some videos
    const weakTopics = topicProgress
      .filter(topic => topic.progressPercentage < 50 && topic.totalVideos > 0)
      .slice(0, 5) // Top 5 weak topics
      .map(topic => ({
        name: topic.topic,
        reason: topic.progressPercentage < 25 ? 'Very Low Progress' : 'Low Progress',
        progressPercentage: topic.progressPercentage,
        totalVideos: topic.totalVideos,
        watchedVideos: topic.watchedVideos,
      }));

    return weakTopics;
  } catch (error) {
    console.error('Error getting weak topics:', error);
    return [];
  }
}

// Get weekly activity for the last 7 days
export async function getWeeklyActivity(userId: string): Promise<WeeklyActivity[]> {
  try {
    const activityRef = collection(db, 'users', userId, 'activity_log');
    const activitySnap = await getDocs(activityRef);

    const weeklyData: WeeklyActivity[] = [];
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();

    // Get activity for the last 7 days
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateKey = date.toISOString().split('T')[0];
      const dayName = days[date.getDay()];

      // Find activity for this date
      const dayActivity = activitySnap.docs.find(doc => doc.id === dateKey);
      const activityCount = dayActivity?.data()?.count || 0;

      weeklyData.push({
        day: dayName,
        activity: activityCount,
      });
    }

    return weeklyData;
  } catch (error) {
    console.error('Error getting weekly activity:', error);
    return [];
  }
}

// Get platform statistics
export async function getPlatformStats(userId: string): Promise<PlatformStats> {
  try {
    const userStatsRef = doc(db, 'user_stats', userId);
    const userStatsSnap = await getDoc(userStatsRef);

    if (!userStatsSnap.exists()) {
      return {
        avgTimeOnPlatform: 0,
        totalWatchTime: 0,
        lastActiveDate: new Date().toISOString().split('T')[0],
      };
    }

    const stats = userStatsSnap.data();

    // Calculate average time based on activity (simplified calculation)
    // In a real implementation, you'd track actual time spent
    const avgTimeOnPlatform = Math.max(12, Math.floor((stats.xp || 0) / 50)); // Rough estimate

    return {
      avgTimeOnPlatform,
      totalWatchTime: avgTimeOnPlatform * 30, // Assume 30 days of activity
      lastActiveDate:
        stats.lastActive?.toDate().toISOString().split('T')[0] ||
        new Date().toISOString().split('T')[0],
    };
  } catch (error) {
    console.error('Error getting platform stats:', error);
    return {
      avgTimeOnPlatform: 0,
      totalWatchTime: 0,
      lastActiveDate: new Date().toISOString().split('T')[0],
    };
  }
}

// Get upcoming events for a user
export async function getUpcomingEvents(userId: string): Promise<any[]> {
  try {
    const events: any[] = [];
    const now = new Date();

    // 1. Fetch Standard Events (Live Classes/Webinars)
    // Assuming you have an 'events' collection for general cohort schedules
    try {
      const eventsRef = collection(db, 'users', userId, 'events');
      const eventsSnap = await getDocs(eventsRef);

      eventsSnap.docs.forEach(doc => {
        const data = doc.data();
        const eventDate = data.date?.toDate ? data.date.toDate() : new Date(data.date);

        if (eventDate > now) {
          events.push({
            id: doc.id,
            type: data.type || 'meeting', // 'live_class' | 'meeting'
            title: data.title || 'Event',
            time: formatEventTime(eventDate),
            rawDate: eventDate,
            btnText: data.type === 'live_class' ? 'Join Now' : 'Set Reminder',
          });
        }
      });
    } catch (e) {
      console.log('No standard events found or error fetching them.');
    }

    // 2. Fetch Babua Plus Paid Bookings
    const bookingsRef = collection(db, 'bookings');
    // We fetch all user bookings and filter for future dates in JS
    // to avoid complex composite index issues for now.
    const bookingsQuery = query(bookingsRef, where('userId', '==', userId));

    const bookingsSnap = await getDocs(bookingsQuery);

    bookingsSnap.docs.forEach(doc => {
      const data = doc.data();

      // Improved date parsing - handle various date/time formats
      let bookingDate;
      if (data.bookingDate && data.bookingTime) {
        // Try to parse combined date and time
        const dateString = `${data.bookingDate} ${data.bookingTime}`;
        bookingDate = new Date(dateString);

        // If parsing failed, try alternative formats
        if (isNaN(bookingDate.getTime())) {
          // Try parsing with different formats
          const cleanDate = data.bookingDate.replace(/[^\d\-]/g, '');
          const cleanTime = data.bookingTime.replace(/[^\d:APMapm ]/g, '');
          bookingDate = new Date(`${cleanDate} ${cleanTime}`);
        }
      } else if (data.bookingDate) {
        // Fallback to date only
        bookingDate = new Date(data.bookingDate);
      } else {
        // Skip if no valid date
        return;
      }

      // Only show FUTURE bookings
      if (!isNaN(bookingDate.getTime()) && bookingDate > now) {
        events.push({
          id: doc.id,
          type: 'booking', // Unique type for Premium Services
          title: data.serviceName, // e.g., "1-on-1 Mock Interview"
          time: formatEventTime(bookingDate),
          rawDate: bookingDate,
          btnText: 'View Details',
          isPremium: true,
        });
      }
    });

    // 3. Fetch Subscription Events for Pro Members
    try {
      // Check if user is premium using the correct function
      const isPremium = await checkUserPremiumStatus(userId);
      console.log(`User ${userId} isPremium: ${isPremium}`);

      if (isPremium) {
        const subscriptionEventsRef = collection(db, 'subscriptionEvents');
        const subscriptionEventsSnap = await getDocs(subscriptionEventsRef);
        console.log(`Found ${subscriptionEventsSnap.size} subscription events`);

        subscriptionEventsSnap.docs.forEach(doc => {
          const data = doc.data();
          console.log(`Subscription event: ${doc.id}`, data);

          // Only show events that are plus-only and upcoming/live
          if (data.isPlusOnly && (data.status === 'upcoming' || data.status === 'live')) {
            // Parse date and time
            let eventDate;
            if (data.date && data.time) {
              const dateString = `${data.date} ${data.time}`;
              eventDate = new Date(dateString);

              if (isNaN(eventDate.getTime())) {
                eventDate = new Date(data.date);
              }
            } else if (data.date) {
              eventDate = new Date(data.date);
            } else {
              return; // Skip if no valid date
            }

            // Only show future events or events that are live today
            if (!isNaN(eventDate.getTime()) && (eventDate > now || data.status === 'live')) {
              events.push({
                id: doc.id,
                type: 'subscription', // New type for subscription events
                title: data.title,
                time: formatEventTime(eventDate),
                rawDate: eventDate,
                btnText: data.meetingLink ? 'Join Session' : 'View Details',
                isPremium: true,
                meetingLink: data.meetingLink,
                eventType: data.type, // 'meeting' or 'live'
                status: data.status,
              });
            }
          }
        });
      }
    } catch (e) {
      console.log('Error fetching subscription events or user not premium:', e);
    }

    // 4. Sort merged list by Date (Nearest first)
    const finalEvents = events
      .sort((a, b) => a.rawDate.getTime() - b.rawDate.getTime())
      .slice(0, 4); // Limit to 4 items

    return finalEvents;
  } catch (error) {
    console.error('Error getting upcoming events:', error);
    return [];
  }
}

// Helper function to format event time
function formatEventTime(date: Date): string {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (date.toDateString() === today.toDateString()) {
    return `Today | ${date.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true })}`;
  } else if (date.toDateString() === tomorrow.toDateString()) {
    return `Tomorrow | ${date.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true })}`;
  } else {
    return `${date.toLocaleDateString('en-US', { weekday: 'short' })} | ${date.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true })}`;
  }
}

// Get time spent on platform (based on activity sessions)
export async function getTimeSpentOnPlatform(userId: string): Promise<number> {
  try {
    const activityRef = collection(db, 'users', userId, 'activity_log');
    const activitySnap = await getDocs(activityRef);

    let totalTime = 0;
    activitySnap.docs.forEach(doc => {
      const data = doc.data();
      // Estimate 15 minutes per activity event
      const eventCount = data.count || 0;
      totalTime += eventCount * 15; // 15 minutes per activity
    });

    return totalTime; // Total minutes
  } catch (error) {
    console.error('Error getting time spent:', error);
    return 0;
  }
}

// Get weekly time spent (last 7 days)
export async function getWeeklyTimeSpent(userId: string): Promise<number[]> {
  try {
    const weeklyData: number[] = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateKey = date.toISOString().split('T')[0];

      const activityRef = doc(db, 'users', userId, 'activity_log', dateKey);
      const activitySnap = await getDoc(activityRef);

      const count = activitySnap.data()?.count || 0;
      weeklyData.push(count * 15); // 15 minutes per activity
    }

    return weeklyData;
  } catch (error) {
    console.error('Error getting weekly time spent:', error);
    return [0, 0, 0, 0, 0, 0, 0];
  }
}

// Get XP by topic (for the main stat card)
export async function getXPByTopic(userId: string, courseId: string): Promise<number> {
  try {
    const topicProgress = await getTopicWiseProgress(userId, courseId);
    const totalXP = topicProgress.reduce((sum, topic) => sum + topic.xpEarned, 0);
    return totalXP;
  } catch (error) {
    console.error('Error getting XP by topic:', error);
    return 0;
  }
}

// Get user's problem solving statistics by difficulty
export async function getUserProblemStats(userId: string): Promise<ProblemStats> {
  try {
    const solvedQuery = collection(db, 'users', userId, 'solved_problems');
    const solvedSnap = await getDocs(solvedQuery);

    if (solvedSnap.size > 0) {
      // Count problems by difficulty from real data
      let easy = 0,
        medium = 0,
        hard = 0;

      solvedSnap.docs.forEach(doc => {
        const problem = doc.data();
        const difficulty = problem.difficulty?.toLowerCase();

        if (difficulty === 'easy') easy++;
        else if (difficulty === 'medium') medium++;
        else if (difficulty === 'hard') hard++;
        else {
          // Randomly assign if no difficulty specified
          const rand = Math.random();
          if (rand < 0.4) easy++;
          else if (rand < 0.7) medium++;
          else hard++;
        }
      });

      return {
        totalSolved: solvedSnap.size,
        easy,
        medium,
        hard,
      };
    }

    // Return real data only if no real data exists (removed demo random data)
    console.log(`No problem stats found for user ${userId}, returning zeros`);
    return {
      totalSolved: 0,
      easy: 0,
      medium: 0,
      hard: 0,
    };
  } catch (error) {
    console.error('Error getting problem stats:', error);
    return {
      totalSolved: 0,
      easy: 0,
      medium: 0,
      hard: 0,
    };
  }
}
