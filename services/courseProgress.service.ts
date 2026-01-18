import { db } from "@/lib/firebase";
import {
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  collection,
  onSnapshot,
  increment,
  QuerySnapshot,
  DocumentData,
} from "firebase/firestore";

export interface CourseProgressRecord {
  courseId: string;
  isEnrolled: boolean;
  startedAt: any;
  lastAccessedLesson?: string;
  completedLessons: string[];
  totalLessons: number;
  progressPercentage: number;
  updatedAt: any;
}

export interface LessonProgress {
  lessonId: string;
  isCompleted: boolean;
  completedAt: any;
  timeSpent?: number; // in minutes
}

// Update course enrollment status
export const updateCourseEnrollment = async (
  userId: string,
  courseId: string,
) => {
  const courseRef = doc(db, "users", userId, "courseProgress", courseId);
  const courseSnap = await getDoc(courseRef);

  if (!courseSnap.exists()) {
    await setDoc(courseRef, {
      courseId,
      isEnrolled: true,
      startedAt: serverTimestamp(),
      completedLessons: [],
      totalLessons: 0,
      progressPercentage: 0,
      updatedAt: serverTimestamp(),
    });
  } else {
    await updateDoc(courseRef, {
      isEnrolled: true,
      updatedAt: serverTimestamp(),
    });
  }
};

// Update lesson completion status
export const updateLessonProgress = async (
  userId: string,
  courseId: string,
  lessonId: string,
) => {
  const courseRef = doc(db, "users", userId, "courseProgress", courseId);
  const courseSnap = await getDoc(courseRef);

  if (!courseSnap.exists()) {
    // First time accessing this course
    await setDoc(courseRef, {
      courseId,
      isEnrolled: true,
      startedAt: serverTimestamp(),
      lastAccessedLesson: lessonId,
      completedLessons: [lessonId],
      totalLessons: 0,
      progressPercentage: 0,
      updatedAt: serverTimestamp(),
    });
  } else {
    const courseData = courseSnap.data();
    const completedLessons = courseData.completedLessons || [];

    if (!completedLessons.includes(lessonId)) {
      completedLessons.push(lessonId);
    }

    await updateDoc(courseRef, {
      lastAccessedLesson: lessonId,
      completedLessons,
      updatedAt: serverTimestamp(),
    });
  }
};

// Get course progress data
export const getCourseProgress = async (
  userId: string,
  courseId: string,
): Promise<CourseProgressRecord | null> => {
  const courseRef = doc(db, "users", userId, "courseProgress", courseId);
  const courseSnap = await getDoc(courseRef);

  if (!courseSnap.exists()) {
    return null;
  }

  const data = courseSnap.data();
  return {
    courseId: data.courseId,
    isEnrolled: data.isEnrolled || false,
    startedAt: data.startedAt,
    lastAccessedLesson: data.lastAccessedLesson,
    completedLessons: data.completedLessons || [],
    totalLessons: data.totalLessons || 0,
    progressPercentage: data.progressPercentage || 0,
    updatedAt: data.updatedAt,
  } as CourseProgressRecord;
};

// Get all course progress for a user
export const getAllCourseProgress = async (
  userId: string,
): Promise<Record<string, CourseProgressRecord>> => {
  const coursesRef = collection(db, "users", userId, "courseProgress");
  const coursesSnap = await getDocs(coursesRef);

  const courseProgress: Record<string, CourseProgressRecord> = {};
  coursesSnap.forEach((doc) => {
    const data = doc.data();
    courseProgress[doc.id] = {
      courseId: data.courseId,
      isEnrolled: data.isEnrolled || false,
      startedAt: data.startedAt,
      lastAccessedLesson: data.lastAccessedLesson,
      completedLessons: data.completedLessons || [],
      totalLessons: data.totalLessons || 0,
      progressPercentage: data.progressPercentage || 0,
      updatedAt: data.updatedAt,
    } as CourseProgressRecord;
  });

  return courseProgress;
};

// Subscribe to course progress updates
export const subscribeToCourseProgress = (
  userId: string,
  callback: (data: Record<string, CourseProgressRecord>) => void,
) => {
  if (typeof window === "undefined") return () => {};

  console.log("🔍 Setting up course progress subscription for user:", userId);
  const q = collection(db, "users", userId, "courseProgress");
  console.log(
    "📁 Course progress collection path:",
    `users/${userId}/courseProgress`,
  );

  return onSnapshot(
    q,
    (snapshot: QuerySnapshot<DocumentData>) => {
      console.log("📊 Course progress snapshot received:", {
        size: snapshot.size,
        documents: snapshot.size,
        metadata: snapshot.metadata,
        empty: snapshot.empty,
      });

      const courseProgressData: Record<string, CourseProgressRecord> = {};

      if (snapshot.empty) {
        console.log("⚠️ Course progress collection is empty");
      } else {
        snapshot.forEach((doc: any) => {
          console.log("📝 Processing course progress document:", {
            id: doc.id,
            data: doc.data(),
            exists: doc.exists(),
          });
          const data = doc.data();
          courseProgressData[doc.id] = {
            courseId: data.courseId,
            isEnrolled: data.isEnrolled || false,
            startedAt: data.startedAt,
            lastAccessedLesson: data.lastAccessedLesson,
            completedLessons: data.completedLessons || [],
            totalLessons: data.totalLessons || 0,
            progressPercentage: data.progressPercentage || 0,
            updatedAt: data.updatedAt,
          } as CourseProgressRecord;
        });
      }

      console.log(
        "✅ Final processed course progress data:",
        courseProgressData,
      );
      callback(courseProgressData);
    },
    (error) => {
      console.error("❌ Course progress subscription error:", error);
    },
  );
};

// Mark lesson as completed (called when user completes a lesson)
export const markLessonCompleted = async (
  userId: string,
  courseId: string,
  lessonId: string,
) => {
  console.log("🎯 Marking lesson as completed:", {
    userId,
    courseId,
    lessonId,
  });

  const courseRef = doc(db, "users", userId, "courseProgress", courseId);
  const courseSnap = await getDoc(courseRef);

  if (!courseSnap.exists()) {
    // First time accessing this course - create initial progress
    console.log("📝 Creating initial course progress for course:", courseId);
    await setDoc(courseRef, {
      courseId,
      isEnrolled: true,
      startedAt: serverTimestamp(),
      lastAccessedLesson: lessonId,
      completedLessons: [lessonId],
      totalLessons: 0,
      progressPercentage: 0,
      updatedAt: serverTimestamp(),
    });
  } else {
    // Update existing course progress
    console.log("📝 Updating existing course progress for course:", courseId);
    const courseData = courseSnap.data();
    const completedLessons = courseData.completedLessons || [];

    if (!completedLessons.includes(lessonId)) {
      completedLessons.push(lessonId);
    }

    await updateDoc(courseRef, {
      ...courseData,
      lastAccessedLesson: lessonId,
      completedLessons,
      updatedAt: serverTimestamp(),
    });
  }
};

// Update course progress percentage (called when course data changes)
export const updateCourseProgressPercentage = async (
  userId: string,
  courseId: string,
  totalLessons: number,
) => {
  const courseRef = doc(db, "users", userId, "courseProgress", courseId);
  const courseSnap = await getDoc(courseRef);

  if (courseSnap.exists()) {
    const courseData = courseSnap.data();
    const completedLessons = courseData.completedLessons || [];
    const progressPercentage =
      totalLessons > 0
        ? Math.round((completedLessons.length / totalLessons) * 100)
        : 0;

    await updateDoc(courseRef, {
      totalLessons,
      progressPercentage,
      updatedAt: serverTimestamp(),
    });
  }
};
