"use client";

import { useState, useMemo, useEffect } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { useAuth } from "@/components/layout/AuthProvider"; 
import { Problem } from "@/services/questions.service";
import { 
  ProgressRecord, 
  subscribeToProgress, 
  updateProblemProgress, 
  removeProblemProgress 
} from "@/services/userProgress.service";

interface PracticeClientProps {
  initialProblems: Problem[];
  patterns: { id: string; title: string; count: number; color: string; bg: string }[];
}

const DIFFICULTY_ORDER = { "Easy": 1, "Medium": 2, "Hard": 3 };

export default function PracticeClient({ initialProblems, patterns }: PracticeClientProps) {
  // ✅ FIX: Destructure 'user' so we get the actual User object, not the whole context
  const { user } = useAuth(); 

  const [activeTab, setActiveTab] = useState<"All" | "Solved" | "Unsolved" | "Revision">("All");
  const [difficultyFilter, setDifficultyFilter] = useState<"All" | "Easy" | "Medium" | "Hard">("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPattern, setSelectedPattern] = useState<string | null>(null);
  const [showAllPatterns, setShowAllPatterns] = useState(false);
  
  const [progress, setProgress] = useState<Record<string, ProgressRecord>>({});
  const [loading, setLoading] = useState(true);

  // Sync with Database
  useEffect(() => {
    if (!user) { 
      setProgress({}); 
      setLoading(false); 
      return; 
    }
    
    // Now user.uid will definitely be defined
    return subscribeToProgress(user.uid, (data) => {
      setProgress(data);
      setLoading(false);
    });
  }, [user]);

  // 1. Handle Main Checkbox (Solve / Unsolve)
  const handleToggleStatus = async (problemId: string) => {
    if (!user) { alert("Please login first."); return; }
    const existing = progress[problemId];

    if (existing) {
      if(confirm("Are you sure you want to unsolve this? Progress will be lost.")) {
          await removeProblemProgress(user.uid, problemId); 
      }
    } else {
      await updateProblemProgress(user.uid, problemId); 
    }
  };

  // 2. Handle "Mark Revision Done"
  const handleMarkRevision = async (problemId: string) => {
    if (!user) return;
    const existing = progress[problemId];
    if (existing) {
       await updateProblemProgress(user.uid, problemId, existing); 
    }
  };

  // 3. Helper for Badges
  const getRevisionBadge = (record: ProgressRecord) => {
    const stage = record.revisionStage;
    
    const dateObj = new Date(record.nextReviewAt);
    const dateText = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

    if (stage === 0) { 
       return (
        <span className="inline-flex items-center gap-1.5 rounded bg-blue-500/10 px-2 py-0.5 text-[10px] font-medium text-blue-400 border border-blue-500/20">
           🔹 R1: {dateText}
        </span>
       );
    }
    if (stage === 1) { 
       return (
        <span className="inline-flex items-center gap-1.5 rounded bg-purple-500/10 px-2 py-0.5 text-[10px] font-medium text-purple-400 border border-purple-500/20">
           🔮 R2: {dateText}
        </span>
       );
    }
    if (stage >= 2) { 
       return (
        <span className="inline-flex items-center gap-1.5 rounded bg-yellow-500/10 px-2 py-0.5 text-[10px] font-medium text-yellow-400 border border-yellow-500/20">
           👑 Mastered
        </span>
       );
    }
  };

  const groupedProblems = useMemo(() => {
    const filtered = initialProblems.filter((problem) => {
      const userP = progress[problem.id];
      const isSolved = !!userP;
      
      const matchesSearch = problem.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDiff = difficultyFilter === "All" || problem.difficulty === difficultyFilter;
      const matchesPattern = selectedPattern ? problem.pattern === selectedPattern : true;
      
      let matchesTab = true;
      if (activeTab === "Solved") matchesTab = isSolved;
      if (activeTab === "Unsolved") matchesTab = !isSolved;
      if (activeTab === "Revision") matchesTab = isSolved; 

      return matchesSearch && matchesDiff && matchesTab && matchesPattern;
    });

    const groups: Record<string, typeof initialProblems> = {};
    filtered.forEach((problem) => {
      const p = problem.pattern || "General";
      if (!groups[p]) groups[p] = [];
      groups[p].push(problem);
    });

    Object.keys(groups).forEach(key => {
      groups[key].sort((a, b) => DIFFICULTY_ORDER[a.difficulty] - DIFFICULTY_ORDER[b.difficulty]);
    });

    return groups;
  }, [initialProblems, searchQuery, difficultyFilter, selectedPattern, activeTab, progress]);

  const visiblePatterns = showAllPatterns ? patterns : patterns.slice(0, 6);
  const totalSolved = Object.keys(progress).length;

  return (
    <div>
        {/* HEADER */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-12">
          <div>
            <h1 className="text-3xl font-bold text-white">Practice Arena</h1>
            <p className="text-muted-foreground mt-2 text-lg">Master patterns, build consistency.</p>
          </div>
          <div className="flex flex-col items-end gap-2">
             <div className="flex items-center gap-2 rounded-full border border-orange-500/20 bg-orange-500/10 px-4 py-1.5 text-orange-400">
                <span className="font-bold">{totalSolved > 0 ? "Active" : "Start"} Streak</span>
             </div>
             <p className="text-sm text-muted-foreground">Solved: <span className="text-white font-semibold">{totalSolved}</span>/{initialProblems.length}</p>
          </div>
        </div>

        {/* PATTERNS GRID */}
        <div className="mb-12">
            <div className="flex items-center justify-between mb-6">
               <h3 className="text-xl font-bold text-white">{selectedPattern ? `Filtering by: ${selectedPattern}` : "Browse by Pattern"}</h3>
               {selectedPattern && <button onClick={() => setSelectedPattern(null)} className="text-sm text-blue-400 hover:underline">Clear Filter</button>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {visiblePatterns.map((p) => (
                    <Card key={p.id} onClick={() => setSelectedPattern(p.title === selectedPattern ? null : p.title)} className={`group cursor-pointer p-5 hover:-translate-y-1 ${p.bg} ${selectedPattern === p.title ? 'ring-2 ring-white/50' : ''}`}>
                        <div className="flex items-center justify-between"><h4 className={`text-lg font-semibold ${p.color}`}>{p.title}</h4><span className="rounded bg-black/30 px-2 py-1 text-xs">{p.count}</span></div>
                    </Card>
                ))}
            </div>
            {patterns.length > 6 && <div className="mt-6 flex justify-center"><button onClick={() => setShowAllPatterns(!showAllPatterns)} className="text-sm text-muted-foreground hover:text-white">{showAllPatterns ? "Collapse" : "View All"}</button></div>}
        </div>

        {/* PROBLEM LIST */}
        <div>
            <div className="sticky top-0 z-10 bg-[#02040a]/80 backdrop-blur-md py-4 border-b border-white/5 mb-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <h3 className="text-xl font-bold text-white">{activeTab === 'Revision' ? 'Review Schedule' : 'All Problems'}</h3>
                    <div className="flex items-center gap-4">
                         <div className="relative w-full sm:max-w-xs"><input type="text" placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-white focus:outline-none" /></div>
                        <div className="flex gap-1 bg-white/5 p-1 rounded-lg">
                            {["All", "Solved", "Unsolved", "Revision"].map((tab) => (
                                <button key={tab} onClick={() => setActiveTab(tab as any)} className={`rounded-md px-3 py-1.5 text-xs font-medium ${activeTab === tab ? "bg-white text-black" : "text-muted-foreground hover:text-white"}`}>{tab}</button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="space-y-12">
                {Object.keys(groupedProblems).length === 0 ? <div className="py-12 text-center text-muted-foreground">No problems found.</div> : 
                    Object.entries(groupedProblems).map(([pattern, problems]) => (
                        <div key={pattern} className="space-y-4">
                            <div className="flex items-center gap-4"><h4 className="text-xl font-bold text-white/90">{pattern}</h4><div className="h-px flex-1 bg-white/10"></div></div>
                            <div className="grid gap-3">
                                {problems.map((problem) => {
                                    const userP = progress[problem.id];
                                    const isSolved = !!userP;
                                    const isDue = isSolved && new Date(userP.nextReviewAt) <= new Date();

                                    return (
                                        <div key={problem.id} className={`group flex items-center justify-between rounded-xl border p-4 hover:shadow-md ${isSolved ? 'border-green-500/10 bg-green-500/5' : 'border-white/5 bg-white/[0.02] hover:bg-white/5'}`}>
                                            <div className="flex items-center gap-4">
                                                {/* Checkbox (Solve/Unsolve) */}
                                                <button 
                                                    onClick={() => handleToggleStatus(problem.id)} 
                                                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${isSolved ? 'bg-green-500 border-green-500 text-black' : 'border-white/20'}`}
                                                    title={isSolved ? "Unmark as solved" : "Mark as solved"}
                                                >
                                                    {isSolved && <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                                                </button>
                                                <div>
                                                    <div className="flex items-center gap-3">
                                                        <h5 className={`font-semibold text-base line-clamp-1 ${isSolved && !isDue ? 'text-muted-foreground' : 'text-white'}`}>{problem.title}</h5>
                                                        
                                                        {/* Badges */}
                                                        {isSolved && !isDue && getRevisionBadge(userP)}
                                                        
                                                        {/* Mark Revision Done Button */}
                                                        {isSolved && isDue && (
                                                            <button 
                                                                onClick={() => handleMarkRevision(problem.id)}
                                                                className="inline-flex items-center gap-1.5 rounded bg-red-500 hover:bg-red-600 px-3 py-1 text-[10px] font-bold text-white shadow-sm transition-all animate-pulse"
                                                            >
                                                                ✅ Mark Revision Done
                                                            </button>
                                                        )}

                                                    </div>
                                                    <div className="flex items-center gap-3 mt-1.5">
                                                        <span className={`text-[10px] px-2 py-0.5 rounded font-medium border ${problem.difficulty === 'Easy' ? 'border-green-500/20 text-green-400 bg-green-500/5' : problem.difficulty === 'Medium' ? 'border-yellow-500/20 text-yellow-400 bg-yellow-500/5' : 'border-red-500/20 text-red-400 bg-red-500/5'}`}>{problem.difficulty}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <a href={problem.link} target="_blank"><Button size="sm" variant="secondary" className="hidden sm:inline-flex border-white/10 hover:bg-white/10 h-8 text-xs">Solve ↗</Button></a>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))
                }
            </div>
        </div>
    </div>
  );
}