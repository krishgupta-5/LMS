import {
  doc,
  setDoc,
  updateDoc,
  getDoc,
  getDocs,
  collection,
  serverTimestamp,
  increment,
  arrayUnion,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

// --- Types ---
export interface TimeSession {
  startTime: string;
  endTime?: string;
  duration?: number; // in minutes
  date: string; // YYYY-MM-DD format
}

export interface DailyTimeStats {
  date: string;
  totalTime: number; // total minutes spent that day
  sessions: TimeSession[];
  lastActive: string; // timestamp
}

// --- Time Tracking Service ---

class TimeTrackingService {
  private currentSession: TimeSession | null = null;
  private sessionTimer: NodeJS.Timeout | null = null;
  private userId: string | null = null;

  // Start tracking time for a user
  startTracking(userId: string) {
    if (this.userId === userId && this.currentSession) {
      return; // Already tracking this user
    }

    this.userId = userId;
    const now = new Date();
    const dateKey = now.toISOString().split("T")[0];

    this.currentSession = {
      startTime: now.toISOString(),
      date: dateKey,
    };

    // Update last active timestamp
    this.updateLastActive(userId);

    // Set up timer to track time every minute
    this.sessionTimer = setInterval(() => {
      this.trackMinute();
    }, 60000); // Every minute

    console.log(`Started time tracking for user ${userId}`);
  }

  // Stop tracking time
  stopTracking() {
    if (this.sessionTimer) {
      clearInterval(this.sessionTimer);
      this.sessionTimer = null;
    }

    if (this.currentSession && this.userId) {
      const endTime = new Date();
      const duration = Math.round(
        (endTime.getTime() -
          new Date(this.currentSession.startTime).getTime()) /
          60000,
      );

      this.currentSession.endTime = endTime.toISOString();
      this.currentSession.duration = duration;

      // Save the session
      this.saveSession(this.userId, this.currentSession);
    }

    this.currentSession = null;
    this.userId = null;
  }

  // Track a minute of activity
  private async trackMinute() {
    if (!this.userId || !this.currentSession) return;

    const dateKey = this.currentSession.date;
    const timeStatsRef = doc(db, "users", this.userId, "time_stats", dateKey);

    try {
      await setDoc(
        timeStatsRef,
        {
          totalTime: increment(1),
          lastActive: serverTimestamp(),
          date: dateKey,
        },
        { merge: true },
      );

      // Also update daily activity log
      const activityRef = doc(
        db,
        "users",
        this.userId,
        "activity_log",
        dateKey,
      );
      await setDoc(
        activityRef,
        {
          count: increment(1),
          timestamp: serverTimestamp(),
        },
        { merge: true },
      );
    } catch (error) {
      console.error("Error tracking minute:", error);
    }
  }

  // Save a complete session
  private async saveSession(userId: string, session: TimeSession) {
    const dateKey = session.date;
    const timeStatsRef = doc(db, "users", userId, "time_stats", dateKey);

    try {
      const timeStatsSnap = await getDoc(timeStatsRef);
      const existingData = timeStatsSnap.exists() ? timeStatsSnap.data() : {};
      const sessions = existingData.sessions || [];

      // Add the new session
      sessions.push({
        startTime: session.startTime,
        endTime: session.endTime,
        duration: session.duration,
        date: session.date,
      });

      await setDoc(
        timeStatsRef,
        {
          totalTime: increment(session.duration || 0),
          sessions: arrayUnion(session),
          lastActive: serverTimestamp(),
          date: dateKey,
        },
        { merge: true },
      );
    } catch (error) {
      console.error("Error saving session:", error);
    }
  }

  // Update last active timestamp
  private async updateLastActive(userId: string) {
    try {
      const userStatsRef = doc(db, "user_stats", userId);
      await setDoc(
        userStatsRef,
        {
          lastActive: serverTimestamp(),
        },
        { merge: true },
      );
    } catch (error) {
      console.error("Error updating last active:", error);
    }
  }

  // Get total time spent today
  async getTodayTime(userId: string): Promise<number> {
    const today = new Date().toISOString().split("T")[0];
    const timeStatsRef = doc(db, "users", userId, "time_stats", today);
    const timeStatsSnap = await getDoc(timeStatsRef);

    if (!timeStatsSnap.exists()) return 0;
    return timeStatsSnap.data()?.totalTime || 0;
  }

  // Get weekly time spent (last 7 days)
  async getWeeklyTime(userId: string): Promise<number[]> {
    const weeklyData: number[] = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateKey = date.toISOString().split("T")[0];

      const timeStatsRef = doc(db, "users", userId, "time_stats", dateKey);
      const timeStatsSnap = await getDoc(timeStatsRef);

      const totalTime = timeStatsSnap.data()?.totalTime || 0;
      weeklyData.push(totalTime);
    }

    return weeklyData;
  }

  // Get total time spent on platform
  async getTotalTime(userId: string): Promise<number> {
    const timeStatsCollection = collection(db, "users", userId, "time_stats");
    const timeStatsSnap = await getDocs(timeStatsCollection);

    let totalTime = 0;
    timeStatsSnap.forEach((doc) => {
      totalTime += doc.data()?.totalTime || 0;
    });

    return totalTime;
  }

  // Get average daily time
  async getAverageDailyTime(userId: string): Promise<number> {
    const totalTime = await this.getTotalTime(userId);
    const timeStatsCollection = collection(db, "users", userId, "time_stats");
    const timeStatsSnap = await getDocs(timeStatsCollection);

    const daysActive = timeStatsSnap.size;
    return daysActive > 0 ? Math.round(totalTime / daysActive) : 0;
  }
}

// Export singleton instance
export const timeTrackingService = new TimeTrackingService();

// Export functions for use in components
export const startTimeTracking = (userId: string) =>
  timeTrackingService.startTracking(userId);
export const stopTimeTracking = () => timeTrackingService.stopTracking();
export const getTodayTime = (userId: string) =>
  timeTrackingService.getTodayTime(userId);
export const getWeeklyTime = (userId: string) =>
  timeTrackingService.getWeeklyTime(userId);
export const getTotalTime = (userId: string) =>
  timeTrackingService.getTotalTime(userId);
export const getAverageDailyTime = (userId: string) =>
  timeTrackingService.getAverageDailyTime(userId);
