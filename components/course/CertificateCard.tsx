"use client";

import { useAuth } from "@/components/layout/AuthProvider";
import { Trophy } from "lucide-react";

export default function CertificateCard() {
  const { user } = useAuth();
  
  // Logic: Use real name if logged in, otherwise default placeholder
  const displayName = user?.displayName || "Student Name";

  return (
    <div className="relative aspect-video rounded-2xl border border-zinc-800 bg-zinc-900 p-2 shadow-2xl rotate-1 hover:rotate-0 transition-all duration-500 hover:border-red-900/30 group">
      <div className="h-full w-full bg-black border border-zinc-800 p-8 flex flex-col items-center justify-center text-center relative overflow-hidden">
        
        {/* Animated Background Effect */}
        <div className="absolute top-0 left-0 w-full h-full bg-[url('/grid.svg')] opacity-10 group-hover:opacity-20 transition-opacity"></div>
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-red-600/10 blur-[80px] rounded-full pointer-events-none"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-red-600/10 blur-[80px] rounded-full pointer-events-none"></div>

        {/* Certificate Content */}
        <Trophy className="w-16 h-16 text-red-600 mb-6 drop-shadow-[0_0_15px_rgba(220,38,38,0.5)]" />
        
        <h4 className="text-xl font-black italic text-white mb-1 uppercase tracking-tight relative z-10">
          Babua <span className="text-red-600">LMS</span>
        </h4>
        
        <h5 className="text-[10px] sm:text-xs uppercase tracking-[0.3em] text-zinc-500 mb-8 relative z-10">
          Certificate of Completion
        </h5>
        
        {/* Dynamic Name */}
        <div className="text-2xl sm:text-3xl font-black text-white italic mb-2 tracking-tight relative z-10 uppercase text-transparent bg-clip-text bg-gradient-to-b from-white to-zinc-400">
          {displayName}
        </div>
        
        <div className="text-xs text-zinc-500 font-medium relative z-10 max-w-[80%]">
          Has successfully completed the DSA Patterns Cohort
        </div>
      </div>
    </div>
  );
}