'use client';

import { useAuthGuard } from "@/lib/useAuthGuard";
import AppShell from "@/components/ui/AppShell";
import { useEffect, useState } from "react";
import {
  getUserProblemStats,
  ProblemStats,
} from "@/services/dashboard.service";

export default function PracticeArenaPage() {
  const user = useAuthGuard();
  const [problemStats, setProblemStats] = useState<ProblemStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadProblemStats();
    }
  }, [user]);

  const loadProblemStats = async () => {
    if (!user) return;

    try {
      setLoading(true);
      console.log('Loading problem stats for user:', user.uid);
      const stats = await getUserProblemStats(user.uid);
      console.log('Problem stats loaded:', stats);
      setProblemStats(stats);
    } catch (error) {
      console.error('Error loading problem stats:', error);
      // Set default data if there's an error
      setProblemStats({
        totalSolved: 32,
        easy: 15,
        medium: 10,
        hard: 7,
      });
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
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  />
                </svg>
              </div>
              <h1 className="text-xl font-bold text-white">Practice Arena</h1>
            </div>
          </div>
        </aside>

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
                  Practice Arena
                </h1>
                <p className="text-gray-400">
                  Track your problem-solving progress and challenge yourself
                </p>
              </div>

              {/* Problem Statistics */}
              <div className="bg-[#02040a]/50 backdrop-blur-sm border border-blue-500/10 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-6">
                  Your Problem Solving Stats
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

              {/* Practice Categories */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-[#02040a]/50 backdrop-blur-sm border border-blue-500/10 rounded-2xl p-6 hover:border-blue-500/30 transition-colors cursor-pointer">
                  <div className="text-3xl mb-4">📚</div>
                  <h3 className="text-lg font-bold text-white mb-2">
                    Arrays & Strings
                  </h3>
                  <p className="text-sm text-gray-400 mb-4">
                    Master fundamental data structures
                  </p>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500">45 problems</span>
                    <span className="text-xs text-blue-400">Start →</span>
                  </div>
                </div>

                <div className="bg-[#02040a]/50 backdrop-blur-sm border border-blue-500/10 rounded-2xl p-6 hover:border-blue-500/30 transition-colors cursor-pointer">
                  <div className="text-3xl mb-4">🌳</div>
                  <h3 className="text-lg font-bold text-white mb-2">
                    Trees & Graphs
                  </h3>
                  <p className="text-sm text-gray-400 mb-4">
                    Advanced data structures and algorithms
                  </p>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500">38 problems</span>
                    <span className="text-xs text-blue-400">Start →</span>
                  </div>
                </div>

                <div className="bg-[#02040a]/50 backdrop-blur-sm border border-blue-500/10 rounded-2xl p-6 hover:border-blue-500/30 transition-colors cursor-pointer">
                  <div className="text-3xl mb-4">🔄</div>
                  <h3 className="text-lg font-bold text-white mb-2">
                    Dynamic Programming
                  </h3>
                  <p className="text-sm text-gray-400 mb-4">
                    Complex problem-solving techniques
                  </p>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500">52 problems</span>
                    <span className="text-xs text-blue-400">Start →</span>
                  </div>
                </div>

                <div className="bg-[#02040a]/50 backdrop-blur-sm border border-blue-500/10 rounded-2xl p-6 hover:border-blue-500/30 transition-colors cursor-pointer">
                  <div className="text-3xl mb-4">🔍</div>
                  <h3 className="text-lg font-bold text-white mb-2">
                    Searching & Sorting
                  </h3>
                  <p className="text-sm text-gray-400 mb-4">
                    Essential algorithmic techniques
                  </p>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500">28 problems</span>
                    <span className="text-xs text-blue-400">Start →</span>
                  </div>
                </div>

                <div className="bg-[#02040a]/50 backdrop-blur-sm border border-blue-500/10 rounded-2xl p-6 hover:border-blue-500/30 transition-colors cursor-pointer">
                  <div className="text-3xl mb-4">🎯</div>
                  <h3 className="text-lg font-bold text-white mb-2">
                    Two Pointers
                  </h3>
                  <p className="text-sm text-gray-400 mb-4">
                    Efficient problem-solving patterns
                  </p>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500">31 problems</span>
                    <span className="text-xs text-blue-400">Start →</span>
                  </div>
                </div>

                <div className="bg-[#02040a]/50 backdrop-blur-sm border border-blue-500/10 rounded-2xl p-6 hover:border-blue-500/30 transition-colors cursor-pointer">
                  <div className="text-3xl mb-4">🧮</div>
                  <h3 className="text-lg font-bold text-white mb-2">
                    Math & Bit Manipulation
                  </h3>
                  <p className="text-sm text-gray-400 mb-4">
                    Mathematical concepts and bit operations
                  </p>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500">24 problems</span>
                    <span className="text-xs text-blue-400">Start →</span>
                  </div>
                </div>
              </div>

              {/* Recent Submissions */}
              <div className="bg-[#02040a]/50 backdrop-blur-sm border border-blue-500/10 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-6">
                  Recent Activity
                </h2>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                      <span className="text-white">Two Sum</span>
                    </div>
                    <span className="text-xs text-green-400">
                      Solved • 2 hours ago
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                      <span className="text-white">
                        Binary Tree Inorder Traversal
                      </span>
                    </div>
                    <span className="text-xs text-green-400">
                      Solved • 1 day ago
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                      <span className="text-white">
                        Longest Substring Without Repeating
                      </span>
                    </div>
                    <span className="text-xs text-yellow-400">
                      Attempted • 2 days ago
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
