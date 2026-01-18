import { db } from '@/lib/firebase';
import {
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  serverTimestamp,
  collection,
  onSnapshot,
  arrayUnion, // ✅ CRITICAL IMPORT
  QuerySnapshot,
  DocumentData,
} from 'firebase/firestore';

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

// 1. Mark lesson as completed (The function that was failing)
export const markLessonCompleted = async (userId: string, courseId: string, lessonId: string) => {
  console.log('🎯 Marking lesson as completed:', { userId, courseId, lessonId });

  if (!userId || !courseId || !lessonId) return;

  const courseRef = doc(db, 'users', userId, 'courseProgress', courseId);
  const courseSnap = await getDoc(courseRef);

  if (!courseSnap.exists()) {
    // Create new document if it doesn't exist
    await setDoc(courseRef, {
      courseId,
      isEnrolled: true,
      startedAt: serverTimestamp(),
      lastAccessedLesson: lessonId,
      completedLessons: [lessonId], // Start array with this lesson
      totalLessons: 0,
      progressPercentage: 0,
      updatedAt: serverTimestamp(),
    });
  } else {
    // ✅ ATOMIC UPDATE: Safely add lessonId to the array
    await updateDoc(courseRef, {
      completedLessons: arrayUnion(lessonId),
      lastAccessedLesson: lessonId,
      updatedAt: serverTimestamp(),
    });
  }
};

// 2. Subscribe to updates (Used by Dashboard)
export const subscribeToCourseProgress = (
  userId: string,
  callback: (data: Record<string, CourseProgressRecord>) => void
) => {
  if (typeof window === 'undefined') return () => {};

  const q = collection(db, 'users', userId, 'courseProgress');

  return onSnapshot(
    q,
    (snapshot: QuerySnapshot<DocumentData>) => {
      const courseProgressData: Record<string, CourseProgressRecord> = {};

      snapshot.forEach(doc => {
        const data = doc.data();
        courseProgressData[doc.id] = {
          courseId: data.courseId || doc.id,
          isEnrolled: data.isEnrolled || false,
          startedAt: data.startedAt,
          lastAccessedLesson: data.lastAccessedLesson,
          completedLessons: data.completedLessons || [],
          totalLessons: data.totalLessons || 0,
          progressPercentage: data.progressPercentage || 0,
          updatedAt: data.updatedAt,
        } as CourseProgressRecord;
      });

      callback(courseProgressData);
    },
    error => {
      console.error('❌ Course progress subscription error:', error);
    }
  );
};

// 3. Update Progress Percentage
export const updateCourseProgressPercentage = async (
  userId: string,
  courseId: string,
  totalLessons: number
) => {
  const courseRef = doc(db, 'users', userId, 'courseProgress', courseId);
  const courseSnap = await getDoc(courseRef);

  if (courseSnap.exists()) {
    const courseData = courseSnap.data();
    const completedLessons = courseData.completedLessons || [];
    const progressPercentage =
      totalLessons > 0 ? Math.round((completedLessons.length / totalLessons) * 100) : 0;

    await updateDoc(courseRef, {
      totalLessons,
      progressPercentage,
      updatedAt: serverTimestamp(),
    });
  }
};

// 4. Update Enrollment
export const updateCourseEnrollment = async (userId: string, courseId: string) => {
  const courseRef = doc(db, 'users', userId, 'courseProgress', courseId);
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
  }
};

// 5. Get Single Course Progress
export const getCourseProgress = async (
  userId: string,
  courseId: string
): Promise<CourseProgressRecord | null> => {
  const courseRef = doc(db, 'users', userId, 'courseProgress', courseId);
  const courseSnap = await getDoc(courseRef);

  if (!courseSnap.exists()) return null;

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
