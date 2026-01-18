import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
  orderBy,
  setDoc,
  DocumentSnapshot,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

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

// --- COURSE OPERATIONS ---

export async function getAllCourses() {
  const q = query(collection(db, "courses"));
  const snap = await getDocs(q);
  // ✅ Applied sanitization
  return snap.docs.map(sanitizeData);
}

export async function createCourse(data: {
  title: string;
  description: string;
  difficulty: string;
  startDate?: string;
  duration?: string;
  status?: string;
  isPublished?: boolean;
  language?: string;
  thumbnailUrl?: string;
  launchVideoUrl?: string;
  prerequisites?: string[];
  resources?: any[];
  learningOutcomes?: string[];
  faq?: any[];
}) {
  const ref = collection(db, "courses");
  return await addDoc(ref, {
    ...data,
    isPublished: false,
    createdAt: serverTimestamp(),
  });
}

export async function updateCourse(
  courseId: string,
  data: Partial<{
    title: string;
    description: string;
    difficulty: string;
    isPublished: boolean;
    startDate?: string;
    duration?: string;
    status?: string;
    language?: string;
    thumbnailUrl?: string;
    launchVideoUrl?: string;
    prerequisites?: string[];
    learningOutcomes?: string[];
    resources?: any[];
    faq?: any[];
  }>,
) {
  const ref = doc(db, "courses", courseId);
  await updateDoc(ref, { ...data, updatedAt: serverTimestamp() });
}

export async function deleteCourse(courseId: string) {
  if (
    typeof window !== "undefined" &&
    !confirm("Delete course? This will orphan all modules/lessons.")
  )
    return;
  await deleteDoc(doc(db, "courses", courseId));
}

// --- MODULE OPERATIONS ---

export async function getAdminModules(courseId: string) {
  const q = query(
    collection(db, "modules"),
    where("courseId", "==", courseId),
    orderBy("order", "asc"),
  );
  const snap = await getDocs(q);
  // ✅ Applied sanitization
  return snap.docs.map(sanitizeData);
}

export async function createModule(
  courseId: string,
  title: string,
  order: number,
) {
  await addDoc(collection(db, "modules"), {
    courseId,
    title,
    order,
    isPublished: true,
    createdAt: serverTimestamp(),
  });
}

export async function deleteModule(moduleId: string) {
  await deleteDoc(doc(db, "modules", moduleId));
}

// --- LESSON OPERATIONS ---

export async function getAdminLessons(courseId: string) {
  const q = query(
    collection(db, "lessons"),
    where("courseId", "==", courseId),
    orderBy("order", "asc"),
  );
  const snap = await getDocs(q);
  // ✅ Applied sanitization
  return snap.docs.map(sanitizeData);
}

export async function createLesson(
  courseId: string,
  moduleId: string,
  data: {
    title: string;
    youtubeUrl?: string;
    order: number;
    duration?: string;
    questions?: any[];
    notes?: any[];
  },
) {
  await addDoc(collection(db, "lessons"), {
    courseId,
    moduleId,
    ...data,
    isPublished: true,
    createdAt: serverTimestamp(),
  });
}

export async function deleteLesson(lessonId: string) {
  await deleteDoc(doc(db, "lessons", lessonId));
}

export async function updateLesson(lessonId: string, data: any) {
  const ref = doc(db, "lessons", lessonId);
  // ✅ Safety: Remove ID and converted strings so we don't save them back to DB
  const { id, createdAt, updatedAt, ...cleanData } = data;

  await setDoc(
    ref,
    {
      ...cleanData,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}
