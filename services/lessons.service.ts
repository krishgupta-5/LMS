import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { withFirestoreRetry } from "@/lib/firestoreRetry";

export type Lesson = {
  id: string;
  title?: string;
  description?: string;
  courseId?: string;
  moduleId?: string;
  order?: number;
  day?: number;
  duration?: string;
  youtubeUrl?: string;
  thumbnailUrl?: string;
  questions?: Array<{
    title?: string;
    leetcodeId?: string | number;
    leetcodeUrl?: string;
    difficulty?: string;
  }>;
  notes?: Array<{
    title?: string;
    url?: string;
    source?: string;
  }>;
  isPublished?: boolean;
};

export async function getLessonById(lessonId: string): Promise<Lesson | null> {
  const ref = doc(db, "lessons", lessonId);
  const snap = await withFirestoreRetry(() => getDoc(ref));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Lesson;
}

export async function listLessonsByCourseId(
  courseId: string,
): Promise<Lesson[]> {
  const ref = collection(db, "lessons");
  const q = query(ref, where("courseId", "==", courseId));
  const snap = await withFirestoreRetry(() => getDocs(q));

  const lessons = snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  })) as Lesson[];

  // Sort by order or day to maintain the curriculum flow
  return lessons.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export async function listPublishedLessonsByCourseId(
  courseId: string,
): Promise<Lesson[]> {
  const all = await listLessonsByCourseId(courseId);
  // Change: Explicitly allow undefined to be true so data shows even if isPublished isn't set
  return all.filter((l) => l.isPublished !== false);
}
