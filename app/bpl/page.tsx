'use client';

import { useState, useEffect } from 'react';
import AppShell from '@/components/ui/AppShell';
import Container from '@/components/ui/Container';
import Footer from '@/components/layout/Footer';
import MarkdownRenderer from '@/components/ui/MarkdownRenderer';
import Link from 'next/link';
import {
  Zap,
  Trophy,
  Users,
  Code,
  ArrowRight,
  Calendar,
  AlertCircle,
  Upload,
  FileText,
  CheckCircle,
  RefreshCw,
  Power,
  Heart,
} from 'lucide-react';
import {
  getHackathonConfig,
  getTimelineEvents,
  type HackathonConfig,
  type TimelineEvent,
  updateHackathonConfig,
} from '@/services/hackathon.service';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

export const dynamic = 'force-static';

export default function BPLPage() {
  const [hackathonConfig, setHackathonConfig] = useState<HackathonConfig | null>(null);
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([]);
  const [pageVisibility, setPageVisibility] = useState({ bpl: true });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const handleHackathonConfigUpdate = async (updates: Partial<HackathonConfig>) => {
    try {
      await updateHackathonConfig(updates);
      setHackathonConfig(prev => (prev ? { ...prev, ...updates } : null));
    } catch (error) {
      console.error('Failed to update hackathon config:', error);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [config, timeline, visibilitySnap] = await Promise.all([
          getHackathonConfig(),
          getTimelineEvents(),
          getDoc(doc(db, 'pageVisibility', 'settings')),
        ]);
        setHackathonConfig(config);
        setTimelineEvents(timeline);
        if (visibilitySnap.exists())
          setPageVisibility(visibilitySnap.data() as typeof pageVisibility);
      } catch (error) {
        console.error('Error fetching hackathon data:', error);
        setError(true);
        // Set default values to ensure page renders
        setHackathonConfig({
          isActive: false,
          isRegistrationOpen: false,
          isSubmissionOpen: false,
          joinLink: '#',
          submitLink: '#',
          problemTitle: 'Loading...',
          problemDesc: 'Please wait while we load the hackathon details.',
          problemRequirements: [],
          problemPdf: '#',
          deadline: new Date().toISOString(),
          teamSize: '2-4',
          rules: [],
        });
        setTimelineEvents([]);
        setPageVisibility({ bpl: true });
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Set up polling for real-time updates
    const interval = setInterval(fetchData, 5000); // Poll every 5 seconds

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <AppShell>
        <Container className="pt-8 sm:pt-16 pb-20 relative z-10">
          <div className="flex items-center justify-center min-h-[50vh]">
            <div className="text-zinc-400">Loading...</div>
          </div>
        </Container>
      </AppShell>
    );
  }

  if (!hackathonConfig) {
    return (
      <AppShell>
        <div
          className="fixed inset-0 z-0 pointer-events-none opacity-20"
          style={{
            backgroundImage: `linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />
        <div className="fixed top-0 left-0 right-0 h-full bg-[#000000] -z-50" />
        <Container className="pt-8 sm:pt-16 pb-20 relative z-10">
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <Heart className="w-16 h-16 text-red-500 fill-red-500 mx-auto mb-6 animate-pulse" />
            <h1 className="text-4xl md:text-6xl font-black text-white italic uppercase tracking-tighter mb-4 drop-shadow-2xl">
              Coming Soon
            </h1>
            <p className="text-zinc-400 text-lg uppercase tracking-widest font-bold">
              Premier League
            </p>
          </div>
        </Container>
      </AppShell>
    );
  }

  if (!pageVisibility.bpl) {
    return (
      <AppShell>
        <div
          className="fixed inset-0 z-0 pointer-events-none opacity-20"
          style={{
            backgroundImage: `linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />
        <div className="fixed top-0 left-0 right-0 h-full bg-[#000000] -z-50" />
        <Container className="pt-8 sm:pt-16 pb-20 relative z-10">
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center animate-in fade-in zoom-in duration-500">
            <Heart className="w-16 h-16 text-red-500 fill-red-500 mx-auto mb-6 animate-pulse" />
            <h1 className="text-4xl md:text-6xl font-black text-white italic uppercase tracking-tighter mb-4 drop-shadow-2xl">
              Coming Soon
            </h1>
            <p className="text-zinc-400 text-lg uppercase tracking-widest font-bold">
              Premier League
            </p>
          </div>
        </Container>
      </AppShell>
    );
  }

  if (!hackathonConfig.isActive) {
    return (
      <AppShell>
        <div
          className="fixed inset-0 z-0 pointer-events-none opacity-20"
          style={{
            backgroundImage: `linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />
        <div className="fixed top-0 left-0 right-0 h-full bg-[#000000] -z-50" />
        <Container className="pt-8 sm:pt-16 pb-20 relative z-10">
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center animate-in fade-in zoom-in duration-500">
            <Heart className="w-16 h-16 text-red-500 fill-red-500 mx-auto mb-6 animate-pulse" />
            <h1 className="text-4xl md:text-6xl font-black text-white italic uppercase tracking-tighter mb-4 drop-shadow-2xl">
              Coming Soon
            </h1>
            <p className="text-zinc-400 text-lg uppercase tracking-widest font-bold">
              Premier League
            </p>
          </div>
        </Container>
      </AppShell>
    );
  }

  return (
    <AppShell>
      {/* --- BACKGROUND GRID --- */}
      <div
        className="fixed inset-0 z-0 pointer-events-none opacity-20"
        style={{
          backgroundImage: `linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
        }}
      />
      <div className="fixed top-0 left-0 right-0 h-full bg-[#000000] -z-50" />

      <Container className="pt-8 sm:pt-16 pb-20 relative z-10">
        {/* --- HERO SECTION --- */}
        <div className="flex flex-col items-center text-center gap-8 mb-24">
          {/* Badge */}
          <div className="inline-flex items-center gap-3 px-3 py-1.5 rounded-full border border-zinc-800 bg-zinc-900/50 backdrop-blur-md">
            <div className="flex relative w-1.5 h-1.5">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full ${pageVisibility.bpl ? 'bg-red-500' : 'bg-zinc-500'} opacity-75`}
              ></span>
              <span
                className={`relative inline-flex rounded-full h-1.5 w-1.5 ${pageVisibility.bpl ? 'bg-red-500' : 'bg-zinc-500'}`}
              ></span>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-300">
              BPL Hackathon • {pageVisibility.bpl ? 'Season 1' : 'Offline'}
            </span>
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-black italic tracking-tighter uppercase leading-none mb-6">
            <span className="text-red-600">Premier League</span>
          </h1>

          {/* Description */}
          <p className="text-sm md:text-base text-zinc-500 max-w-xl leading-relaxed font-medium">
            A product-focused hackathon where you build a real cohort-based LMS. Work in teams,
            think like engineers, and get industry exposure.
          </p>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col md:flex-row gap-4 w-full justify-center items-center">
            {/* Join Hackathon */}
            <a
              href={hackathonConfig.joinLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full md:w-auto px-8 py-4 text-sm font-black uppercase italic tracking-wider bg-red-600 text-white hover:bg-red-500 shadow-[0_0_20px_rgba(220,38,38,0.4)] border border-red-500 rounded transform skew-x-[-10deg] transition-all hover:scale-105 hover:-translate-y-1 flex items-center justify-center gap-2 min-w-[200px]"
            >
              <div className="skew-x-[10deg] flex items-center gap-2">
                Join Hackathon <ArrowRight className="w-4 h-4" />
              </div>
            </a>

            {/* Submit Project */}
            <a
              href={hackathonConfig.submitLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full md:w-auto px-8 py-4 text-sm font-black uppercase italic tracking-wider bg-white text-black hover:bg-zinc-200 border border-white rounded transform skew-x-[-10deg] transition-all hover:scale-105 hover:-translate-y-1 flex items-center justify-center gap-2 min-w-[200px]"
            >
              <div className="skew-x-[10deg] flex items-center gap-2">
                <Upload className="w-4 h-4" /> Submit Project
              </div>
            </a>

            {/* Leaderboard */}
            <Link
              href="/bpl/leaderboard"
              className="w-full md:w-auto px-8 py-4 text-sm font-black uppercase italic tracking-wider border border-zinc-700 text-zinc-400 hover:text-white hover:border-white hover:bg-white/5 rounded transform skew-x-[-10deg] transition-all flex items-center justify-center min-w-[200px]"
            >
              <div className="skew-x-[10deg] flex items-center gap-2">
                <Trophy className="w-4 h-4" /> Leaderboard
              </div>
            </Link>
          </div>
        </div>

        {/* --- 2. CURRENT HACKATHON & RULES --- */}
        <div id="problem" className="grid lg:grid-cols-12 gap-12 items-start mb-32">
          {/* Main Problem Card */}
          <div className="lg:col-span-8">
            <div className="flex items-center gap-4 mb-8">
              <h2 className="text-3xl font-black text-white italic uppercase tracking-tighter">
                Current <span className="text-red-600">Hackathon</span>
              </h2>
              <div className="h-px flex-1 bg-gradient-to-r from-red-900/50 to-transparent"></div>
            </div>

            <div className="rounded-3xl border border-zinc-800 bg-[#09090b] overflow-hidden relative group hover:border-zinc-700 transition-colors">
              <div className="absolute top-0 right-0 p-40 bg-red-600/5 blur-[100px] pointer-events-none group-hover:bg-red-600/10 transition-colors"></div>

              <div className="p-8 md:p-10 relative z-10">
                <div className="flex justify-between items-start mb-6">
                  <div className="inline-flex items-center gap-2 rounded bg-red-500/10 border border-red-500/20 px-3 py-1 text-[10px] font-bold text-red-500 uppercase tracking-widest">
                    <AlertCircle className="w-3 h-3" /> Problem Statement
                  </div>
                </div>

                <h3 className="text-3xl md:text-4xl font-bold text-white mb-6 leading-tight">
                  {hackathonConfig.problemTitle}
                </h3>

                <div className="space-y-6 text-zinc-400 leading-relaxed font-medium mb-8">
                  <MarkdownRenderer content={hackathonConfig.problemDesc || ''} />

                  <ul className="grid sm:grid-cols-2 gap-3">
                    {hackathonConfig.problemRequirements.map((item, i) => (
                      <li key={i} className="flex gap-3 items-center text-sm">
                        <div className="h-1.5 w-1.5 rounded-full bg-red-500 flex-shrink-0" />
                        <span className="text-zinc-300">
                          <MarkdownRenderer content={item} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* --- PROBLEM ACTIONS & STATS --- */}
                <div className="mt-10 pt-8 border-t border-zinc-800 flex flex-col md:flex-row gap-8 items-start md:items-center justify-between">
                  {/* Stats Grid */}
                  <div className="flex gap-8 md:gap-12">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-1 mb-1">
                        <Calendar className="w-3 h-3" /> Deadline
                      </p>
                      <p className="text-lg font-bold text-white">
                        {new Date(hackathonConfig.deadline).toLocaleDateString('en-US', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-1 mb-1">
                        <Users className="w-3 h-3" /> Team
                      </p>
                      <p className="text-lg font-bold text-white">{hackathonConfig.teamSize}</p>
                    </div>
                  </div>

                  {/* View Problem Button */}
                  <a
                    href={hackathonConfig.problemPdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full md:w-auto px-6 py-3 text-xs font-bold uppercase tracking-wider bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700 hover:border-zinc-600 rounded flex items-center justify-center gap-2 transition-all"
                  >
                    <FileText className="w-4 h-4" /> View Full PDF
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar: Rules & Ready to Build */}
          <div className="lg:col-span-4 space-y-6">
            {/* Rule Book Box */}
            <div className="rounded-2xl border border-zinc-800 bg-[#09090b] p-8">
              <h3 className="text-lg font-black italic text-white mb-6 uppercase tracking-wider flex items-center gap-2">
                <Zap className="w-4 h-4 text-red-500" /> Rule Book
              </h3>
              <div className="space-y-6">
                {hackathonConfig.rules.map((rule, i) => (
                  <div key={i} className="flex gap-4 group">
                    <div className="text-zinc-600 font-black text-xl group-hover:text-red-500 transition-colors">
                      0{i + 1}
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-sm uppercase tracking-wide">
                        {rule.split(':')[0]}
                      </h4>
                      <div className="text-xs text-zinc-500 mt-1 font-medium">
                        <MarkdownRenderer content={rule.split(':')[1] || ''} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Ready to Build Box */}
            <div className="rounded-2xl border border-red-900/30 bg-gradient-to-b from-red-950/20 to-black p-8 text-center">
              <h3 className="text-xl font-bold text-white mb-2 italic">Ready to Build?</h3>
              <p className="text-sm text-zinc-400 mb-6">Build real systems. Learn by doing.</p>
              <a
                href={hackathonConfig.joinLink}
                target="_blank"
                className="block w-full py-3 bg-white text-black hover:bg-zinc-200 font-bold uppercase tracking-wider text-xs rounded transition-colors"
              >
                Join BPL Hackathon
              </a>
            </div>
          </div>
        </div>

        {/* --- 3. EVENT TIMELINE (NEWLY ADDED) --- */}
        <div id="timeline" className="mb-32">
          <div className="flex items-center gap-4 mb-16 justify-center">
            <div className="h-px w-12 bg-gradient-to-r from-transparent to-red-900/50"></div>
            <h2 className="text-3xl font-black text-white italic uppercase tracking-tighter text-center">
              Event <span className="text-red-600">Timeline</span>
            </h2>
            <div className="h-px w-12 bg-gradient-to-l from-transparent to-red-900/50"></div>
          </div>

          <div className="relative max-w-4xl mx-auto">
            {/* Vertical Center Line */}
            <div className="absolute left-[20px] md:left-1/2 top-0 bottom-0 w-px border-l border-dashed border-red-800/40 md:-ml-[0.5px]"></div>

            <div className="space-y-12">
              {timelineEvents.map((event, index) => (
                <div
                  key={index}
                  className="relative flex flex-col md:flex-row items-start md:items-center group"
                >
                  {/* Phase Marker (The Box on the Line) */}
                  <div className="absolute left-[20px] md:left-1/2 -translate-x-1/2 flex flex-col items-center justify-center z-10">
                    <div
                      className={`w-10 h-10 border ${event.status === 'completed' ? 'bg-red-900/20 border-red-500 text-red-500' : 'bg-black border-zinc-800 text-zinc-500 group-hover:border-red-500 group-hover:text-red-500'} flex items-center justify-center text-[10px] font-bold uppercase tracking-tighter shadow-[0_0_10px_rgba(0,0,0,0.5)] transition-all transform group-hover:scale-110`}
                    >
                      {index + 1}
                    </div>
                  </div>

                  {/* Content Box */}
                  <div
                    className={`w-full md:w-1/2 pl-16 md:pl-0 ${index % 2 === 0 ? 'md:pr-16 md:text-right' : 'md:pl-16 md:ml-auto'}`}
                  >
                    <div className="border border-zinc-800 bg-[#09090b] hover:border-red-500/30 p-6 rounded-xl transition-all relative overflow-hidden group-hover:bg-[#09090b]/80">
                      {/* Glow effect */}
                      <div className="absolute top-0 right-0 p-20 bg-red-600/5 blur-[60px] pointer-events-none group-hover:bg-red-600/10 transition-colors"></div>

                      <div
                        className={`flex flex-col gap-2 ${index % 2 === 0 ? 'md:items-end' : 'md:items-start'}`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest border border-red-900/30 px-2 py-1 rounded bg-red-950/20">
                            {event.date}
                          </span>
                        </div>

                        <h3 className="text-xl font-black text-white italic uppercase tracking-wide group-hover:text-red-500 transition-colors">
                          PHASE {index + 1}: {event.title}
                        </h3>

                        <div className="text-sm text-zinc-400 font-medium leading-relaxed">
                          <MarkdownRenderer content={event.desc || ''} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* End Line Decoration */}
            <div className="absolute left-[20px] md:left-1/2 bottom-[-40px] -translate-x-1/2 text-red-900/50 animate-pulse">
              <div className="w-2 h-2 rounded-full bg-red-900/50 mb-1 mx-auto"></div>
              <div className="w-1 h-1 rounded-full bg-red-900/30 mx-auto"></div>
            </div>
          </div>
        </div>
      </Container>
      <Footer />
    </AppShell>
  );
}
