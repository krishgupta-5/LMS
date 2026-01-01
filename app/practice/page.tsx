import AppShell from "@/components/ui/AppShell";
import Container from "@/components/ui/Container";
import Footer from "@/components/layout/Footer"; // ✅ Import Footer
import PracticeClient from "./PracticeClient";
import { getQuestions } from "@/services/questions.service";

// Consistent neon-style colors for the dark theme
const TOPIC_COLORS = [
  { color: "text-blue-400", bg: "bg-blue-500/5 border-blue-500/20 hover:border-blue-500/40" },
  { color: "text-green-400", bg: "bg-green-500/5 border-green-500/20 hover:border-green-500/40" },
  { color: "text-yellow-400", bg: "bg-yellow-500/5 border-yellow-500/20 hover:border-yellow-500/40" },
  { color: "text-purple-400", bg: "bg-purple-500/5 border-purple-500/20 hover:border-purple-500/40" },
  { color: "text-pink-400", bg: "bg-pink-500/5 border-pink-500/20 hover:border-pink-500/40" },
  { color: "text-orange-400", bg: "bg-orange-500/5 border-orange-500/20 hover:border-orange-500/40" },
  { color: "text-cyan-400", bg: "bg-cyan-500/5 border-cyan-500/20 hover:border-cyan-500/40" },
  { color: "text-red-400", bg: "bg-red-500/5 border-red-500/20 hover:border-red-500/40" },
];

export const dynamic = "force-dynamic";

export default async function PracticePage() {
  const problems = await getQuestions();

  const patternsCount = problems.reduce((acc: any, curr: any) => {
    const key = curr.pattern || "General";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const patterns = Object.keys(patternsCount).map((key, index) => ({
    id: key.toLowerCase().replace(/\s+/g, "-"),
    title: key,
    count: patternsCount[key],
    ...TOPIC_COLORS[index % TOPIC_COLORS.length]
  }));

  return (
    <AppShell>
      {/* BACKGROUND GLOWS */}
      <div className="fixed top-0 left-0 right-0 h-full bg-[#02040a] -z-50" />
      <div className="fixed top-[-20%] left-1/2 -translate-x-1/2 h-[600px] w-[800px] bg-blue-600/10 blur-[150px] -z-40 pointer-events-none" />

      <Container className="pt-24 sm:pt-32 pb-20">
        <PracticeClient initialProblems={problems} patterns={patterns} />
      </Container>
      
      {/* ✅ Footer Added Here */}
      <Footer />
    </AppShell>
  );
}