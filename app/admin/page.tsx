"use client";

import { useState, useEffect } from "react";
import { useAuthGuard } from "@/lib/useAuthGuard";
import AppShell from "@/components/ui/AppShell";
import Container from "@/components/ui/Container";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { createCourse, deleteCourse, getAllCourses } from "@/services/admin.service";
import { useRouter } from "next/navigation";

// 🔒 SECURITY: Replace with your actual email
const ADMIN_EMAILS = ["krishgupta0072@gmail.com"]; 

export default function AdminDashboard() {
  const user = useAuthGuard();
  const router = useRouter();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch both Published and Draft courses
  const fetchCourses = async () => {
    try {
      const res = await getAllCourses(); 
      setCourses(res);
    } catch (error) {
      console.error("Failed to fetch courses:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCourses(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;
    
    setIsSubmitting(true);
    await createCourse({
      title: newTitle,
      description: newDesc,
      difficulty: "Beginner",
    });
    setNewTitle("");
    setNewDesc("");
    setIsSubmitting(false);
    fetchCourses(); // Refresh list immediately
  };

  // --- ACCESS CHECK ---
  if (user === undefined) return (
    <div className="min-h-screen bg-[#02040a] flex items-center justify-center text-gray-500">
      <div className="animate-pulse">Checking access...</div>
    </div>
  );

  if (!user || !ADMIN_EMAILS.includes(user.email || "")) {
    return (
      <AppShell>
        <Container className="pt-20 text-center">
          <div className="max-w-md mx-auto p-8 rounded-2xl bg-red-500/5 border border-red-500/20">
            <h1 className="text-3xl font-bold text-red-500 mb-2">Access Denied</h1>
            <p className="text-gray-400 mb-6">
              You do not have permission to view this area.<br/>
              Logged in as: <span className="text-white font-mono">{user?.email || "Guest"}</span>
            </p>
            <div className="flex justify-center gap-4">
              <a href="/auth/login"><Button variant="secondary">Switch Account</Button></a>
              <a href="/"><Button>Go Home</Button></a>
            </div>
          </div>
        </Container>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="fixed top-0 left-0 right-0 h-full bg-[#02040a] -z-50" />
      
      <Container className="pt-8 pb-20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
            <p className="text-gray-400 text-sm mt-1">Manage courses, modules, and lessons.</p>
          </div>
          <div className="px-3 py-1 rounded-full bg-red-500/10 text-red-400 text-xs font-bold border border-red-500/20 flex items-center w-fit">
            <span className="w-2 h-2 rounded-full bg-red-500 mr-2 animate-pulse"></span>
            Admin Mode Active
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          
          {/* --- CREATE COURSE FORM (Left/Top) --- */}
          <div className="lg:col-span-4">
            <Card className="p-6 border-white/10 bg-[#0A0A0A] sticky top-24">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <span>✨</span> Create New Course
              </h3>
              <form onSubmit={handleCreate} className="space-y-4">
                <Input 
                  label="Course Title"
                  placeholder="e.g. DSA Mastery..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Description</label>
                  <textarea 
                    className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-white focus:border-blue-500 focus:outline-none min-h-[120px] transition-colors resize-none"
                    placeholder="Brief description of the course..."
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                  />
                </div>
                <Button type="submit" disabled={isSubmitting} fullWidth className="bg-white text-black hover:bg-gray-200">
                  {isSubmitting ? "Creating..." : "Create Course"}
                </Button>
              </form>
            </Card>
          </div>

          {/* --- COURSE LIST (Right/Bottom) --- */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between mb-2">
               <h3 className="text-lg font-bold text-white">All Courses ({courses.length})</h3>
            </div>

            {loading ? (
               // Loading Skeleton
               [1, 2, 3].map(i => (
                 <div key={i} className="h-24 rounded-2xl bg-white/5 animate-pulse" />
               ))
            ) : courses.length === 0 ? (
               <div className="text-center p-12 border border-dashed border-white/10 rounded-2xl bg-white/[0.02]">
                 <div className="text-4xl mb-4">📂</div>
                 <p className="text-gray-400">No courses found.</p>
                 <p className="text-sm text-gray-600">Use the form to create your first course.</p>
               </div>
            ) : (
               courses.map((course) => (
                <div 
                  key={course.id} 
                  className="group p-5 rounded-2xl border border-white/5 bg-[#0A0A0A] hover:border-white/20 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h4 className="font-bold text-white text-lg">{course.title}</h4>
                      {/* Status Badge */}
                      {course.isPublished ? (
                        <span className="text-[10px] uppercase font-bold tracking-wider bg-green-500/10 text-green-500 px-2 py-0.5 rounded border border-green-500/20">
                          Live
                        </span>
                      ) : (
                        <span className="text-[10px] uppercase font-bold tracking-wider bg-yellow-500/10 text-yellow-500 px-2 py-0.5 rounded border border-yellow-500/20">
                          Draft
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 line-clamp-1">{course.description || "No description"}</p>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <Button 
                      size="sm" 
                      variant="secondary"
                      className="border-white/10 hover:bg-white/10"
                      onClick={() => router.push(`/admin/courses/${course.id}`)}
                    >
                      Manage Content
                    </Button>
                    <button 
                      onClick={async () => { 
                        if(confirm("Are you sure you want to delete this course? This action cannot be undone.")) {
                          await deleteCourse(course.id); 
                          fetchCourses(); 
                        }
                      }}
                      className="p-2.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                      title="Delete Course"
                    >
                      <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2M10 11v6M14 11v6" /></svg>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </Container>
    </AppShell>
  );
}