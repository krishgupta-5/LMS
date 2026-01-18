import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { withFirestoreRetry } from "@/lib/firestoreRetry";

export type Module = {
  id: string;
  title?: string;
  description?: string;
  courseId?: string;
  order?: number;
  isPublished?: boolean;
};

export async function listModulesByCourseId(
  courseId: string,
): Promise<Module[]> {
  const ref = collection(db, "modules");
  const q = query(ref, where("courseId", "==", courseId));
  const snap = await withFirestoreRetry(() => getDocs(q));

  const modules = snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Module, "id">),
  }));

  modules.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  return modules;
}

export async function listPublishedModulesByCourseId(
  courseId: string,
): Promise<Module[]> {
  const modules = await listModulesByCourseId(courseId);
  return modules.filter((m) => m.isPublished !== false);
}
