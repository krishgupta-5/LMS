"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import { useAuth } from "@/components/layout/AuthProvider";
import { getCourseProgress } from "@/services/progress.service";

export default function CourseDetailActions({
  courseId,
  firstLessonId,
}: {
  courseId: string;
  firstLessonId: string | null;
}) {
  const user = useAuth();
  const router = useRouter();
  const [continueLessonId, setContinueLessonId] = useState<string | null>(null);

  const canContinue = useMemo(() => {
    return Boolean(firstLessonId) && (Boolean(user) ? true : false);
  }, [firstLessonId, user]);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      if (!user || !firstLessonId) {
        setContinueLessonId(null);
        return;
      }

      const progress = await getCourseProgress(user.uid, courseId);
      if (cancelled) return;

      const last = (progress as any)?.lastAccessedLesson;
      setContinueLessonId(typeof last === "string" ? last : null);
    }

    run();

    return () => {
      cancelled = true;
    };
  }, [user, courseId, firstLessonId]);

  if (user === undefined) {
    return null;
  }

  if (user === null) {
    return (
      <div className="w-full sm:w-auto">
        <Button
          variant="secondary"
          fullWidth={false}
          onClick={() => router.push("/auth/login")}
        >
          Login to track progress
        </Button>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:justify-end">
      <div className="hidden text-right text-xs text-muted-foreground sm:block">
        Progress tracking enabled
      </div>
      <Button
        variant="secondary"
        fullWidth={false}
        disabled={!canContinue}
        onClick={() => {
          const target = continueLessonId ?? firstLessonId;
          if (!target) return;
          router.push(`/courses/${courseId}/lessons/${target}`);
        }}
      >
        Continue learning
      </Button>
    </div>
  );
}
