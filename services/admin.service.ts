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
  setDoc
} from "firebase/firestore";
import { db } from "@/lib/firebase";

// --- COURSE OPERATIONS ---

// ✅ ADDED: Required for Admin Dashboard list
export async function getAllCourses() {
  const q = query(collection(db, "courses"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function createCourse(data: { title: string; description: string; difficulty: string }) {
  const ref = collection(db, "courses");
  return await addDoc(ref, {
    ...data,
    isPublished: false, 
    createdAt: serverTimestamp(),
  });
}

export async function updateCourse(courseId: string, data: Partial<{ title: string; description: string; difficulty: string; isPublished: boolean }>) {
  const ref = doc(db, "courses", courseId);
  await updateDoc(ref, { ...data, updatedAt: serverTimestamp() });
}

export async function deleteCourse(courseId: string) {
  // Note: confirm() might not work in server contexts, but fine for client-side service calls
  if(typeof window !== "undefined" && !confirm("Delete course? This will orphan all modules/lessons.")) return;
  await deleteDoc(doc(db, "courses", courseId));
}

// --- MODULE OPERATIONS ---

export async function getAdminModules(courseId: string) {
  const q = query(collection(db, "modules"), where("courseId", "==", courseId), orderBy("order", "asc"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function createModule(courseId: string, title: string, order: number) {
  await addDoc(collection(db, "modules"), {
    courseId,
    title,
    order,
    isPublished: true
  });
}

export async function deleteModule(moduleId: string) {
  await deleteDoc(doc(db, "modules", moduleId));
}

// --- LESSON OPERATIONS ---

export async function getAdminLessons(courseId: string) {
  const q = query(collection(db, "lessons"), where("courseId", "==", courseId), orderBy("order", "asc"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function createLesson(courseId: string, moduleId: string, data: { title: string; youtubeUrl?: string; order: number; duration?: string; questions?: any[]; notes?: any[] }) {
  await addDoc(collection(db, "lessons"), {
    courseId,
    moduleId,
    ...data,
    isPublished: true,
    createdAt: serverTimestamp()
  });
}

export async function deleteLesson(lessonId: string) {
  await deleteDoc(doc(db, "lessons", lessonId));
}

export async function updateLesson(lessonId: string, data: any) {
  const ref = doc(db, "lessons", lessonId);
  // We use { merge: true } so we don't overwrite existing fields like 'createdAt'
  await setDoc(ref, data, { merge: true });
}