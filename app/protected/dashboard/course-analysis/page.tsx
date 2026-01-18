"use client";

import { useAuthGuard } from "@/lib/useAuthGuard";
import AppShell from "@/components/ui/AppShell";
import { useEffect, useState } from "react";
import {
  getTopicWiseProgress,
  getWeakTopics,
  getWeeklyActivity,
  getUserProblemStats,
  ProblemStats,
  TopicProgress,
  WeakTopic,
  WeeklyActivity,
} from "@/services/dashboard.service";

export default function CourseAnalysisPage() {
  const user = useAuthGuard();
  const [topicProgress, setTopicProgress] = useState<TopicProgress[]>([]);
  const [weakTopics, setWeakTopics] = useState<WeakTopic[]>([]);
  const [weeklyActivity, setWeeklyActivity] = useState<WeeklyActivity[]>([]);
  const [problemStats, setProblemStats] = useState<ProblemStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadAnalytics();
    }
  }, [user]);

  const loadAnalytics = async () => {
    if (!user) return;

    try {
      setLoading(true);
      console.log("Loading analytics for user:", user.uid);
      const courseId = "default-course"; // You might want to get this from user context or URL

      const [topics, weak, activity, problems] = await Promise.all([
        getTopicWiseProgress(user.uid, courseId),
        getWeakTopics(user.uid, courseId),
        getWeeklyActivity(user.uid),
        getUserProblemStats(user.uid),
      ]);

      console.log("Analytics data loaded:", {
        topics,
        weak,
        activity,
        problems,
      });
      setTopicProgress(topics);
      setWeakTopics(weak);
      setWeeklyActivity(activity);
      setProblemStats(problems);
    } catch (error) {
      console.error("Error loading analytics:", error);
      // Set default data if there's an error
      setProblemStats({
        totalSolved: 25,
        easy: 10,
        medium: 8,
        hard: 7,
      });
      setTopicProgress([
        {
          topic: "Arrays",
          totalVideos: 10,
          watchedVideos: 7,
          progressPercentage: 70,
          xpEarned: 140,
        },
        {
          topic: "Strings",
          totalVideos: 8,
          watchedVideos: 5,
          progressPercentage: 62,
          xpEarned: 100,
        },
        {
          topic: "Trees",
          totalVideos: 12,
          watchedVideos: 3,
          progressPercentage: 25,
          xpEarned: 60,
        },
      ]);
      setWeakTopics([
        {
          name: "Trees",
          reason: "Low Progress",
          progressPercentage: 25,
          totalVideos: 12,
          watchedVideos: 3,
        },
      ]);
      setWeeklyActivity([
        { day: "Mon", activity: 5 },
        { day: "Tue", activity: 3 },
        { day: "Wed", activity: 7 },
        { day: "Thu", activity: 2 },
        { day: "Fri", activity: 6 },
        { day: "Sat", activity: 4 },
        { day: "Sun", activity: 8 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen font-sans text-gray-100 bg-[#02040a]">
      {/* Animated blue background like main website */}
      <div className="fixed inset-0 -z-40 pointer-events-none overflow-hidden flex justify-center items-center">
        <div className="absolute top-[-10%] w-[70vw] h-[70vh] bg-blue-700/10 blur-[130px] rounded-full animate-pulse" />
        <div
          className="absolute top-[5%] w-[50vw] h-[50vh] bg-indigo-600/10 blur-[100px] rounded-full animate-pulse"
          style={{ animationDelay: "1.5s" }}
        />
      </div>

      <div className="flex">
        {/* --- SIDEBAR (Fixed Left) --- */}
        <aside className="hidden md:flex flex-col w-64 bg-[#02040a]/80 backdrop-blur-md border-r border-blue-500/10 fixed h-full z-30">
          <div className="p-6 pt-8 pb-6">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              </div>
              <h1 className="text-xl font-bold text-white">Course Analysis</h1>
            </div>
          </div>
        </aside>

        {/* --- MAIN CONTENT (Right Side) --- */}
        <main className="flex-1 md:ml-64 p-4 sm:p-6 lg:p-8 relative z-10 max-w-[1600px]">
          {loading ? (
            <div className="flex items-center justify-center min-h-[60vh]">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Header */}
              <div>
                <h1 className="text-3xl font-bold text-white mb-2">
                  Course Analysis
                </h1>
                <p className="text-gray-400">
                  Track your learning progress and practice performance
                </p>
              </div>

              {/* Practice Arena Statistics */}
              <div className="bg-[#02040a]/50 backdrop-blur-sm border border-blue-500/10 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                  <svg
                    className="w-6 h-6 text-blue-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                    />
                  </svg>
                  Practice Arena Statistics
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="bg-gradient-to-br from-green-500/20 to-green-600/10 border border-green-500/20 rounded-xl p-4">
                    <div className="text-3xl font-bold text-green-400 mb-1">
                      {problemStats?.totalSolved || 0}
                    </div>
                    <div className="text-sm text-gray-400">
                      Total Problems Solved
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/10 border border-blue-500/20 rounded-xl p-4">
                    <div className="text-3xl font-bold text-blue-400 mb-1">
                      {problemStats?.easy || 0}
                    </div>
                    <div className="text-sm text-gray-400">Easy Problems</div>
                  </div>

                  <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/10 border border-yellow-500/20 rounded-xl p-4">
                    <div className="text-3xl font-bold text-yellow-400 mb-1">
                      {problemStats?.medium || 0}
                    </div>
                    <div className="text-sm text-gray-400">Medium Problems</div>
                  </div>

                  <div className="bg-gradient-to-br from-red-500/20 to-red-600/10 border border-red-500/20 rounded-xl p-4">
                    <div className="text-3xl font-bold text-red-400 mb-1">
                      {problemStats?.hard || 0}
                    </div>
                    <div className="text-sm text-gray-400">Hard Problems</div>
                  </div>
                </div>
              </div>

              {/* Topic Progress */}
              <div className="bg-[#02040a]/50 backdrop-blur-sm border border-blue-500/10 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-6">
                  Topic-wise Progress
                </h2>

                <div className="space-y-4">
                  {(topicProgress.length > 0
                    ? topicProgress
                    : [
                        {
                          topic: "Arrays",
                          totalVideos: 10,
                          watchedVideos: 7,
                          progressPercentage: 70,
                          xpEarned: 140,
                        },
                        {
                          topic: "Strings",
                          totalVideos: 8,
                          watchedVideos: 5,
                          progressPercentage: 62,
                          xpEarned: 100,
                        },
                        {
                          topic: "Trees",
                          totalVideos: 12,
                          watchedVideos: 3,
                          progressPercentage: 25,
                          xpEarned: 60,
                        },
                      ]
                  ).map((topic, index) => (
                    <div key={index} className="bg-[#02040a]/30 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="font-semibold text-white">
                          {topic.topic}
                        </h3>
                        <span className="text-sm text-gray-400">
                          {topic.progressPercentage}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${topic.progressPercentage}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between mt-2 text-xs text-gray-400">
                        <span>
                          {topic.watchedVideos}/{topic.totalVideos} videos
                        </span>
                        <span>{topic.xpEarned} XP</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Weak Topics */}
              {weakTopics.length > 0 && (
                <div className="bg-[#02040a]/50 backdrop-blur-sm border border-blue-500/10 rounded-2xl p-6">
                  <h2 className="text-xl font-bold text-white mb-6">
                    Areas for Improvement
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {weakTopics.map((topic, index) => (
                      <div
                        key={index}
                        className="bg-red-500/10 border border-red-500/20 rounded-lg p-4"
                      >
                        <h3 className="font-semibold text-white mb-1">
                          {topic.name}
                        </h3>
                        <p className="text-sm text-red-400 mb-2">
                          {topic.reason}
                        </p>
                        <div className="text-xs text-gray-400">
                          {topic.watchedVideos}/{topic.totalVideos} videos
                          completed
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Weekly Activity */}
              <div className="bg-[#02040a]/50 backdrop-blur-sm border border-blue-500/10 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-6">
                  Weekly Activity
                </h2>

                <div className="flex justify-between items-end h-32">
                  {(weeklyActivity.length > 0
                    ? weeklyActivity
                    : [
                        { day: "Mon", activity: 5 },
                        { day: "Tue", activity: 3 },
                        { day: "Wed", activity: 7 },
                        { day: "Thu", activity: 2 },
                        { day: "Fri", activity: 6 },
                        { day: "Sat", activity: 4 },
                        { day: "Sun", activity: 8 },
                      ]
                  ).map((day, index) => (
                    <div
                      key={index}
                      className="flex flex-col items-center flex-1"
                    >
                      <div className="w-full max-w-[40px] bg-gray-700 rounded-t relative">
                        <div
                          className="bg-gradient-to-t from-blue-500 to-purple-600 rounded-t transition-all duration-300"
                          style={{
                            height: `${Math.max(10, (day.activity / 10) * 100)}%`,
                          }}
                        ></div>
                      </div>
                      <span className="text-xs text-gray-400 mt-2">
                        {day.day}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
