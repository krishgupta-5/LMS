"use client";

import { useState, useEffect } from "react";
import AppShell from "@/components/ui/AppShell";
import Container from "@/components/ui/Container";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { getCourseById } from "@/services/courses.service";
import { 
  getAdminModules, 
  getAdminLessons, 
  createModule, 
  createLesson, 
  deleteModule,
  deleteLesson,
  updateCourse 
} from "@/services/admin.service";

// --- UNIVERSAL PARAMS HANDLER ---
// This works for Next.js 13, 14, and 15
function useCourseId(params: any) {
  const [id, setId] = useState<string | null>(null);

  useEffect(() => {
    // If params is a Promise (Next.js 15)
    if (params instanceof Promise) {
      params.then((unwrapped: any) => setId(unwrapped.courseId));
    } 
    // If params is just an object (Next.js 13/14)
    else if (params && typeof params === 'object') {
      setId(params.courseId);
    }
  }, [params]);

  return id;
}

export default function CourseBuilderPage({ params }: { params: any }) {
  const courseId = useCourseId(params);

  const [course, setCourse] = useState<any>(null);
  const [modules, setModules] = useState<any[]>([]);
  const [lessons, setLessons] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // UI State
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
  const [newModTitle, setNewModTitle] = useState("");
  const [newLessonTitle, setNewLessonTitle] = useState("");
  const [newLessonVideo, setNewLessonVideo] = useState("");

  // 1. Fetch Data
  const refreshData = async () => {
    if (!courseId) return;
    
    setIsLoading(true);
    try {
      console.log(`Fetching data for course: ${courseId}`);
      const [c, m, l] = await Promise.all([
        getCourseById(courseId),
        getAdminModules(courseId),
        getAdminLessons(courseId)
      ]);
      setCourse(c);
      setModules(m);
      setLessons(l);
    } catch (err) {
      console.error("Error fetching course data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (courseId) {
      refreshData();
    }
  }, [courseId]);

  // 2. Add Module
  const handleAddModule = async () => {
    if(!newModTitle || !courseId) return;
    await createModule(courseId, newModTitle, modules.length + 1);
    setNewModTitle("");
    refreshData();
  };

  // 3. Add Lesson
  const handleAddLesson = async (moduleId: string) => {
    if(!newLessonTitle || !courseId) return;
    await createLesson(courseId, moduleId, {
      title: newLessonTitle,
      youtubeUrl: newLessonVideo,
      order: lessons.filter(l => l.moduleId === moduleId).length + 1,
      duration: "10:00" 
    });
    setNewLessonTitle("");
    setNewLessonVideo("");
    setActiveModuleId(null);
    refreshData();
  };

  // 4. Publish Toggle
  const togglePublish = async () => {
    if (!courseId || !course) return;
    await updateCourse(courseId, { isPublished: !course.isPublished });
    refreshData();
  };

  // --- RENDERING ---

  if (!courseId) {
    return <div className="p-20 text-center text-white">Initializing Admin Panel...</div>;
  }

  if (isLoading) {
    return <div className="p-20 text-center text-white animate-pulse">Loading Course Editor...</div>;
  }

  if (!course) {
    return (
      <AppShell>
         <Container className="pt-20 text-center">
            <h1 className="text-2xl font-bold text-red-500">Course Not Found</h1>
            <p className="text-muted-foreground mt-2">ID: {courseId}</p>
            <a href="/admin"><Button className="mt-4">Back to Dashboard</Button></a>
         </Container>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <Container className="pt-8 pb-20">
        {/* HEADER */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8 border-b border-white/10 pb-6">
          <div>
            <div className="flex items-center gap-3">
              <a href="/admin" className="text-muted-foreground hover:text-white">← Back</a>
              <h1 className="text-3xl font-bold text-white">{course.title}</h1>
            </div>
          </div>
          <div className="flex items-center gap-4">
             <div className={`px-3 py-1 rounded text-xs font-bold border ${course.isPublished ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'}`}>
                {course.isPublished ? 'PUBLISHED' : 'DRAFT'}
             </div>
             <Button onClick={togglePublish} variant="secondary">
               {course.isPublished ? "Unpublish" : "Publish Course"}
             </Button>
          </div>
        </div>

        {/* CONTENT BUILDER */}
        <div className="space-y-8">
          
          {/* Module List */}
          <div className="space-y-4">
             {modules.map((module) => (
               <Card key={module.id} className="border-white/10 bg-black/20 overflow-hidden">
                 <div className="bg-white/5 p-4 flex items-center justify-between border-b border-white/5">
                    <h3 className="font-bold text-white text-lg">
                      <span className="text-muted-foreground mr-2">#{module.order}</span>
                      {module.title}
                    </h3>
                    <div className="flex gap-2">
                       <Button size="sm" variant="secondary" onClick={() => setActiveModuleId(activeModuleId === module.id ? null : module.id)}>
                         {activeModuleId === module.id ? "Cancel" : "+ Add Lesson"}
                       </Button>
                       <button onClick={() => deleteModule(module.id).then(refreshData)} className="text-red-500 hover:bg-red-500/10 p-2 rounded">🗑️</button>
                    </div>
                 </div>

                 {/* Add Lesson Form */}
                 {activeModuleId === module.id && (
                   <div className="p-4 bg-primary/5 border-b border-primary/10 animate-in slide-in-from-top-2">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Input placeholder="Lesson Title" value={newLessonTitle} onChange={e => setNewLessonTitle(e.target.value)} />
                        <Input placeholder="YouTube URL" value={newLessonVideo} onChange={e => setNewLessonVideo(e.target.value)} />
                      </div>
                      <div className="mt-3 flex justify-end">
                        <Button size="sm" onClick={() => handleAddLesson(module.id)}>Save Lesson</Button>
                      </div>
                   </div>
                 )}

                 {/* Lessons */}
                 <div className="divide-y divide-white/5">
                   {lessons.filter(l => l.moduleId === module.id).map(lesson => (
                     <div key={lesson.id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
                        <div className="flex items-center gap-3">
                           <div className="h-8 w-8 rounded bg-white/10 flex items-center justify-center text-xs font-mono text-muted-foreground">
                             {lesson.order}
                           </div>
                           <div>
                             <p className="text-sm font-medium text-white">{lesson.title}</p>
                             <p className="text-xs text-muted-foreground">{lesson.youtubeUrl}</p>
                           </div>
                        </div>
                        <button onClick={() => deleteLesson(lesson.id).then(refreshData)} className="text-gray-500 hover:text-red-400 p-2">✕</button>
                     </div>
                   ))}
                 </div>
               </Card>
             ))}
          </div>

          {/* Add Module */}
          <Card className="p-6 border-dashed border-white/20 bg-transparent hover:border-primary/50 transition-all">
             <h4 className="font-bold text-white mb-4">Add New Module</h4>
             <div className="flex gap-4">
               <div className="flex-1">
                 <Input placeholder="Module Title" value={newModTitle} onChange={e => setNewModTitle(e.target.value)} />
               </div>
               <Button onClick={handleAddModule}>Add Module</Button>
             </div>
          </Card>
        </div>
      </Container>
    </AppShell>
  );
}