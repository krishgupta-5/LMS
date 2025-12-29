"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import { useAuth } from "@/components/layout/AuthProvider";
import { markLessonCompleted } from "@/services/progress.service";

export default function LessonActions({
  courseId,
  lessonId,
  nextLessonId,
}: {
  courseId: string;
  lessonId: string;
  nextLessonId: string | null;
}) {
  const user = useAuth();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);

  const canMarkComplete = useMemo(() => {
    return Boolean(user) && !submitting;
  }, [user, submitting]);

  async function handleMarkComplete() {
    if (!user) {
      router.push("/auth/login");
      return;
    }

    setSubmitting(true);
    try {
      await markLessonCompleted(user.uid, courseId, lessonId);
      setCompleted(true);
    } finally {
      setSubmitting(false);
    }
  }

  if (user === undefined) {
    return null;
  }

  if (user === null) {
    return (
      <div className="space-y-3">
        <div className="rounded-md border border-border bg-muted/40 p-3 text-sm text-muted-foreground">
          Login to mark lessons complete and track your progress.
        </div>
        <Button onClick={() => router.push("/auth/login")}>Login to track progress</Button>
        <Button variant="secondary" onClick={() => router.push(`/courses/${courseId}`)}>
          Back to course
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {completed ? (
        <div className="rounded-md border border-border bg-muted/40 p-3 text-sm text-muted-foreground">
          Saved. This lesson is marked complete.
        </div>
      ) : null}

      <Button disabled={!canMarkComplete} onClick={handleMarkComplete}>
        {submitting ? "Saving…" : completed ? "Completed" : "Mark complete"}
      </Button>

      <Button
        variant="secondary"
        onClick={() => {
          if (nextLessonId) {
            router.push(`/courses/${courseId}/lessons/${nextLessonId}`);
          } else {
            router.push(`/courses/${courseId}`);
          }
        }}
      >
        Next lesson
      </Button>
    </div>
  );
}
