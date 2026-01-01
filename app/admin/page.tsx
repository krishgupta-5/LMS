"use client";

import { useState, useEffect } from "react";
import { useAuthGuard } from "@/lib/useAuthGuard";
import AppShell from "@/components/ui/AppShell";
import Container from "@/components/ui/Container";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { listPublishedCourses } from "@/services/courses.service";
import { createCourse, deleteCourse } from "@/services/admin.service";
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

  const fetchCourses = async () => {
    const res = await listPublishedCourses(); 
    setCourses(res);
    setLoading(false);
  };

  useEffect(() => { fetchCourses(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await createCourse({
      title: newTitle,
      description: newDesc,
      difficulty: "Beginner",
    });
    setNewTitle("");
    setNewDesc("");
    setIsSubmitting(false);
    fetchCourses();
  };

  // --- ACCESS CHECK ---
  if (user === undefined) return <div className="p-20 text-center text-white">Checking access...</div>;

  if (!user || !ADMIN_EMAILS.includes(user.email || "")) {
    return (
      <AppShell>
        <Container className="pt-2 sm:pt-4 text-center">
          <h1 className="text-3xl font-bold text-red-500">Access Denied</h1>
          <p className="text-muted-foreground mt-4">
            You are logged in as: <span className="text-white font-mono">{user?.email || "Guest"}</span>
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <a href="/auth/login"><Button variant="secondary">Login as Admin</Button></a>
            <a href="/"><Button>Go Home</Button></a>
          </div>
        </Container>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <Container className="pt-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
          <div className="px-3 py-1 rounded bg-red-500/10 text-red-500 text-xs border border-red-500/20 flex items-center">
            Admin Mode
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* CREATE FORM */}
          <div className="lg:col-span-4">
            <Card className="p-6 border-white/10 bg-white/5 sticky top-24">
              <h3 className="font-bold text-white mb-4">New Course</h3>
              <form onSubmit={handleCreate} className="space-y-4">
                <Input 
                  label="Title"
                  placeholder="DSA Mastery..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
                <textarea 
                  className="w-full rounded-md border border-white/10 bg-black/50 p-3 text-sm text-white focus:border-primary focus:outline-none min-h-[100px]"
                  placeholder="Description..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                />
                <Button type="submit" disabled={isSubmitting} fullWidth>
                  {isSubmitting ? "Creating..." : "Create Course"}
                </Button>
              </form>
            </Card>
          </div>

          {/* COURSE LIST */}
          <div className="lg:col-span-8 space-y-4">
            {loading ? <div className="text-white">Loading...</div> : courses.map((course) => (
              <Card key={course.id} className="p-5 border-white/5 bg-white/5 flex items-center justify-between group hover:border-primary/30 transition-all">
                <div>
                  <h4 className="font-bold text-white text-lg">{course.title}</h4>
                  <p className="text-sm text-muted-foreground">{course.difficulty}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Button size="sm" onClick={() => router.push(`/admin/courses/${course.id}`)}>
                    Manage Content
                  </Button>
                  <button 
                    onClick={async () => { 
                      if(confirm("Delete this course?")) {
                        await deleteCourse(course.id); 
                        fetchCourses(); 
                      }
                    }}
                    className="p-2 text-red-400 hover:bg-red-500/10 rounded-md transition-colors"
                  >
                    🗑️
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </Container>
    </AppShell>
  );
}