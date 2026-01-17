// services/questions.service.ts
import questionsData from '@/data/ctobhaiya.json';

export interface Problem {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  status: 'Solved' | 'Unsolved';
  pattern: string;
  isRevision: boolean;
  link?: string;
}

export async function getQuestions(): Promise<Problem[]> {
  try {
    // 1. Check if the JSON data loaded correctly
    if (!questionsData || !Array.isArray(questionsData)) {
      console.warn('Questions data is missing or not an array');
      return [];
    }

    // 2. Map JSON to Problem interface
    const problems: Problem[] = questionsData.map((q: any) => {
      // Generate a stable ID from the title
      const safeId = (q.title || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

      return {
        id: safeId || 'unknown-id',
        title: q.title || 'Untitled',
        difficulty: normalizeDifficulty(q.difficulty),
        pattern: q.topic || 'General',
        link: q.practiceLink || '#',
        status: 'Unsolved',
        isRevision: false,
      };
    });

    return problems;
  } catch (error) {
    console.error('Error processing questions:', error);
    return [];
  }
}

function normalizeDifficulty(diff: string): 'Easy' | 'Medium' | 'Hard' {
  const lower = diff?.toLowerCase() || '';
  if (lower.includes('hard')) return 'Hard';
  if (lower.includes('medium')) return 'Medium';
  return 'Easy';
}
