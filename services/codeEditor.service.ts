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

// --- PISTON API CONFIG ---
const PISTON_API_URL = 'https://emkc.org/api/v2/piston/execute';

export const LANGUAGE_VERSIONS: Record<string, string> = {
  javascript: '18.15.0',
  typescript: '5.0.3',
  python: '3.10.0',
  java: '15.0.2',
  c: '10.2.0',
  cpp: '10.2.0',
  go: '1.16.2',
  rust: '1.68.2',
  php: '8.2.3',
};

export interface CodeSnippet {
  id?: string;
  userId: string;
  title: string;
  language: string;
  code: string;
  createdAt: any;
}

// 1. EXECUTE CODE (Updated to accept stdin)
export const executeCode = async (language: string, sourceCode: string, stdin: string = '') => {
  const runtimeLanguage = language === 'c' || language === 'cpp' ? 'c++' : language;

  try {
    const response = await fetch(PISTON_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: runtimeLanguage,
        version: LANGUAGE_VERSIONS[language] || '*',
        files: [{ content: sourceCode }],
        stdin: stdin, // ✅ Pass standard input here
      }),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Execution failed:', error);
    throw new Error('Failed to execute code');
  }
};

// 2. SAVE SNIPPET (Unchanged)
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

// 3. GET USER SNIPPETS (Unchanged)
export const getUserSnippets = async (userId: string) => {
  try {
    const q = query(collection(db, 'users', userId, 'snippets'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as CodeSnippet);
  } catch (error) {
    console.error('Error fetching snippets:', error);
    return [];
  }
};

// 4. DELETE SNIPPET (Unchanged)
export const deleteSnippet = async (userId: string, snippetId: string) => {
  try {
    await deleteDoc(doc(db, 'users', userId, 'snippets', snippetId));
  } catch (error) {
    console.error('Error deleting snippet:', error);
    throw error;
  }
};
