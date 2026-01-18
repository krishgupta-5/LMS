import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  DocumentSnapshot,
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
  createdAt?: string; // Changed to string for serialization
  updatedAt?: string;
};

// --- HELPER: Sanitize Firestore Data ---
const sanitizeData = (doc: DocumentSnapshot) => {
  const data = doc.data();
  if (!data) return null;
  return {
    id: doc.id,
    ...data,
    // Convert Timestamps to ISO Strings
    createdAt: data.createdAt?.toDate
      ? data.createdAt.toDate().toISOString()
      : null,
    updatedAt: data.updatedAt?.toDate
      ? data.updatedAt.toDate().toISOString()
      : null,
  };
};

export async function listPublishedCourses(): Promise<Course[]> {
  const ref = collection(db, "courses");
  const q = query(ref, where("isPublished", "==", true));
  const snap = await withFirestoreRetry(() => getDocs(q));

  // ✅ Applied sanitization
  const courses = snap.docs.map(sanitizeData) as Course[];

  courses.sort((a, b) => (a.title ?? "").localeCompare(b.title ?? ""));
  return courses;
}

export async function getCourseById(courseId: string): Promise<Course | null> {
  const ref = doc(db, "courses", courseId);
  const snap = await withFirestoreRetry(() => getDoc(ref));

  if (!snap.exists()) return null;

  // ✅ Applied sanitization
  return sanitizeData(snap) as Course;
}
