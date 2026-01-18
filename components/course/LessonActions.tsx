'use client';

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import { useAuth } from "@/components/layout/AuthProvider";
import {
  markLessonCompleted,
  getCourseProgress,
  addMarkedVideoXP,
} from "@/services/progress.service";

export default function LessonActions({
  courseId,
  lessonId,
  lessonTitle, // ✅ 1. Accept lessonTitle as a prop
  nextLessonId,
}: {
  courseId: string;
  lessonId: string;
  lessonTitle: string; // ✅ 2. Define type
  nextLessonId: string | null;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (user) {
      getCourseProgress(user.uid, courseId).then((data: any) => {
        if (data?.completedLessons?.includes(lessonId)) {
          setIsCompleted(true);
        }
      });
    }
  }, [user, courseId, lessonId]);

  async function handleMarkComplete() {
    if (!user) {
      router.push('/auth/login');
      return;
    }

    setSubmitting(true);
    try {
      // Award XP for marking video complete (20 XP) - same as video completion
      await addMarkedVideoXP(user.uid, lessonTitle);

      // Mark lesson as complete
      await markLessonCompleted(user.uid, courseId, lessonId, lessonTitle);
      setIsCompleted(true);

      // Trigger Animation
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 2000);

      // Optional: Auto-redirect to next lesson
      if (nextLessonId) {
        // setTimeout(() => router.push(`/courses/${courseId}/lessons/${nextLessonId}`), 1000);
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (user === undefined) return null;

  // STRICT SIZING: h-10 (40px) and fixed width on desktop (w-40 / 160px)
  const commonClasses =
    "h-10 w-full sm:w-40 flex items-center justify-center transition-all";

  return (
    <div className="flex flex-col gap-3 w-full sm:w-auto sm:flex-row sm:items-center">
      <div className="relative w-full sm:w-auto">
        {/* Confetti / Glow Effect */}
        {showConfetti && (
          <div className="absolute inset-0 -z-10 animate-ping rounded-lg bg-green-500/30 opacity-75 duration-1000" />
        )}

        {user === null ? (
          <div className="rounded-md border border-border bg-muted/40 p-3 text-xs text-muted-foreground text-center">
            Login to track
          </div>
        ) : isCompleted ? (
          // STATE 1: COMPLETED
          <div
            className={`${commonClasses} gap-2 rounded-md border border-green-500/20 bg-green-500/10 px-4 text-sm font-semibold text-green-500 animate-in fade-in zoom-in duration-300 select-none`}
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={3}
                d="M5 13l4 4L19 7"
              />
            </svg>
            <span>Completed</span>
          </div>
        ) : (
          // STATE 2: BUTTON (Normal & Saving)
          <Button
            onClick={handleMarkComplete}
            disabled={submitting}
            className={`${commonClasses} active:scale-95`}
          >
            {submitting ? (
              <span className="flex items-center gap-2">
                <svg
                  className="animate-spin h-4 w-4 text-current"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  ></path>
                </svg>
                Saving...
              </span>
            ) : (
              'Mark Complete'
            )}
          </Button>
        )}
      </div>

      <Button
        variant="secondary"
        className="w-full sm:w-40"
        onClick={() => {
          if (nextLessonId) {
            router.push(`/courses/${courseId}/lessons/${nextLessonId}`);
          } else {
            router.push(`/courses/${courseId}`);
          }
        }}
      >
        {nextLessonId ? 'Next Lesson →' : 'Back to Course'}
      </Button>
    </div>
  );
}
