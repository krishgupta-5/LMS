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
import { listModulesByCourseId } from "@/services/modules.service";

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
    leetcodeId?: number;
    leetcodeUrl?: string;
    difficulty?: string;
  }>;
  isPublished?: boolean;
};

async function listLessonsByModuleIds(moduleIds: string[]): Promise<Lesson[]> {
  if (moduleIds.length === 0) return [];

  const ref = collection(db, "lessons");
  const chunks: string[][] = [];
  for (let i = 0; i < moduleIds.length; i += 10) {
    chunks.push(moduleIds.slice(i, i + 10));
  }

  const results = await Promise.all(
    chunks.map(async (chunk) => {
      const q = query(ref, where("moduleId", "in", chunk));
      const snap = await withFirestoreRetry(() => getDocs(q));
      return snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Lesson, "id">),
      }));
    })
  );

  return results.flat();
}

export async function getLessonById(lessonId: string): Promise<Lesson | null> {
  const ref = doc(db, "lessons", lessonId);
  const snap = await withFirestoreRetry(() => getDoc(ref));

  if (!snap.exists()) return null;

  return {
    id: snap.id,
    ...(snap.data() as Omit<Lesson, "id">),
  };
}

export async function listPublishedLessonsByCourseId(
  courseId: string
): Promise<Lesson[]> {
  const all = await listLessonsByCourseId(courseId);
  const lessons = all.filter((l) => l.isPublished !== false);
  lessons.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  return lessons;
}

export async function listLessonsByCourseId(courseId: string): Promise<Lesson[]> {
  const ref = collection(db, "lessons");
  const q = query(ref, where("courseId", "==", courseId));
  const snap = await withFirestoreRetry(() => getDocs(q));

  const lessons = snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Lesson, "id">),
  }));

  if (lessons.length === 0) {
    const modules = await listModulesByCourseId(courseId);
    const moduleIds = modules.map((m) => m.id);
    const byModule = await listLessonsByModuleIds(moduleIds);
    byModule.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    return byModule;
  }

  lessons.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  return lessons;
}
