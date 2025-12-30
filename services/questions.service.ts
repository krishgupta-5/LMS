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
    const problems: Problem[] = questionsData.map((q: any) => {
      // Create a UNIQUE ID based on the title (e.g., "88. Merge Sorted Array" -> "88-merge-sorted-array")
      // This ensures user progress stays attached to the correct question even if JSON order changes.
      const safeId = q.title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

      return {
        id: safeId,
        title: q.title,
        difficulty: normalizeDifficulty(q.difficulty),
        pattern: q.topic || "General",
        link: q.practiceLink || "#",
        status: "Unsolved",
        isRevision: false,
      };
    });

    return problems;
  } catch (error) {
    console.error("Error reading questions:", error);
    return [];
  }
}

function normalizeDifficulty(diff: string): "Easy" | "Medium" | "Hard" {
  const lower = diff?.toLowerCase() || "";
  if (lower.includes("hard")) return "Hard";
  if (lower.includes("medium")) return "Medium";
  return "Easy";
}