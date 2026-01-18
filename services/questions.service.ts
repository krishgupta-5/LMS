// services/questions.service.ts
import questionsData from "@/data/ctobhaiya.json";

export interface Problem {
  id: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  status: "Solved" | "Unsolved";
  pattern: string;
  isRevision: boolean;
  link?: string;
}

export async function getQuestions(): Promise<Problem[]> {
  try {
    // 1. Check if the JSON data loaded correctly
    if (!questionsData || !Array.isArray(questionsData)) {
      console.warn("Questions data is missing or not an array");
      return [];
    }

    // 2. Track used IDs to ensure uniqueness
    const usedIds = new Set<string>();
    
    // 3. Map JSON to Problem interface
    const problems: Problem[] = questionsData.map((q: any, index: number) => {
      // Generate a base ID from the title
      let baseId = (q.title || "")
        .toLowerCase()
        .trim()
        .replace(/^[0-9]+[\.\-\s]*/, "") // Remove leading numbers
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

      // Ensure uniqueness by adding index if needed
      let uniqueId = baseId || `problem-${index}`;
      let counter = 1;
      
      while (usedIds.has(uniqueId)) {
        uniqueId = `${baseId}-${counter}`;
        counter++;
      }
      
      usedIds.add(uniqueId);

      return {
        id: uniqueId,
        title: q.title || "Untitled",
        difficulty: normalizeDifficulty(q.difficulty),
        pattern: q.topic || "General",
        link: q.practiceLink || "#",
        status: "Unsolved",
        isRevision: false,
      };
    });

    return problems;
  } catch (error) {
    console.error("Error processing questions:", error);
    return [];
  }
}

function normalizeDifficulty(diff: string): "Easy" | "Medium" | "Hard" {
  const lower = diff?.toLowerCase() || "";
  if (lower.includes("hard")) return "Hard";
  if (lower.includes("medium")) return "Medium";
  return "Easy";
}