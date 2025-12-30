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

export type Course = {
  id: string;
  title?: string;
  description?: string;
  difficulty?: string;
  isPublished?: boolean;
  thumbnailUrl?: string;
};

export async function listPublishedCourses(): Promise<Course[]> {
  const ref = collection(db, "courses");
  const q = query(ref, where("isPublished", "==", true));
  const snap = await withFirestoreRetry(() => getDocs(q));

  const courses = snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Course, "id">),
  }));

  courses.sort((a, b) => (a.title ?? "").localeCompare(b.title ?? ""));
  return courses;
}

export async function getCourseById(courseId: string): Promise<Course | null> {
  const ref = doc(db, "courses", courseId);
  const snap = await withFirestoreRetry(() => getDoc(ref));

  if (!snap.exists()) return null;

  return {
    id: snap.id,
    ...(snap.data() as Omit<Course, "id">),
  };
}
