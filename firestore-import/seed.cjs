const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const modules = require('./modules.json');
const lessons = require('./lessons.json');
const serviceAccount = require('./serviceAccountKey.json');

initializeApp({
  credential: cert(serviceAccount),
  projectId: serviceAccount.project_id,
});

const db = getFirestore();

const args = new Set(process.argv.slice(2));
const seedModulesEnabled =
<<<<<<< HEAD
  args.size === 0 || args.has('--all') || args.has('--modules') || args.has('--module');
const seedLessonsEnabled =
  args.size === 0 || args.has('--all') || args.has('--lessons') || args.has('--lesson');
=======
  args.size === 0 ||
  args.has("--all") ||
  args.has("--modules") ||
  args.has("--module");
const seedLessonsEnabled =
  args.size === 0 ||
  args.has("--all") ||
  args.has("--lessons") ||
  args.has("--lesson");
>>>>>>> 9e3037a (Update codebase with recent changes)

async function seedModules() {
  const batch = db.batch();

  for (const [id, data] of Object.entries(modules.modules)) {
    const ref = db.collection('modules').doc(id);
    batch.set(ref, data);
  }

  await batch.commit();
  console.log('✅ Modules seeded successfully');
}

async function seedLessons() {
  const batch = db.batch();

  for (const [id, data] of Object.entries(lessons.lessons)) {
    const ref = db.collection('lessons').doc(id);
    batch.set(ref, data);
  }

  await batch.commit();
  console.log('✅ Lessons seeded successfully');
}

async function seedAll() {
  if (seedModulesEnabled) {
    await seedModules();
  }

  if (seedLessonsEnabled) {
    await seedLessons();
  }
}

seedAll().catch(console.error);
