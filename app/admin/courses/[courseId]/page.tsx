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
  updateCourse,
  updateLesson, // [IMPORTANT] Make sure this is imported
} from "@/services/admin.service";

// --- HELPER: Universal Params ---
function useCourseId(params: any) {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    if (params instanceof Promise) params.then((p: any) => setId(p.courseId));
    else if (params?.courseId) setId(params.courseId);
  }, [params]);
  return id;
}

export default function CourseBuilderPage({ params }: { params: any }) {
  const courseId = useCourseId(params);
  const [course, setCourse] = useState<any>(null);
  const [modules, setModules] = useState<any[]>([]);
  const [lessons, setLessons] = useState<any[]>([]);

  // Create UI State
  const [newModTitle, setNewModTitle] = useState("");
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
  const [newLessonTitle, setNewLessonTitle] = useState("");

  // --- EDITING STATE ---
  const [editingLesson, setEditingLesson] = useState<any | null>(null);
  const GOOGLE_THUMB_BASE = "http://googleusercontent.com/profile/picture/";

  // Data Fetching
  const refreshData = async () => {
    if (!courseId) return;
    const [c, m, l] = await Promise.all([
      getCourseById(courseId),
      getAdminModules(courseId),
      getAdminLessons(courseId),
    ]);
    setCourse(c);
    setModules(m);
    setLessons(l);
  };

  useEffect(() => {
    if (courseId) refreshData();
  }, [courseId]);

  // --- ACTIONS ---

  const handleAddModule = async () => {
    if (!newModTitle || !courseId) return;
    await createModule(courseId, newModTitle, modules.length + 1);
    setNewModTitle("");
    refreshData();
  };

  const handleCreateLesson = async (moduleId: string) => {
    if (!newLessonTitle || !courseId) return;
    // Create basic lesson first
    await createLesson(courseId, moduleId, {
      title: newLessonTitle,
      order: lessons.filter((l) => l.moduleId === moduleId).length + 1,
      duration: "10:00",
      questions: [],
      notes: [],
    });
    setNewLessonTitle("");
    setActiveModuleId(null);
    refreshData();
  };

  const handleSaveLesson = async () => {
    if (!editingLesson) return;
    await updateLesson(editingLesson.id, editingLesson);
    setEditingLesson(null); // Close modal
    refreshData();
  };

  // --- HELPER FOR ARRAYS ---
  const addQuestion = () => {
    setEditingLesson({
      ...editingLesson,
      questions: [
        ...(editingLesson.questions || []),
        { title: "", difficulty: "Medium", leetcodeUrl: "" },
      ],
    });
  };

  const updateQuestion = (idx: number, field: string, value: string) => {
    const updated = [...(editingLesson.questions || [])];
    updated[idx] = { ...updated[idx], [field]: value };
    setEditingLesson({ ...editingLesson, questions: updated });
  };

  const removeQuestion = (idx: number) => {
    const updated = [...(editingLesson.questions || [])];
    updated.splice(idx, 1);
    setEditingLesson({ ...editingLesson, questions: updated });
  };

  if (!course)
    return <div className="p-20 text-center text-white">Loading...</div>;

  return (
    <AppShell>
      <Container className="pt-8 pb-20 relative">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-8 border-b border-white/10 pb-6">
          <h1 className="text-3xl font-bold text-white">{course.title}</h1>
          <Button
            onClick={() =>
              updateCourse(courseId!, { isPublished: !course.isPublished })
            }
            variant="secondary"
          >
            {course.isPublished ? "Unpublish" : "Publish"}
          </Button>
        </div>

        {/* --- MODULES LIST --- */}
        <div className="space-y-6">
          {modules.map((module) => (
            <Card
              key={module.id}
              className="border-white/10 bg-black/20 overflow-hidden"
            >
              <div className="bg-white/5 p-4 flex justify-between items-center border-b border-white/5">
                <h3 className="font-bold text-white">Module: {module.title}</h3>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setActiveModuleId(module.id)}
                  >
                    + Add Lesson
                  </Button>
                  <button
                    onClick={() => deleteModule(module.id).then(refreshData)}
                    className="text-red-500 p-2"
                  >
                    🗑️
                  </button>
                </div>
              </div>

              {/* Quick Add Form */}
              {activeModuleId === module.id && (
                <div className="p-4 bg-primary/5 flex gap-2">
                  <Input
                    placeholder="New Lesson Title"
                    value={newLessonTitle}
                    onChange={(e) => setNewLessonTitle(e.target.value)}
                  />
                  <Button onClick={() => handleCreateLesson(module.id)}>
                    Add
                  </Button>
                </div>
              )}

              {/* LESSONS LIST */}
              <div className="divide-y divide-white/5">
                {lessons
                  .filter((l) => l.moduleId === module.id)
                  .map((lesson) => (
                    <div
                      key={lesson.id}
                      className="p-4 flex justify-between items-center hover:bg-white/5"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-muted-foreground font-mono text-xs">
                          #{lesson.order}
                        </span>
                        <div>
                          <p className="text-white font-medium">
                            {lesson.title}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {lesson.questions?.length || 0} Questions •{" "}
                            {lesson.duration}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {/* EDIT BUTTON */}
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setEditingLesson(lesson)}
                        >
                          ✏️ Edit Details
                        </Button>
                        <button
                          onClick={() =>
                            deleteLesson(lesson.id).then(refreshData)
                          }
                          className="text-red-500 p-2"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </Card>
          ))}

          {/* Add Module */}
          <div className="flex gap-4 mt-8">
            <Input
              placeholder="New Module Title"
              value={newModTitle}
              onChange={(e) => setNewModTitle(e.target.value)}
            />
            <Button onClick={handleAddModule}>Add Module</Button>
          </div>
        </div>

        {/* --- EDIT LESSON MODAL --- */}
        {editingLesson && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-[#111] border border-white/10 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col">
              {/* Modal Header */}
              <div className="p-6 border-b border-white/10 flex justify-between items-center sticky top-0 bg-[#111] z-10">
                <h2 className="text-xl font-bold text-white">Edit Lesson</h2>
                <button
                  onClick={() => setEditingLesson(null)}
                  className="text-gray-400 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* 1. Basic Info */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-primary uppercase tracking-wider">
                    Basic Info
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="Title"
                      value={editingLesson.title}
                      onChange={(e) =>
                        setEditingLesson({
                          ...editingLesson,
                          title: e.target.value,
                        })
                      }
                    />
                    <Input
                      label="Duration"
                      value={editingLesson.duration}
                      onChange={(e) =>
                        setEditingLesson({
                          ...editingLesson,
                          duration: e.target.value,
                        })
                      }
                    />
                  </div>
                  <Input
                    label="YouTube URL"
                    value={editingLesson.youtubeUrl || ""}
                    onChange={(e) =>
                      setEditingLesson({
                        ...editingLesson,
                        youtubeUrl: e.target.value,
                      })
                    }
                  />
                  <Input
                    label="Thumbnail URL"
                    value={editingLesson.thumbnailUrl || GOOGLE_THUMB_BASE}
                    onChange={(e) =>
                      setEditingLesson({
                        ...editingLesson,
                        thumbnailUrl: e.target.value,
                      })
                    }
                  />
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-white">
                      Description
                    </label>
                    <textarea
                      className="w-full bg-black/50 border border-white/10 rounded p-3 text-sm text-white focus:outline-none focus:border-primary"
                      value={editingLesson.description || ""}
                      onChange={(e) =>
                        setEditingLesson({
                          ...editingLesson,
                          description: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                {/* 2. Questions Manager */}
                <div className="space-y-4 pt-4 border-t border-white/10">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-primary uppercase tracking-wider">
                      LeetCode Questions
                    </h3>
                    <Button size="sm" variant="secondary" onClick={addQuestion}>
                      + Add Question
                    </Button>
                  </div>

                  <div className="space-y-3">
                    {editingLesson.questions?.map((q: any, i: number) => (
                      <div
                        key={i}
                        className="p-3 bg-white/5 rounded border border-white/5 flex gap-2 items-start group"
                      >
                        <div className="grid grid-cols-12 gap-2 w-full">
                          <div className="col-span-4">
                            <Input
                              placeholder="Title"
                              value={q.title}
                              onChange={(e) =>
                                updateQuestion(i, "title", e.target.value)
                              }
                            />
                          </div>
                          <div className="col-span-5">
                            <Input
                              placeholder="LeetCode URL"
                              value={q.leetcodeUrl}
                              onChange={(e) =>
                                updateQuestion(i, "leetcodeUrl", e.target.value)
                              }
                            />
                          </div>
                          <div className="col-span-3">
                            <select
                              className="w-full h-10 bg-black/50 border border-white/10 rounded px-2 text-sm text-white"
                              value={q.difficulty}
                              onChange={(e) =>
                                updateQuestion(i, "difficulty", e.target.value)
                              }
                            >
                              <option>Easy</option>
                              <option>Medium</option>
                              <option>Hard</option>
                            </select>
                          </div>
                        </div>
                        <button
                          onClick={() => removeQuestion(i)}
                          className="text-red-500 p-2 opacity-50 hover:opacity-100"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    {(!editingLesson.questions ||
                      editingLesson.questions.length === 0) && (
                      <p className="text-xs text-muted-foreground italic text-center py-2">
                        No questions added yet.
                      </p>
                    )}
                  </div>
                </div>

                {/* 3. Notes Manager (Optional, add similar logic if needed) */}
                <div className="space-y-4 pt-4 border-t border-white/10">
                  <h3 className="text-sm font-bold text-primary uppercase tracking-wider">
                    Notes
                  </h3>
                  {/* Simplified Notes Input for now - just one main link */}
                  <div className="p-3 bg-white/5 rounded border border-white/5">
                    <Input
                      label="GitHub Notes URL"
                      placeholder="https://github.com/..."
                      value={editingLesson.notes?.[0]?.url || ""}
                      onChange={(e) => {
                        const newNotes = [...(editingLesson.notes || [])];
                        if (newNotes.length === 0)
                          newNotes.push({
                            title: "Visual Notes",
                            source: "github",
                          });
                        newNotes[0].url = e.target.value;
                        setEditingLesson({ ...editingLesson, notes: newNotes });
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t border-white/10 bg-[#111] sticky bottom-0 flex justify-end gap-3">
                <Button
                  variant="secondary"
                  onClick={() => setEditingLesson(null)}
                >
                  Cancel
                </Button>
                <Button onClick={handleSaveLesson}>Save Changes</Button>
              </div>
            </div>
          </div>
        )}
      </Container>
    </AppShell>
  );
}
