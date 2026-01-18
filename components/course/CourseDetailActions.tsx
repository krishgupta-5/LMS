"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import { useAuth } from "@/components/layout/AuthProvider";
import { getCourseProgress, enrollCourse } from "@/services/progress.service";

export default function CourseDetailActions({
  courseId,
  firstLessonId,
}: {
  courseId: string;
  firstLessonId: string | null;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState<any>(null);

  useEffect(() => {
    if (user && courseId) {
      getCourseProgress(user.uid, courseId).then(setProgress);
    }
  }, [user, courseId]);

  async function handleStart() {
    // 1. Auth Guard
    if (!user) {
      router.push("/auth/login");
      return;
    }

    if (!firstLessonId) return;

    setLoading(true);
    try {
      // 2. Logic: If they have completed lessons, resume from last accessed. If no completed lessons, go to first lesson.
      let targetLesson: string;

      if (
        progress &&
        progress.completedLessons &&
        progress.completedLessons.length > 0
      ) {
        // Existing user with progress - go to last accessed lesson
        targetLesson = progress.lastAccessedLesson || firstLessonId;
      } else {
        // New user or user with no completed lessons - go to first lesson
        targetLesson = firstLessonId;
      }

      if (!progress) {
        // Create the enrollment record in Firestore for new users
        await enrollCourse(user.uid, courseId, targetLesson);
      }

      // 3. Redirect
      router.push(`/courses/${courseId}/lessons/${targetLesson}`);
    } catch (err) {
      console.error("Enrollment failed", err);
    } finally {
      setLoading(false);
    }
  }

  // If data is loading (user is undefined), show a skeleton button
  if (user === undefined) {
    return <div className="h-10 w-32 animate-pulse rounded bg-white/10" />;
  }

  const isEnrolled = !!progress;

  return (
    <div className="flex w-full flex-col gap-3 sm:w-auto">
      <Button
        onClick={handleStart}
        disabled={loading || !firstLessonId}
        className="h-12 px-8 text-base shadow-[0_0_20px_-5px_rgba(249,115,22,0.4)] hover:shadow-[0_0_30px_-5px_rgba(249,115,22,0.6)]"
      >
        {loading
          ? "Loading..."
          : isEnrolled
            ? "Continue Learning"
            : "Start Learning Now"}
      </Button>
      {!isEnrolled && (
        <p className="text-center text-xs text-muted-foreground">
          Join 10,000+ others enrolled
        </p>
      )}
    </div>
  );
}
