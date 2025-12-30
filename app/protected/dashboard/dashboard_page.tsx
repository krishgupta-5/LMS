"use client";

import { useAuthGuard } from "@/lib/useAuthGuard";
import { logout } from "@/lib/auth";
import Button from "@/components/ui/Button";
import AppShell from "@/components/ui/AppShell";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import Footer from "@/components/layout/Footer";
import { useEffect, useState } from "react";
import { getCourseProgress, getUserStats } from "@/services/progress.service";

export default function DashboardPage() {
  const user = useAuthGuard();
  const [progress, setProgress] = useState<any>(null);
  const [stats, setStats] = useState({ xp: 0, streak: 0, rank: 0 });
  const [totalCourseLessons, setTotalCourseLessons] = useState(120); 
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.uid) {
      const fetchData = async () => {
        try {
          const [prog, userStats] = await Promise.all([
            getCourseProgress(user.uid, "dsa"),
            getUserStats(user.uid)
          ]);
          setProgress(prog);
          setStats(userStats);
        } catch (e) {
          console.error("Dashboard fetch error", e);
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    }
  }, [user]);

  if (!user) return null;

  const completedCount = progress?.completedLessons?.length || 0;
  const percentComplete = Math.min(Math.round((completedCount / totalCourseLessons) * 100), 100);

  return (
    <AppShell>
      <Container className="pt-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Dashboard
            </h1>
            <p className="mt-2 text-muted-foreground">
              Track your daily progress and stats.
            </p>
          </div>
          <Button onClick={logout} variant="secondary" size="sm" fullWidth={false}>Logout</Button>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Stats Column */}
          <div className="lg:col-span-8 space-y-8">
             <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card className="p-5 border-primary/20 bg-primary/5 flex flex-col items-center justify-center text-center">
                <p className="text-3xl font-black text-primary">{stats.xp}</p>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mt-1">Total XP</p>
              </Card>
              <Card className="p-5 border-blue-500/20 bg-blue-500/5 flex flex-col items-center justify-center text-center">
                <div className="flex items-center gap-2">
                  <span className="text-3xl font-black text-blue-400">🔥 {stats.streak}</span>
                </div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mt-1">Day Streak</p>
              </Card>
              <Card className="p-5 border-purple-500/20 bg-purple-500/5 flex flex-col items-center justify-center text-center">
                <p className="text-3xl font-black text-purple-400">#{stats.rank}</p>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mt-1">Global Rank</p>
              </Card>
            </div>

            {/* Course Progress Card */}
            <section>
               <h2 className="text-xl font-bold text-white mb-4">Active Course</h2>
               {loading ? (
                 <div className="h-48 w-full animate-pulse rounded-2xl bg-white/5" />
               ) : (
                 <div className="rounded-2xl border border-white/10 bg-black overflow-hidden relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-gray-900 to-black opacity-90" />
                    <div className="relative z-10 p-8">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-2xl font-bold text-white">DSA Pattern – The Visual Guide</h3>
                          <p className="text-gray-400 mt-1">{completedCount} / {totalCourseLessons} Lessons Completed</p>
                        </div>
                        <div className="text-3xl font-black text-white/10">{percentComplete}%</div>
                      </div>
                      
                      <div className="mt-6 h-2 w-full rounded-full bg-white/10 overflow-hidden">
                        <div 
                          className="h-full bg-primary transition-all duration-1000 ease-out" 
                          style={{ width: `${percentComplete}%` }}
                        />
                      </div>

                      <div className="mt-8">
                        <a href={`/courses/dsa/lessons/${progress?.lastAccessedLesson || 'two_pointers_day_1'}`}>
                          <Button className="shadow-[0_0_20px_-5px_var(--primary)]">
                            {completedCount > 0 ? "Continue Learning" : "Start Course"}
                          </Button>
                        </a>
                      </div>
                    </div>
                 </div>
               )}
            </section>
          </div>

          {/* Quick Links */}
          <aside className="lg:col-span-4 space-y-6">
            <Card className="p-6 border-white/10 bg-white/5">
               <h3 className="font-bold text-white mb-4">Quick Access</h3>
               <div className="grid gap-3">
                 <a href="/my-notes" className="flex items-center gap-3 rounded-lg border border-white/5 bg-black/20 p-3 hover:bg-primary/10 hover:border-primary/30 transition-all group">
                    <span className="text-xl group-hover:scale-110 transition-transform">📝</span>
                    <div>
                      <p className="font-bold text-white">My Notes</p>
                      <p className="text-xs text-muted-foreground">Manage your personal notes</p>
                    </div>
                 </a>
                 <a href="https://leetcode.com" target="_blank" className="flex items-center gap-3 rounded-lg border border-white/5 bg-black/20 p-3 hover:bg-blue-500/10 hover:border-blue-500/30 transition-all group">
                    <span className="text-xl group-hover:scale-110 transition-transform">⚔️</span>
                    <div>
                      <p className="font-bold text-white">LeetCode</p>
                      <p className="text-xs text-muted-foreground">Practice problems</p>
                    </div>
                 </a>
               </div>
            </Card>
          </aside>
        </div>
      </Container>
      <Footer />
    </AppShell>
  );
}