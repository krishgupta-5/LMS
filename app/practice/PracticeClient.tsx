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
  const { user } = useAuth(); 

  const [activeTab, setActiveTab] = useState<"All" | "Solved" | "Unsolved" | "Revision">("All");
  const [difficultyFilter, setDifficultyFilter] = useState<"All" | "Easy" | "Medium" | "Hard">("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPattern, setSelectedPattern] = useState<string | null>(null);
  const [showAllPatterns, setShowAllPatterns] = useState(false);
  
  const [progress, setProgress] = useState<Record<string, ProgressRecord>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setProgress({}); setLoading(false); return; }
    return subscribeToProgress(user.uid, (data) => {
      setProgress(data);
      setLoading(false);
    });
  }, [user]);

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

  const handleMarkRevision = async (problemId: string) => {
    if (!user) return;
    const existing = progress[problemId];
    if (existing) {
       await updateProblemProgress(user.uid, problemId, existing); 
    }
  };

  const getRevisionBadge = (record: ProgressRecord) => {
    const stage = record.revisionStage;
    const dateObj = new Date(record.nextReviewAt);
    const dateText = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

    if (stage === 0) return <Badge text={`R1: ${dateText}`} color="blue" />;
    if (stage === 1) return <Badge text={`R2: ${dateText}`} color="purple" />;
    if (stage >= 2) return <Badge text="Mastered" color="yellow" />;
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
        {/* --- HEADER (Single Line) --- */}
        <div className="flex flex-col items-center text-center gap-6 mb-20">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/20 bg-orange-900/10 px-4 py-1.5 text-xs font-bold text-orange-400 uppercase tracking-widest">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
              </span>
              Stats: {totalSolved} / {initialProblems.length} Solved
          </div>

          {/* Updated to Single Line */}
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-black text-white tracking-tighter uppercase">
            PRACTICE{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-500">
              ARENA
            </span>
          </h1>

          <p className="text-lg text-gray-400 leading-relaxed max-w-2xl mx-auto">
             Master common patterns. Consistency is the key to cracking interviews.
          </p>
        </div>

        {/* --- PATTERNS GRID --- */}
        <div className="mb-24">
            <div className="flex items-center justify-between mb-8">
               <h3 className="text-2xl font-bold text-white tracking-tight">Browse by <span className="text-gray-500">Pattern</span></h3>
               {selectedPattern && (
                 <button onClick={() => setSelectedPattern(null)} className="text-xs font-bold text-orange-400 hover:text-orange-300 uppercase tracking-widest border border-orange-500/20 rounded-full px-4 py-2 hover:bg-orange-500/10 transition-all">
                    Clear Filter
                 </button>
               )}
            </div>
            
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {visiblePatterns.map((p) => (
                    <div 
                        key={p.id} 
                        onClick={() => setSelectedPattern(p.title === selectedPattern ? null : p.title)} 
                        className={`group cursor-pointer relative p-6 rounded-2xl border transition-all duration-300 ${
                            p.title === selectedPattern 
                                ? 'border-white/40 bg-white/[0.08] translate-x-1' 
                                : `border-white/5 bg-[#0A0A0A] hover:border-white/20 hover:bg-white/[0.02]`
                        }`}
                    >
                        <div className="flex items-center justify-between">
                            <h4 className={`text-lg font-bold transition-colors ${p.title === selectedPattern ? 'text-white' : 'text-gray-400 group-hover:text-white'}`}>
                                {p.title}
                            </h4>
                            <span className={`text-2xl font-black opacity-20 transition-opacity ${p.color}`}>
                                {p.count.toString().padStart(2, '0')}
                            </span>
                        </div>
                        <div className={`mt-2 h-1 w-12 rounded-full transition-all duration-500 ${p.bg.split(" ")[0].replace("/5", "")} ${p.title === selectedPattern ? 'w-full opacity-100' : 'opacity-0 group-hover:opacity-100'}`}></div>
                    </div>
                ))}
            </div>
            {patterns.length > 6 && (
                <div className="mt-8 flex justify-center">
                    <button onClick={() => setShowAllPatterns(!showAllPatterns)} className="text-xs font-bold text-gray-500 hover:text-white uppercase tracking-widest transition-colors">
                        {showAllPatterns ? "Show Less" : "View All Patterns"}
                    </button>
                </div>
            )}
        </div>

        {/* --- PROBLEM LIST --- */}
        <div className="max-w-5xl mx-auto">
            
            {/* Controls Bar */}
            <div className="sticky top-4 z-20 mb-8 rounded-2xl border border-white/10 bg-[#0A0A0A]/80 backdrop-blur-xl p-2 shadow-2xl">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    {/* Tabs */}
                    <div className="flex p-1 gap-1">
                        {["All", "Solved", "Unsolved", "Revision"].map((tab) => (
                            <button 
                                key={tab} 
                                onClick={() => setActiveTab(tab as any)} 
                                className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                                    activeTab === tab 
                                        ? "bg-white text-black shadow-lg" 
                                        : "text-gray-500 hover:text-white hover:bg-white/5"
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    {/* Search & Difficulty */}
                    <div className="flex items-center gap-2 px-2">
                         <div className="relative">
                            <input 
                                type="text" 
                                placeholder="Search problems..." 
                                value={searchQuery} 
                                onChange={(e) => setSearchQuery(e.target.value)} 
                                className="w-full md:w-64 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white focus:outline-none focus:border-white/20 transition-all placeholder:text-gray-600" 
                            />
                         </div>
                    </div>
                </div>
            </div>

            <div className="space-y-16">
                {Object.keys(groupedProblems).length === 0 ? 
                    <div className="py-20 text-center border border-dashed border-white/10 rounded-3xl bg-white/[0.02]">
                        <h3 className="text-xl font-bold text-white">No problems found</h3>
                        <p className="text-gray-500 mt-2">Try adjusting your filters.</p>
                    </div> 
                : 
                    Object.entries(groupedProblems).map(([pattern, problems]) => (
                        <div key={pattern} className="space-y-6">
                            <div className="flex items-center gap-4">
                                <h4 className="text-2xl font-bold text-white tracking-tight">{pattern}</h4>
                                <div className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent"></div>
                            </div>
                            
                            <div className="grid gap-3">
                                {problems.map((problem) => {
                                    const userP = progress[problem.id];
                                    const isSolved = !!userP;
                                    const isDue = isSolved && new Date(userP.nextReviewAt) <= new Date();

                                    return (
                                        <div key={problem.id} className={`group relative flex items-center justify-between rounded-xl border p-5 transition-all duration-300 ${
                                            isSolved 
                                                ? 'border-green-500/20 bg-green-500/[0.02]' 
                                                : 'border-white/5 bg-[#0A0A0A] hover:border-white/10 hover:bg-white/[0.02]'
                                        }`}>
                                            <div className="flex items-center gap-5">
                                                {/* Checkbox */}
                                                <button 
                                                    onClick={() => handleToggleStatus(problem.id)} 
                                                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded border transition-all ${
                                                        isSolved 
                                                            ? 'bg-green-500 border-green-500 text-black shadow-[0_0_15px_-3px_rgba(34,197,94,0.6)]' 
                                                            : 'border-white/20 hover:border-white/50 bg-transparent'
                                                    }`}
                                                >
                                                    {isSolved && <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                                                </button>

                                                <div>
                                                    <div className="flex items-center gap-3">
                                                        <a href={problem.link} target="_blank" className={`font-bold text-lg hover:underline decoration-1 underline-offset-4 ${isSolved ? 'text-gray-500 line-through decoration-gray-700' : 'text-white'}`}>
                                                            {problem.title}
                                                        </a>
                                                        
                                                        {isSolved && !isDue && getRevisionBadge(userP)}
                                                        
                                                        {isSolved && isDue && (
                                                            <button 
                                                                onClick={() => handleMarkRevision(problem.id)}
                                                                className="inline-flex items-center gap-1 rounded bg-red-500/10 border border-red-500/20 px-2 py-0.5 text-[10px] font-bold text-red-400 uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all"
                                                            >
                                                                Review Now
                                                            </button>
                                                        )}
                                                    </div>
                                                    
                                                    {/* Meta Row */}
                                                    <div className="flex items-center gap-3 mt-2">
                                                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                                                            problem.difficulty === 'Easy' ? 'border-green-500/20 text-green-500' : 
                                                            problem.difficulty === 'Medium' ? 'border-yellow-500/20 text-yellow-500' : 
                                                            'border-red-500/20 text-red-500'
                                                        }`}>
                                                            {problem.difficulty}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Action Icon */}
                                            <a href={problem.link} target="_blank" className="hidden sm:flex h-10 w-10 items-center justify-center rounded-full border border-white/5 bg-white/5 text-gray-400 hover:text-white hover:border-white/20 transition-all">
                                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                                            </a>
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

// Simple Badge Helper
function Badge({ text, color }: { text: string; color: "blue" | "purple" | "yellow" }) {
    const styles = {
        blue: "bg-blue-500/10 border-blue-500/20 text-blue-400",
        purple: "bg-purple-500/10 border-purple-500/20 text-purple-400",
        yellow: "bg-yellow-500/10 border-yellow-500/20 text-yellow-400",
    };
    return (
        <span className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${styles[color]}`}>
            {text}
        </span>
    );
}