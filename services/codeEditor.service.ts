import { db } from '@/lib/firebase';
import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
  deleteDoc,
  doc,
} from 'firebase/firestore';

export interface CodeSnippet {
  id?: string;
  userId: string;
  title: string;
  language: string;
  code: string;
  createdAt: any;
}

// ===============================
// JDOODLE CONFIGURATION
// ===============================
// Map frontend language names to JDoodle API specific identifiers and version indexes
const JDOODLE_MAP: Record<string, { id: string; versionIndex: string }> = {
  javascript: { id: 'nodejs', versionIndex: '4' },   // Node.js 17.x
  typescript: { id: 'typescript', versionIndex: '4' },// TypeScript 4.x
  python: { id: 'python3', versionIndex: '4' },      // Python 3.9.x
  java: { id: 'java', versionIndex: '4' },           // JDK 17.x
  c: { id: 'c', versionIndex: '5' },                 // GCC 11.1.0
  cpp: { id: 'cpp', versionIndex: '5' },             // G++ 11.1.0
  csharp: { id: 'csharp', versionIndex: '4' },       // Mono 6.12.0
  go: { id: 'go', versionIndex: '4' },               // Go 1.16.5
  rust: { id: 'rust', versionIndex: '4' },           // Rust 1.53.0
  php: { id: 'php', versionIndex: '4' },             // PHP 8.0.7
  ruby: { id: 'ruby', versionIndex: '4' },           // Ruby 3.0.1
  swift: { id: 'swift', versionIndex: '4' },         // Swift 5.3.3
  kotlin: { id: 'kotlin', versionIndex: '3' },       // Kotlin 1.5.10
};

// ===============================
// EXECUTE CODE (JDoodle)
// ===============================
export const executeCode = async (
  language: string,
  sourceCode: string,
  stdin: string = ''
) => {
  try {
    // Translate frontend language to JDoodle API format, default to index '0'
    const mapped = JDOODLE_MAP[language] || { id: language, versionIndex: '0' };

    const response = await fetch('/api/run', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        script: sourceCode,
        language: mapped.id,             // e.g., 'nodejs' instead of 'javascript'
        versionIndex: mapped.versionIndex, // Pass the correct version index to your backend
        stdin,
      }),
    });

    const data = await response.json();

    return data;
  } catch (error) {
    console.error('Execution failed:', error);
    throw new Error('Failed to execute code');
  }
};

// ===============================
// SAVE SNIPPET
// ===============================
export const saveSnippet = async (
  userId: string,
  title: string,
  language: string,
  code: string
) => {
  try {
    await addDoc(collection(db, 'users', userId, 'snippets'), {
      title: title || 'Untitled Snippet',
      language,
      code,
      createdAt: serverTimestamp(),
    });

    return { success: true };
  } catch (error) {
    console.error('Error saving snippet:', error);
    throw error;
  }
};

// ===============================
// GET USER SNIPPETS
// ===============================
export const getUserSnippets = async (userId: string) => {
  try {
    const q = query(
      collection(db, 'users', userId, 'snippets'),
      orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map(
      doc => ({ id: doc.id, ...doc.data() }) as CodeSnippet
    );
  } catch (error) {
    console.error('Error fetching snippets:', error);
    return [];
  }
};

// ===============================
// DELETE SNIPPET
// ===============================
export const deleteSnippet = async (
  userId: string,
  snippetId: string
) => {
  try {
    await deleteDoc(
      doc(db, 'users', userId, 'snippets', snippetId)
    );
  } catch (error) {
    console.error('Error deleting snippet:', error);
    throw error;
  }
};