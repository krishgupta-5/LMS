import AppShell from "@/components/ui/AppShell";
import Container from "@/components/ui/Container";
import PracticeClient from "./PracticeClient";
import { getQuestions } from "@/services/questions.service";

// Define consistent colors for patterns
const TOPIC_COLORS = [
  { color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20" },
  { color: "text-green-400", bg: "bg-green-500/10 border-green-500/20" },
  { color: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/20" },
  { color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20" },
  { color: "text-pink-400", bg: "bg-pink-500/10 border-pink-500/20" },
  { color: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/20" },
  { color: "text-cyan-400", bg: "bg-cyan-500/10 border-cyan-500/20" },
  { color: "text-red-400", bg: "bg-red-500/10 border-red-500/20" },
];

export const dynamic = "force-dynamic";

export default async function PracticePage() {
  const problems = await getQuestions();

  // Calculate counts for each pattern
  const patternsCount = problems.reduce((acc: any, curr: any) => {
    const key = curr.pattern || "General";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  // Transform into array for UI
  const patterns = Object.keys(patternsCount).map((key, index) => ({
    id: key.toLowerCase().replace(/\s+/g, "-"),
    title: key,
    count: patternsCount[key],
    ...TOPIC_COLORS[index % TOPIC_COLORS.length]
  }));

  return (
    <AppShell>
      <Container className="pt-8 pb-20">
        <PracticeClient initialProblems={problems} patterns={patterns} />
      </Container>
    </AppShell>
  );
}