import { doc, getDoc, setDoc, arrayUnion, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

export async function markLessonCompleted(
  userId: string,
  courseId: string,
  lessonId: string
) {
  const ref = doc(db, "users", userId, "progress", courseId);

  await setDoc(
    ref,
    {
      completedLessons: arrayUnion(lessonId),
      lastAccessedLesson: lessonId,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function getCourseProgress(
  userId: string,
  courseId: string
) {
  const ref = doc(db, "users", userId, "progress", courseId);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}
