"use client";

import { useState, useMemo, useEffect } from "react";
import { useAuth } from "@/components/layout/AuthProvider"; 
import { Problem } from "@/services/questions.service";
import { 
  ProgressRecord, 
  subscribeToProgress, 
  updateProblemProgress, 
  removeProblemProgress 
} from "@/services/userProgress.service";
import { 
  Brain, List, Search, CheckCircle, 
  ChevronDown, ChevronRight, ArrowRight, Zap, Star 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface PracticeClientProps {
  initialProblems: Problem[];
}

const DIFFICULTY_ORDER = { "Easy": 1, "Medium": 2, "Hard": 3 };

// --- Animation Variants ---
const fadeInUp = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } }
};

export default function PracticeClient({ initialProblems }: PracticeClientProps) {
  const { user } = useAuth(); 

  // --- STATE ---
  const [viewMode, setViewMode] = useState<"sheet" | "revision">("sheet");
  const [activeTab, setActiveTab] = useState<"All" | "Solved" | "Unsolved">("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [progress, setProgress] = useState<Record<string, ProgressRecord>>({});
  
  // Sheet View State
  const [expandedPatterns, setExpandedPatterns] = useState<string[]>([]); 

  // ✅ Deduplicate problems
  const uniqueProblems = useMemo(() => {
    const seen = new Set();
    return (initialProblems || []).filter(problem => {
      if (seen.has(problem.id)) return false;
      seen.add(problem.id);
      return true;
    });
  }, [initialProblems]);

  useEffect(() => {
    if (!user) { setProgress({}); return; }
    return subscribeToProgress(user.uid, (data) => {
      setProgress(data);
    });
  }, [user]);

  // --- ACTIONS ---
  const togglePattern = (pattern: string) => {
    setExpandedPatterns(prev => 
      prev.includes(pattern) ? prev.filter(p => p !== pattern) : [...prev, pattern]
    );
  };

  const handleToggleStatus = async (problemId: string, problemTitle: string) => {
    if (!user) { alert("Login required."); return; }
    const existing = progress[problemId];
    if (existing) {
       if(confirm("Unmark as solved?")) await removeProblemProgress(user.uid, problemId); 
    } else {
      await updateProblemProgress(user.uid, problemId, problemTitle); 
    }
  };

  const handleStarToggle = async (e: React.MouseEvent, problemId: string, problemTitle: string) => {
    e.stopPropagation();
    if (!user) return;
    await updateProblemProgress(user.uid, problemId, problemTitle); 
  };

  const handleMarkReviewed = async (problemId: string, problemTitle: string) => {
      if (!user) return;
      await updateProblemProgress(user.uid, problemId, problemTitle);
  };

  // --- DATA PROCESSING ---
  const groupedProblems = useMemo(() => {
    const filtered = uniqueProblems.filter((problem) => {
      const isSolved = !!progress[problem.id];
      const matchesSearch = problem.title.toLowerCase().includes(searchQuery.toLowerCase());
      
      let matchesTab = true;
      if (activeTab === "Solved") matchesTab = isSolved;
      if (activeTab === "Unsolved") matchesTab = !isSolved;

      return matchesSearch && matchesTab;
    });

    const groups: Record<string, typeof uniqueProblems> = {};
    filtered.forEach((problem) => {
      const p = problem.pattern || "General";
      if (!groups[p]) groups[p] = [];
      groups[p].push(problem);
    });

    Object.keys(groups).forEach(key => {
        groups[key].sort((a, b) => DIFFICULTY_ORDER[a.difficulty as keyof typeof DIFFICULTY_ORDER] - DIFFICULTY_ORDER[b.difficulty as keyof typeof DIFFICULTY_ORDER]);
    });

    return groups;
  }, [uniqueProblems, searchQuery, activeTab, progress]);

  // Filter problems for Revision Table
  const revisionProblems = useMemo(() => {
      return uniqueProblems
        .filter(p => progress[p.id]) 
        .sort((a, b) => DIFFICULTY_ORDER[a.difficulty as keyof typeof DIFFICULTY_ORDER] - DIFFICULTY_ORDER[b.difficulty as keyof typeof DIFFICULTY_ORDER]);
  }, [uniqueProblems, progress]);

  const totalSolved = Object.keys(progress).length;
  const progressPercent = uniqueProblems.length > 0 ? Math.round((totalSolved / uniqueProblems.length) * 100) : 0;

  return (
    <div className="min-h-screen text-white font-sans relative overflow-x-hidden bg-[#000000]">
        
        {/* --- BACKGROUND GRID --- */}
        <div className="fixed inset-0 z-0 pointer-events-none opacity-20" 
             style={{ 
                 backgroundImage: `linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)`, 
                 backgroundSize: '40px 40px' 
             }} 
        />
        <div className="fixed top-[-10%] left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-white/5 blur-[120px] rounded-full pointer-events-none z-0" />

        {/* --- HERO SECTION --- */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 pb-32">
            
            {/* --- HERO CONTENT --- */}
            <div className="flex flex-col items-center text-center pt-16 mb-16">
                <div className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-950/30 px-4 py-1.5 text-[10px] font-bold text-red-500 uppercase tracking-widest backdrop-blur-md shadow-[0_0_15px_-5px_rgba(220,38,38,0.5)] mb-6">
                    <Zap className="w-3 h-3 fill-current" />
                    DSA Mastery Sheet
                </div>
                <h1 className="text-6xl sm:text-8xl md:text-9xl font-black italic tracking-tighter uppercase leading-[0.85] mb-10 drop-shadow-2xl">
                    PRACTICE <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-b from-red-500 to-red-700">
                        ARENA
                    </span>
                </h1>
                <div className="w-full max-w-2xl mt-4 relative">
                    <div className="flex justify-between items-end mb-2 px-1">
                        <span className="text-xs font-bold text-red-500 uppercase tracking-widest">System Status</span>
                        <span className="text-2xl font-black italic text-white">{progressPercent}% <span className="text-sm text-zinc-500 not-italic font-bold">COMPLETE</span></span>
                    </div>
                    <div className="h-4 w-full bg-zinc-900 rounded-sm border border-zinc-800 relative overflow-hidden shadow-inner">
                        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'linear-gradient(90deg, transparent 50%, #000 50%)', backgroundSize: '4px 4px' }}></div>
                        <div 
                            className="h-full bg-gradient-to-r from-red-800 via-red-600 to-red-500 transition-all duration-1000 ease-out relative"
                            style={{ width: `${progressPercent}%` }}
                        >
                            <div className="absolute top-0 right-0 bottom-0 w-2 bg-white/50 blur-[2px] shadow-[0_0_10px_white]"></div>
                        </div>
                    </div>
                    <div className="flex justify-between mt-2 text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                        <span>{totalSolved} Problems Solved</span>
                        <span>{uniqueProblems.length} Total Challenges</span>
                    </div>
                </div>
            </div>

            {/* --- CONTROLS SECTION --- */}
            <div className="sticky top-4 z-40 mb-12">
                <div className="bg-[#09090b]/90 backdrop-blur-xl border border-zinc-800 p-3 rounded-2xl flex flex-col lg:flex-row justify-between items-center gap-6 shadow-2xl">
                    <div className="flex gap-3">
                        <button 
                            onClick={() => setViewMode("sheet")}
                            className={`px-8 py-3 font-black uppercase italic tracking-wider text-sm transform -skew-x-12 transition-all border ${
                                viewMode === "sheet" 
                                ? "bg-red-600 text-white shadow-[0_0_20px_rgba(220,38,38,0.4)] border-red-500" 
                                : "bg-zinc-900 text-zinc-500 hover:text-white border-zinc-800 hover:border-zinc-700"
                            }`}
                        >
                            <div className="transform skew-x-12 flex items-center gap-2">
                                <List className="w-4 h-4" /> PROBLEM SHEET
                            </div>
                        </button>
                        <button 
                            onClick={() => setViewMode("revision")}
                            className={`px-8 py-3 font-black uppercase italic tracking-wider text-sm transform -skew-x-12 transition-all border ${
                                viewMode === "revision" 
                                ? "bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.2)] border-white" 
                                : "bg-zinc-900 text-zinc-500 hover:text-white border-zinc-800 hover:border-zinc-700"
                            }`}
                        >
                            <div className="transform skew-x-12 flex items-center gap-2">
                                <Brain className="w-4 h-4" /> REVISION
                            </div>
                        </button>
                    </div>

                    {viewMode === "sheet" && (
                        <div className="flex flex-col md:flex-row items-center gap-4 w-full lg:w-auto justify-end">
                            <div className="flex gap-1 bg-black/40 p-1 rounded-xl border border-zinc-800">
                                {["All", "Solved", "Unsolved"].map((tab) => (
                                    <button 
                                        key={tab} 
                                        onClick={() => setActiveTab(tab as any)} 
                                        className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                                            activeTab === tab 
                                                ? "bg-zinc-800 text-white border border-zinc-600 shadow-md" 
                                                : "text-zinc-500 hover:text-zinc-300"
                                        }`}
                                    >
                                        {tab}
                                    </button>
                                ))}
                            </div>
                            
                            {/* Search Bar */}
                            <div className="relative w-full md:w-72 group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-red-500 transition-colors" />
                                <input 
                                    type="text" 
                                    placeholder="SEARCH PROBLEMS..." 
                                    value={searchQuery} 
                                    onChange={(e) => setSearchQuery(e.target.value)} 
                                    className="w-full bg-black border border-zinc-800 rounded-xl h-11 pl-11 pr-4 text-xs font-bold text-white focus:outline-none focus:border-red-500/50 transition-all uppercase placeholder:text-zinc-700" 
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* --- REVISION TABLE VIEW --- */}
            {viewMode === "revision" && (
                <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
                    {revisionProblems.length > 0 ? (
                        <div className="overflow-x-auto rounded-xl border border-zinc-800 shadow-2xl">
                            <table className="w-full text-left text-sm">
                                {/* Table Header */}
                                <thead className="bg-zinc-900 text-xs font-black uppercase tracking-widest text-zinc-400">
                                    <tr>
                                        <th className="px-6 py-4 border-r border-zinc-800">Problem</th>
                                        <th className="px-6 py-4 border-r border-zinc-800">Topic</th>
                                        <th className="px-4 py-4 text-center border-r border-zinc-800 bg-red-950/20 text-red-500">R0</th>
                                        <th className="px-4 py-4 text-center border-r border-zinc-800 bg-orange-950/20 text-orange-500">R1</th>
                                        <th className="px-4 py-4 text-center border-r border-zinc-800 bg-yellow-950/20 text-yellow-500">R2</th>
                                        <th className="px-4 py-4 text-center border-r border-zinc-800 bg-green-950/20 text-green-500">R3</th>
                                        <th className="px-4 py-4 text-center border-r border-zinc-800 bg-blue-950/20 text-blue-500">R4</th>
                                        <th className="px-6 py-4 border-r border-zinc-800">Status</th>
                                        <th className="px-6 py-4">Next Date</th>
                                    </tr>
                                </thead>
                                
                                {/* Table Body */}
                                <tbody className="divide-y divide-zinc-800 bg-[#0A0A0A]">
                                    {revisionProblems.map((problem) => {
                                        const record = progress[problem.id];
                                        const stage = record.revisionStage || 0;
                                        
                                        // ✅ LOGIC: Check if Next Date is Today or Past
                                        const isDue = record.nextReviewAt 
                                            ? new Date(record.nextReviewAt).getTime() <= new Date().getTime() 
                                            : true;
                                            
                                        const nextDate = record.nextReviewAt 
                                            ? new Date(record.nextReviewAt).toLocaleDateString() 
                                            : "Now";

                                        return (
                                            <tr key={problem.id} className="hover:bg-white/5 transition-colors group">
                                                {/* Problem Name */}
                                                <td className="px-6 py-4 border-r border-zinc-800 font-bold text-white group-hover:text-red-500 transition-colors">
                                                    <a href={problem.link} target="_blank">{problem.title}</a>
                                                </td>
                                                
                                                {/* Topic */}
                                                <td className="px-6 py-4 border-r border-zinc-800 text-zinc-400">
                                                    {problem.pattern || "General"}
                                                </td>

                                                {/* Revision Stages */}
                                                {[0, 1, 2, 3, 4].map((s) => (
                                                    <td key={s} className="px-4 py-4 border-r border-zinc-800 text-center">
                                                        <div className={`mx-auto h-4 w-4 rounded-sm border ${stage >= s ? 'bg-red-500 border-red-500' : 'border-zinc-700'}`} />
                                                    </td>
                                                ))}

                                                {/* Status Column */}
                                                <td className="px-6 py-4 border-r border-zinc-800">
                                                    <span className={`text-xs font-black uppercase tracking-wider px-2 py-1 rounded border 
                                                        ${isDue ? 'border-red-500/50 text-red-500 bg-red-500/10 animate-pulse' : 'border-zinc-700 text-zinc-500'}`}>
                                                        {isDue ? "Due Now" : "Wait"}
                                                    </span>
                                                </td>

                                                {/* ✅ Action Column: Button only shows if Due */}
                                                <td className="px-6 py-4 font-mono text-zinc-300">
                                                    {isDue ? (
                                                        <button 
                                                            onClick={() => handleMarkReviewed(problem.id, problem.title)}
                                                            className="text-white hover:bg-red-700 transition-colors font-bold text-xs bg-red-600 px-4 py-1.5 rounded uppercase tracking-wider"
                                                        >
                                                            Mark Reviewed
                                                        </button>
                                                    ) : (
                                                        <span className="opacity-50 cursor-not-allowed">{nextDate}</span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-32 text-center border border-dashed border-zinc-800 rounded-3xl bg-zinc-900/20">
                            <Star className="w-12 h-12 text-zinc-700 mb-4" />
                            <h3 className="text-2xl font-black text-white italic uppercase mb-2">No Revision Items</h3>
                            <p className="text-zinc-500 text-sm max-w-sm mb-6">
                                Solve problems in the Sheet view to add them to your Spaced Repetition schedule.
                            </p>
                            <button onClick={() => setViewMode("sheet")} className="text-red-500 font-bold uppercase text-xs tracking-widest hover:text-white border-b border-red-500 pb-0.5 mt-2">
                                Add Problems
                            </button>
                        </div>
                    )}
                </motion.div>
            )}

            {/* 2. SHEET VIEW (Existing Accordion) */}
            {viewMode === "sheet" && (
                <div className="space-y-3">
                    {Object.keys(groupedProblems).length === 0 ? (
                        <div className="py-20 text-center border border-dashed border-zinc-800 rounded-3xl">
                            <h3 className="text-zinc-500 font-bold uppercase">No problems found</h3>
                        </div> 
                    ) : (
                        Object.entries(groupedProblems).map(([pattern, problems]) => (
                            <SheetAccordion 
                                key={pattern} 
                                pattern={pattern} 
                                problems={problems} 
                                progress={progress} 
                                handleToggleStatus={handleToggleStatus} 
                                handleStarToggle={handleStarToggle} 
                            />
                        ))
                    )}
                </div>
            )}
        </div>
    </div>
  );
}

// --- SUB COMPONENT: Sheet Accordion ---
function SheetAccordion({ pattern, problems, progress, handleToggleStatus, handleStarToggle }: any) {
    const [isExpanded, setIsExpanded] = useState(false);
    const solvedCount = problems.filter((p: any) => progress[p.id]).length;
    
    return (
        <div className="border border-zinc-800 bg-[#09090b] rounded-xl overflow-hidden transition-all hover:border-zinc-700 group">
            <button onClick={() => setIsExpanded(!isExpanded)} className="w-full flex items-center justify-between p-4 text-left hover:bg-white/[0.02] transition-colors">
                <div className="flex items-center gap-4">
                    <div className={`p-1.5 rounded transition-colors ${isExpanded ? 'bg-red-600 text-white' : 'bg-zinc-900 text-zinc-500'}`}>
                        {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </div>
                    <div>
                        <h4 className="text-base font-bold text-white uppercase tracking-wide">{pattern}</h4>
                        <div className="flex items-center gap-2 mt-0.5">
                            <span className={`text-[10px] font-bold uppercase tracking-widest ${solvedCount === problems.length ? "text-green-500" : "text-zinc-600"}`}>
                                {solvedCount} / {problems.length} COMPLETED
                            </span>
                        </div>
                    </div>
                </div>
            </button>
            <AnimatePresence>
                {isExpanded && (
                    <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                        <div className="border-t border-zinc-900 bg-black/40 p-2 space-y-1">
                            {problems.map((problem: any) => (
                                <ProblemRow key={problem.id} problem={problem} isSolved={!!progress[problem.id]} onToggleStatus={() => handleToggleStatus(problem.id, problem.title)} onStarToggle={(e: any) => handleStarToggle(e, problem.id, problem.title)} />
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function ProblemRow({ problem, isSolved, onToggleStatus, onStarToggle }: any) {
    return (
        <div className={`group flex items-center justify-between p-3 rounded-lg transition-all duration-200 border ${isSolved ? 'bg-green-900/10 border-green-900/30' : 'bg-transparent border-transparent hover:bg-zinc-900/50 hover:border-zinc-800'}`}>
            <div className="flex items-center gap-4 flex-1 min-w-0">
                <button onClick={onToggleStatus} className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-all ${isSolved ? 'bg-green-500 border-green-500 text-black shadow-[0_0_10px_rgba(34,197,94,0.4)]' : 'border-zinc-700 hover:border-zinc-500 bg-transparent'}`}>
                    {isSolved && <CheckCircle className="h-3.5 w-3.5" />}
                </button>
                <div className="flex-1 min-w-0 flex items-center gap-3">
                    <a href={problem.link} target="_blank" className={`font-medium text-sm truncate hover:text-red-500 transition-colors ${isSolved ? 'text-zinc-500 line-through decoration-zinc-700' : 'text-zinc-300'}`}>{problem.title}</a>
                    <button onClick={onStarToggle} className={`transition-all hover:scale-110 ${isSolved ? 'text-yellow-500 opacity-100' : 'text-zinc-700 opacity-0 group-hover:opacity-100 hover:text-yellow-500'}`}><Star className={`w-4 h-4 ${isSolved ? 'fill-yellow-500' : ''}`} /></button>
                </div>
            </div>
            <div className="flex items-center gap-4 pl-4 shrink-0">
                <DifficultyBadge level={problem.difficulty} />
                <a href={problem.link} target="_blank" className="text-zinc-700 hover:text-white transition-colors"><ArrowRight className="w-4 h-4" /></a>
            </div>
        </div>
    )
}

function DifficultyBadge({ level }: { level: string }) {
    let colorClass = "text-zinc-600 border-zinc-800 bg-zinc-900";
    if (level === "Easy") colorClass = "text-green-500 border-green-900/30 bg-green-900/10";
    if (level === "Medium") colorClass = "text-yellow-500 border-yellow-900/30 bg-yellow-900/10";
    if (level === "Hard") colorClass = "text-red-500 border-red-900/30 bg-red-900/10";
    return <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded border min-w-[60px] text-center ${colorClass}`}>{level}</span>;
}