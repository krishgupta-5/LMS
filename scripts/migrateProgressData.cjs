// Migration script to separate question progress from course progress
const { db } = require("../lib/firebase");
const {
  collection,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  doc,
} = require("firebase/firestore");

async function migrateProgressData() {
  console.log("Starting migration of progress data...");

  try {
    // Get all users (you might want to limit this to specific users in production)
    const usersSnapshot = await getDocs(collection(db, "users"));

    for (const userDoc of usersSnapshot.docs) {
      const userId = userDoc.id;
      console.log(`Migrating user: ${userId}`);

      // Get current progress data
      const progressSnapshot = await getDocs(
        collection(db, "users", userId, "progress"),
      );

      const questionProgress = {};
      const courseProgress = {};

      // Separate question progress from course progress
      for (const progressDoc of progressSnapshot.docs) {
        const data = progressDoc.data();
        const docId = progressDoc.id;

        if (docId.startsWith("lesson_") || data.courseId) {
          // This is course/lesson progress
          if (!courseProgress[data.courseId]) {
            courseProgress[data.courseId] = {
              courseId: data.courseId,
              isEnrolled: true,
              startedAt: data.startedAt || data.solvedAt,
              completedLessons: [],
              totalLessons: 0,
              progressPercentage: 0,
              updatedAt: new Date(),
            };
          }

          if (!courseProgress[data.courseId].completedLessons.includes(docId)) {
            courseProgress[data.courseId].completedLessons.push(docId);
          }
        } else {
          // This is question progress
          questionProgress[docId] = data;
        }
      }

      // Update question progress (keep existing structure)
      for (const [questionId, questionData] of Object.entries(
        questionProgress,
      )) {
        await setDoc(
          doc(db, "users", userId, "questionProgress", questionId),
          questionData,
        );
      }

      // Update course progress
      for (const [courseId, courseData] of Object.entries(courseProgress)) {
        const courseRef = doc(db, "users", userId, "courseProgress", courseId);
        const existingCourse = await getDoc(courseRef);

        if (existingCourse.exists()) {
          await updateDoc(courseRef, {
            ...courseData,
            updatedAt: new Date(),
          });
        } else {
          await setDoc(courseRef, courseData);
        }
      }

      console.log(
        `Migrated ${Object.keys(questionProgress).length} questions and ${Object.keys(courseProgress).length} courses for user ${userId}`,
      );
    }

    console.log("Migration completed successfully!");
  } catch (error) {
    console.error("Migration failed:", error);
  }
}

// Run the migration
migrateProgressData()
  .then(() => {
    console.log("Migration script finished");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Migration script failed:", error);
    process.exit(1);
  });
