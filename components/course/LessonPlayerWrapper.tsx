"use client";

import { useState, useEffect } from "react";
import YouTube, { YouTubeEvent } from 'react-youtube';
import { X, ThumbsUp, MessageCircle, ArrowRight, Play, CheckCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

// ✅ FIXED: Import from the correct 'courseProgress' service for Dashboard compatibility
import { 
  getCourseProgress, 
  markLessonCompleted, 
  updateCourseEnrollment 
} from "@/services/courseProgress.service";

// Keep these from the old service for XP and History
import { addMarkedVideoXP, updateLastAccessedLesson } from "@/services/progress.service";

import { useAuthGuard } from "@/lib/useAuthGuard";
import LessonActions from "@/components/course/LessonActions";

type LessonPlayerWrapperProps = {
  courseId: string;
  lesson: any;
  nextLessonId: string | null;
  modules: any[];
  sortedLessons: any[];
};

export default function LessonPlayerWrapper({
  courseId,
  lesson,
  nextLessonId,
  modules,
  sortedLessons,
}: LessonPlayerWrapperProps) {
  const router = useRouter();
  const user = useAuthGuard();
  
  // Sidebar State
  const [openModuleId, setOpenModuleId] = useState<string | null>(lesson.moduleId);
  
  // Track Completed Lessons locally
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);

  // Video State
  const [isVideoCompleted, setIsVideoCompleted] = useState(false);
  const [loading, setLoading] = useState(false); // Added loading state for button

  // Fetch User Progress on Mount
  useEffect(() => {
    if (user?.uid && courseId) {
        // ✅ 1. Ensure user is enrolled so document exists
        updateCourseEnrollment(user.uid, courseId);

        // ✅ 2. Fetch progress from the CORRECT service
        getCourseProgress(user.uid, courseId).then((data) => {
            if (data?.completedLessons) {
                setCompletedLessonIds(data.completedLessons);
            }
        });
    }
  }, [user, courseId]);

  // Group Lessons
  const lessonsByModule = modules.map(mod => ({
    ...mod,
    lessons: sortedLessons.filter(l => l.moduleId === mod.id)
  }));
  const orphanLessons = sortedLessons.filter(l => !l.moduleId);

  // --- HANDLERS ---

  const handleVideoStart = async () => {
    if (user && courseId && lesson.id) {
      try {
        await updateLastAccessedLesson(user.uid, courseId, lesson.id);
      } catch (err) {
        console.error("Failed to update last accessed lesson", err);
      }
    }
  };

  const handleVideoEnded = async (event: YouTubeEvent) => {
    setIsVideoCompleted(true);
    if (user) {
        // Trigger the completion logic automatically when video ends
        await handleMarkCompleted(); 
    }
  };

  // ✅ FIXED: New Handler to use the correct Service
  const handleMarkCompleted = async () => {
    if (!user || !courseId || !lesson.id) return;
    
    setLoading(true);
    try {
        // 1. Mark as complete in the NEW courseProgress collection (Fixes Dashboard)
        await markLessonCompleted(user.uid, courseId, lesson.id);
        
        // 2. Add XP (Keep existing XP logic)
        await addMarkedVideoXP(user.uid, lesson.title);

        // 3. Update Local State
        if (!completedLessonIds.includes(lesson.id)) {
            setCompletedLessonIds(prev => [...prev, lesson.id]);
        }
        setIsVideoCompleted(true);
        console.log("Lesson marked as complete in Course Progress DB");
        
    } catch (err) {
        console.error("Failed to mark lesson complete:", err);
    } finally {
        setLoading(false);
    }
  };

  const handleNextLesson = () => {
    if (nextLessonId) {
      router.push(`/courses/${courseId}/lessons/${nextLessonId}`);
    }
  };

  // --- LOGIC: HANDLE YOUTUBE REDIRECT ---
  const handleLikeCommentClick = () => {
    const url = lesson.youtubeUrl || lesson.videoUrl;
    
    if (url) {
      try {
        window.open(url, "_blank", "noopener,noreferrer");
      } catch (error) {
        window.location.href = url;
      }
    }
  };

  const getVideoId = (url: string) => {
    try {
        const u = new URL(url);
        if (u.hostname.includes("youtu.be")) return u.pathname.slice(1);
        if (u.pathname.includes("embed")) return u.pathname.split("/").pop();
        return u.searchParams.get("v");
    } catch (e) { return null; }
  };
  const videoId = getVideoId(lesson.youtubeUrl);


  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-start h-full">
      
      {/* === LEFT SIDEBAR (Collapsible) === */}
      <aside className="lg:col-span-3 order-2 lg:order-1 h-fit lg:sticky lg:top-24 space-y-6">
         
         <div className="rounded-xl border border-white/10 bg-[#0A0A0A] overflow-hidden">
            <div className="p-4 border-b border-white/5 bg-white/[0.02]">
                <h3 className="font-bold text-white text-sm">Course Content</h3>
            </div>
            
            <div className="divide-y divide-white/5 max-h-[calc(100vh-200px)] overflow-y-auto">
                {lessonsByModule.map((mod) => {
                    const isOpen = openModuleId === mod.id;
                    const isActiveModule = mod.id === lesson.moduleId;

                    return (
                        <div key={mod.id} className="group">
                            <button 
                                onClick={() => setOpenModuleId(isOpen ? null : mod.id)}
                                className={`w-full flex items-center justify-between p-4 text-left transition-colors ${isActiveModule ? 'bg-blue-500/5' : 'hover:bg-white/5'}`}
                            >
                                <span className={`text-sm font-bold ${isActiveModule ? 'text-blue-400' : 'text-gray-300'}`}>
                                    {mod.title}
                                </span>
                                <span className={`text-gray-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
                                    ▼
                                </span>
                            </button>

                            <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                                <div className="bg-[#050505] py-2">
                                    {mod.lessons.map((l: any) => {
                                        const isCurrent = l.id === lesson.id;
                                        const isCompleted = completedLessonIds.includes(l.id);

                                        return (
                                            <Link 
                                                key={l.id} 
                                                href={`/courses/${courseId}/lessons/${l.id}`}
                                                className={`flex items-center gap-3 px-4 py-2.5 text-xs transition-all border-l-2 ${
                                                    isCurrent 
                                                    ? 'border-blue-500 bg-blue-500/10 text-white' 
                                                    : 'border-transparent text-gray-500 hover:text-gray-300 hover:bg-white/5'
                                                }`}
                                            >
                                                {isCompleted ? (
                                                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-green-500 text-[10px] font-bold text-black">
                                                        ✓
                                                    </span>
                                                ) : (
                                                    <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${isCurrent ? 'bg-blue-400 animate-pulse' : 'bg-gray-700'}`} />
                                                )}
                                                
                                                <span className={`truncate ${isCompleted ? 'text-gray-400 line-through decoration-white/20' : ''}`}>
                                                    {l.title}
                                                </span>
                                            </Link>
                                        )
                                    })}
                                </div>
                            </div>
                        </div>
                    )
                })}

                {/* Orphan Lessons */}
                {orphanLessons.length > 0 && (
                     <div className="p-4">
                        <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Other Lessons</div>
                        {orphanLessons.map(l => {
                             const isCompleted = completedLessonIds.includes(l.id);
                             return (
                                <Link 
                                    key={l.id} 
                                    href={`/courses/${courseId}/lessons/${l.id}`}
                                    className={`flex items-center gap-2 py-2 text-xs ${l.id === lesson.id ? 'text-blue-400 font-bold' : 'text-gray-400'}`}
                                >
                                    {isCompleted && <span className="text-green-500 text-[10px]">✓</span>}
                                    <span className={isCompleted ? 'line-through decoration-white/20' : ''}>{l.title}</span>
                                </Link>
                             )
                        })}
                     </div>
                )}
            </div>
         </div>
      </aside>

      {/* === RIGHT MAIN CONTENT === */}
      <main className="lg:col-span-9 order-1 lg:order-2 flex flex-col gap-8">
         
         <div className="relative group w-full">
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-1000"></div>
            
            <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-black shadow-2xl z-10">
               {videoId ? (
                   <YouTube
                       videoId={videoId}
                       className="h-full w-full"
                       iframeClassName="h-full w-full"
                       opts={{
                           width: '100%',
                           height: '100%',
                           playerVars: {
                               autoplay: 0,
                               modestbranding: 1,
                               rel: 0,
                           },
                       }}
                       onPlay={handleVideoStart}
                       onEnd={handleVideoEnded}
                   />
               ) : (
                   <div className="flex items-center justify-center h-full text-gray-500">Video not available</div>
               )}

               {isVideoCompleted && (
                 <div className="absolute inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-300">
                   <div className="bg-[#09090b] border border-zinc-800 p-8 rounded-xl max-w-md w-full shadow-2xl relative text-center">
                     
                     {/* Close Button */}
                     <button 
                       onClick={() => setIsVideoCompleted(false)}
                       className="absolute top-4 right-4 text-zinc-500 hover:text-white transition-colors"
                     >
                       <X className="w-5 h-5" />
                     </button>

                     {/* Icon */}
                     <div className="mx-auto w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-6 border border-red-500/20">
                       <ThumbsUp className="w-8 h-8 text-red-500" />
                     </div>

                     {/* Text */}
                     <h3 className="text-2xl font-bold text-white mb-2">Lesson Completed!</h3>
                     <p className="text-zinc-400 mb-8 text-sm leading-relaxed">
                       If this video helped you, please support the channel by dropping a <span className="text-white font-bold">Like & Comment</span> on YouTube.
                     </p>

                     {/* Actions */}
                     <div className="space-y-3">
                       <button
                         onClick={handleLikeCommentClick}
                         className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg flex items-center justify-center gap-2 transition-all shadow-lg shadow-red-900/20"
                       >
                         <MessageCircle className="w-4 h-4" />
                         Like & Comment on YouTube
                       </button>

                       {nextLessonId && (
                         <Link 
                           href={`/courses/${courseId}/lessons/${nextLessonId}`}
                           className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 font-bold rounded-lg flex items-center justify-center gap-2 transition-all"
                         >
                           Next Lesson <ArrowRight className="w-4 h-4" />
                         </Link>
                       )}
                     </div>

                   </div>
                 </div>
               )}
            </div>
         </div>

         {/* Header Info */}
         <div className="flex flex-col gap-6 border-b border-white/5 pb-8">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="space-y-3">
                    <div className="flex items-center gap-3">
                        {lesson.day && (
                            <span className="inline-flex items-center gap-1.5 rounded bg-blue-500/10 border border-blue-500/20 px-2.5 py-0.5 text-[10px] font-bold text-blue-400 uppercase tracking-widest">
                            DAY {lesson.day}
                            </span>
                        )}
                        {(completedLessonIds.includes(lesson.id)) && (
                             <span className="text-green-500 text-xs font-bold flex items-center gap-1">
                                ✓ Completed
                             </span>
                        )}
                    </div>
                    <h1 className="text-2xl md:text-3xl font-bold text-white leading-tight">{lesson.title}</h1>
                </div>
                
                {/* MANUAL MARK COMPLETED BUTTON (Updated to use new handler) */}
                <div className="shrink-0">
                    <button
                        onClick={handleMarkCompleted}
                        disabled={loading || completedLessonIds.includes(lesson.id)}
                        className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold text-sm uppercase tracking-wider transition-all ${
                        completedLessonIds.includes(lesson.id)
                            ? "bg-green-500/10 text-green-500 border border-green-500/20 cursor-default"
                            : "bg-red-600 text-white hover:bg-red-700 shadow-lg shadow-red-900/20"
                        }`}
                    >
                        {loading ? (
                        <span className="animate-pulse">Saving...</span>
                        ) : completedLessonIds.includes(lesson.id) ? (
                        <>
                            <CheckCircle className="w-5 h-5" /> Completed
                        </>
                        ) : (
                        <>
                            <CheckCircle className="w-5 h-5" /> Mark as Completed
                        </>
                        )}
                    </button>
                </div>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed max-w-4xl">{lesson.description}</p>
         </div>

         {/* Resources (Same as before) */}
         <div className="grid md:grid-cols-2 gap-6">
            <div className="group rounded-xl border border-white/10 bg-[#0A0A0A] p-5 hover:border-purple-500/30 hover:bg-purple-500/[0.02] transition-all h-full">
                <div className="flex items-center gap-3 mb-4">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/10 text-purple-500">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                    </div>
                    <h3 className="font-bold text-white text-sm">Lecture Notes</h3>
                </div>

                {lesson.notes && lesson.notes.length > 0 ? (
                <div className="space-y-2">
                    {lesson.notes.map((note: any, idx: number) => (
                    <a 
                        key={idx} 
                        href={note.url} 
                        target="_blank" 
                        className="flex items-center gap-3 rounded-lg border border-white/5 bg-white/5 p-3 hover:bg-white/10 transition-all group/item"
                    >
                        <span className="text-xs font-medium text-gray-300 group-hover/item:text-white truncate flex-1">{note.title}</span>
                        <span className="text-[10px] text-gray-600 group-hover/item:text-white">↗</span>
                    </a>
                    ))}
                </div>
                ) : (
                <div className="py-4 text-center border border-dashed border-white/10 rounded-lg">
                    <p className="text-xs text-gray-500 italic">No notes added.</p>
                </div>
                )}
            </div>

            <div className="group rounded-xl border border-white/10 bg-[#0A0A0A] p-5 hover:border-green-500/30 hover:bg-green-500/[0.02] transition-all h-full">
                <div className="flex items-center gap-3 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-500/10 text-green-500">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
                </div>
                <h3 className="font-bold text-white text-sm">Practice Problems</h3>
                </div>
                
                {lesson.questions && lesson.questions.length > 0 ? (
                <div className="space-y-2">
                    {lesson.questions.map((q: any, idx: number) => (
                    <a
                        key={idx}
                        href={q.leetcodeUrl}
                        target="_blank"
                        className="flex items-center justify-between rounded-lg border border-white/5 bg-white/5 p-3 hover:bg-white/10 transition-all group/item"
                    >
                        <div className="flex items-center gap-3 overflow-hidden">
                        <span className="text-xs font-mono text-gray-600 group-hover/item:text-white shrink-0">{idx + 1}</span>
                        <p className="text-xs font-medium text-gray-300 group-hover/item:text-white truncate">{q.title}</p>
                        </div>
                        <span className={`shrink-0 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${
                        q.difficulty === "Easy" ? "bg-green-500/10 text-green-500 border-green-500/20" :
                        q.difficulty === "Medium" ? "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" :
                        "bg-red-500/10 text-red-500 border-red-500/20"
                        }`}>
                        {q.difficulty}
                        </span>
                    </a>
                    ))}
                </div>
                ) : (
                <div className="py-4 text-center border border-dashed border-white/10 rounded-lg">
                    <p className="text-xs text-gray-500 italic">No problems assigned.</p>
                </div>
                )}
            </div>
         </div>

      </main>
    </div>
  );
}