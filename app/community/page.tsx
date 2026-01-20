'use client';

import { useState, useEffect } from 'react';
import AppShell from '@/components/ui/AppShell';
import Container from '@/components/ui/Container';
import Footer from '@/components/layout/Footer';
import MarkdownRenderer from '@/components/ui/MarkdownRenderer';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, limit, getDocs, doc, getDoc } from 'firebase/firestore';
import {
  Megaphone,
  Trophy,
  Rocket,
  MessageCircle,
  Star,
  AlertCircle,
  Send,
  Crown,
  Calendar,
  Code,
  ExternalLink,
  Video,
  Users,
  Heart,
} from 'lucide-react';
import { useAlert } from '@/components/ui/Alert';

export default function CommunityPage() {
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [communityConfig, setCommunityConfig] = useState<any>(null);
  const [pageVisibility, setPageVisibility] = useState({ community: true });
  const [loading, setLoading] = useState(true);
  const { showAlert } = useAlert();

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Fetch Metadata
        const metaSnap = await getDoc(doc(db, 'community', 'metadata'));
        if (metaSnap.exists()) setCommunityConfig(metaSnap.data());

        // 2. Fetch Page Visibility Settings
        const visibilitySnap = await getDoc(doc(db, 'pageVisibility', 'settings'));
        if (visibilitySnap.exists())
          setPageVisibility(visibilitySnap.data() as typeof pageVisibility);

        // 3. Fetch Announcements
        const annQuery = query(
          collection(db, 'announcements'),
          orderBy('timestamp', 'desc'),
          limit(5)
        );
        const annSnap = await getDocs(annQuery);
        setAnnouncements(annSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

        // 4. Fetch Events
        const eventQuery = query(collection(db, 'events'), orderBy('timestamp', 'desc'), limit(5));
        const eventSnap = await getDocs(eventQuery);
        setEvents(eventSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

        // 5. ✅ FETCH LEADERBOARD (UPDATED TO FETCH NAMES CORRECTLY)
        const usersQuery = query(collection(db, 'user_stats'), orderBy('xp', 'desc'), limit(10));
        const userSnap = await getDocs(usersQuery);

        // Fetch user profiles in parallel if name is missing in stats
        const leaderboardData = await Promise.all(
          userSnap.docs.map(async (statDoc, i) => {
            const statData = statDoc.data();
            let displayName = statData.displayName;

            // Fallback: Check 'users' collection if name is missing in stats
            if (!displayName) {
              try {
                const userProfileSnap = await getDoc(doc(db, 'users', statDoc.id));
                if (userProfileSnap.exists()) {
                  const userData = userProfileSnap.data();
                  displayName = userData.displayName || userData.name;
                }
              } catch (err) {
                console.log('Error fetching user profile:', err);
              }
            }

            return {
              rank: i + 1,
              displayName: displayName || 'Anonymous User', // Final fallback
              xp: statData.xp || 0,
            };
          })
        );

        setLeaderboard(leaderboardData);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Format Helper
  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'Today';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const announcementDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    // If it's today, show "Today"
    if (announcementDate.getTime() === today.getTime()) {
      return 'Today';
    }

    // If it's yesterday, show "Yesterday"
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    if (announcementDate.getTime() === yesterday.getTime()) {
      return 'Yesterday';
    }

    // Otherwise show formatted date
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    });
  };

  // Format full date with time for hover tooltip
  const formatFullDate = (timestamp: any) => {
    if (!timestamp) return new Date().toLocaleString();
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading)
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-zinc-500">
        Loading...
      </div>
    );

  const isActive = pageVisibility.community && (communityConfig?.isActive ?? true);

  if (!isActive) {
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
              Babua Community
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

      <Container className="pt-12 sm:pt-20 pb-32 relative z-10">
        <div className="flex flex-col items-center text-center gap-10 mb-32">
          <div className="inline-flex items-center gap-3 px-3 py-1.5 rounded-full border border-zinc-800 bg-zinc-900/50 backdrop-blur-md">
            <div className="flex relative w-1.5 h-1.5">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full ${pageVisibility.community ? 'bg-green-500' : 'bg-red-500'} opacity-75`}
              ></span>
              <span
                className={`relative inline-flex rounded-full h-1.5 w-1.5 ${pageVisibility.community ? 'bg-green-500' : 'bg-red-500'}`}
              ></span>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-300">
              Babua Community • {pageVisibility.community ? 'Live' : 'Offline'}
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-black italic tracking-tighter uppercase leading-none mb-6">
            Join The <span className="text-green-500">Community</span>
          </h1>
          <p className="text-sm md:text-base text-zinc-500 max-w-xl leading-relaxed font-medium">
            Learn together, stay accountable, and participate in hackathons with Babua Community.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 w-full max-w-lg justify-center mt-4">
            <div className="relative group w-full">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 bg-red-500 text-white text-[10px] font-black uppercase px-2 py-1 rounded shadow-lg flex items-center gap-1 whitespace-nowrap animate-pulse border border-red-400">
                <AlertCircle className="w-3 h-3" /> Group Full
              </div>
              <a
                href="https://chat.whatsapp.com/BTlYJt2pCxj1m3H4aJZOGX"
                target="_blank"
                className="w-full flex items-center justify-center gap-3 px-8 py-4 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-400 font-black uppercase italic tracking-wider text-sm rounded transform skew-x-[-10deg] transition-all opacity-60 cursor-not-allowed"
                onClick={async e => {
                  e.preventDefault();
                  await showAlert({
                    message: 'WhatsApp group is full! Please join our Telegram community instead.',
                    type: 'warning',
                  });
                }}
              >
                <div className="skew-x-[10deg] flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-green-500" /> WhatsApp
                </div>
              </a>
            </div>
            <div className="relative group w-full">
              <a
                href="https://t.me/ctobhaiya_tg"
                target="_blank"
                className="w-full flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-500 text-white font-black uppercase italic tracking-wider text-sm rounded transform skew-x-[-10deg] shadow-[0_0_30px_rgba(59,130,246,0.4)] hover:shadow-[0_0_30px_rgba(59,130,246,0.6)] transition-all"
              >
                <div className="skew-x-[10deg] flex items-center gap-2">
                  <Send className="w-5 h-5 fill-current" /> Join Telegram
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* --- MAIN GRID --- */}
        <div className="grid gap-16 lg:grid-cols-12 lg:items-start">
          {/* RIGHT SIDEBAR (Leaderboard & Events) */}
          <aside className="lg:col-span-4 lg:order-2 space-y-8 sticky top-24">
            {/* 1. RANK BOARD */}
            <div className="rounded-3xl border border-red-500/30 bg-[#0a0a0a] relative overflow-hidden shadow-2xl shadow-red-900/20">
              <div className="absolute top-0 right-0 p-24 bg-red-600/10 blur-[80px] pointer-events-none"></div>
              <div className="p-6 border-b border-red-500/10 bg-gradient-to-r from-red-950/20 to-transparent">
                <h3 className="text-sm font-black uppercase tracking-widest text-red-500 flex items-center gap-2">
                  <Crown className="w-4 h-4 fill-current" /> Top Contributors
                </h3>
              </div>
              <div className="p-4 space-y-3 relative z-10">
                {leaderboard.length === 0 ? (
                  <div className="text-sm text-zinc-500 text-center py-12 border border-dashed border-zinc-800 rounded-xl">
                    <Trophy className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    {loading ? 'Loading ranks...' : 'No champions yet.'}
                  </div>
                ) : (
                  leaderboard.map((user, i) => {
                    let rankStyle = 'bg-zinc-900/50 border-zinc-800 text-zinc-500';
                    let textStyle = 'text-zinc-300';
                    if (i === 0) {
                      rankStyle = 'bg-yellow-500/10 border-yellow-500/50';
                      textStyle = 'text-yellow-500';
                    } else if (i === 1) {
                      rankStyle = 'bg-slate-300/10 border-slate-300/40';
                      textStyle = 'text-slate-300';
                    } else if (i === 2) {
                      rankStyle = 'bg-orange-600/10 border-orange-600/40';
                      textStyle = 'text-orange-400';
                    }

                    return (
                      <div
                        key={i}
                        className={`flex items-center justify-between p-3 rounded-xl border transition-transform hover:scale-[1.02] ${rankStyle}`}
                      >
                        <div className="flex items-center gap-4">
                          <div
                            className={`h-8 w-8 rounded-lg flex items-center justify-center text-xs font-black bg-black/40 border border-white/5 ${textStyle}`}
                          >
                            {i === 0 ? <Crown className="w-3 h-3 fill-current" /> : `#${i + 1}`}
                          </div>
                          <span
                            className={`text-sm font-bold truncate max-w-[120px] ${i < 3 ? 'text-white' : 'text-zinc-400'}`}
                          >
                            {user.displayName}
                          </span>
                        </div>
                        <span
                          className={`text-xs font-black uppercase tracking-wider ${textStyle}`}
                        >
                          {user.xp} XP
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* 2. UPCOMING EVENTS (Dynamic) */}
            <div className="rounded-2xl border border-zinc-800 bg-[#09090b] p-6">
              <h3 className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-6 flex items-center gap-2">
                <Calendar className="w-4 h-4" /> Upcoming Events
              </h3>
              <div className="space-y-4">
                {events.length > 0 ? (
                  events.map(ev => (
                    <div
                      key={ev.id}
                      className="flex gap-4 items-start pb-4 border-b border-zinc-800 last:border-0"
                    >
                      <div className="bg-zinc-800 text-zinc-400 rounded-lg p-2 text-center min-w-[50px] shrink-0">
                        <span className="block text-[10px] font-bold uppercase">
                          {ev.time ? ev.time.split(' ')[0] : 'TBA'}
                        </span>
                        <div className="text-white flex justify-center mt-1">
                          {ev.type === 'live_class' ? (
                            <Video className="w-4 h-4" />
                          ) : (
                            <Users className="w-4 h-4" />
                          )}
                        </div>
                      </div>
                      <div>
                        <h4 className="text-white font-bold text-sm leading-tight">{ev.title}</h4>
                        <p className="text-xs text-zinc-500 mt-1 font-medium">
                          {ev.host} • {ev.time}
                        </p>
                        {ev.link && (
                          <a
                            href={ev.link}
                            target="_blank"
                            className="text-[10px] text-blue-400 hover:underline mt-1 block"
                          >
                            Join Link &rarr;
                          </a>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-zinc-500 text-sm text-center py-4">No upcoming events.</div>
                )}
              </div>
            </div>

            {/* 3. COMMUNITY RULES */}
            <div className="rounded-2xl border border-zinc-800 bg-[#09090b] p-8">
              <h3 className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-6 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" /> Community Rules
              </h3>
              <ul className="space-y-4 text-sm font-medium text-zinc-400">
                {[
                  'Be respectful to all members',
                  'No spam or self-promotion',
                  'Help others and collaborate',
                  'Stay on-topic and constructive',
                ].map((rule, i) => (
                  <li key={i} className="flex gap-3 items-center">
                    <div className="w-1 h-1 rounded-full bg-red-600 shrink-0" />
                    {rule}
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* LEFT: FEED (Announcements) */}
          <div className="lg:col-span-8 lg:order-1 space-y-16">
            {/* DYNAMIC ANNOUNCEMENTS */}
            <section>
              <div className="flex items-center gap-4 mb-8">
                <div className="p-2 bg-red-600 rounded text-white shadow-lg shadow-red-600/20">
                  <Megaphone className="w-5 h-5" />
                </div>
                <h2 className="text-3xl font-black italic text-white uppercase tracking-tight">
                  Announcements
                </h2>
                <div className="h-px flex-1 bg-gradient-to-r from-zinc-800 to-transparent"></div>
              </div>

              {announcements.length > 0 ? (
                announcements.map(ann => (
                  <div
                    key={ann.id}
                    className="rounded-3xl border border-zinc-800 bg-[#09090b] p-8 relative overflow-hidden group hover:border-red-500/30 transition-colors mb-6"
                  >
                    <div className="absolute top-0 right-0 p-32 bg-red-600/5 blur-[80px] pointer-events-none group-hover:bg-red-600/10 transition-colors"></div>
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-6">
                        <span
                          className={`inline-flex items-center gap-2 px-3 py-1 rounded border text-[10px] font-bold uppercase tracking-widest
                                ${
                                  ann.type === 'alert'
                                    ? 'bg-red-500/10 border-red-500/20 text-red-500'
                                    : ann.type === 'success'
                                      ? 'bg-green-500/10 border-green-500/20 text-green-500'
                                      : 'bg-blue-500/10 border-blue-500/20 text-blue-500'
                                }`}
                        >
                          <AlertCircle className="w-3 h-3" /> {ann.type || 'Update'}
                        </span>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3 h-3 text-zinc-500" />
                          <span
                            className="text-xs font-bold text-zinc-400 uppercase tracking-widest cursor-help hover:text-zinc-300 transition-colors"
                            title={formatFullDate(ann.timestamp)}
                          >
                            {formatDate(ann.timestamp)}
                          </span>
                        </div>
                      </div>
                      <h3 className="text-2xl sm:text-3xl font-bold text-white mb-6">
                        {ann.title}
                      </h3>
                      <div className="text-zinc-400 text-sm leading-loose font-medium">
                        <MarkdownRenderer content={ann.message || ''} />
                      </div>

                      {/* ✅ RENDER LINK IF EXISTS */}
                      {ann.link && (
                        <div className="mt-6 pt-6 border-t border-zinc-800/50">
                          <a
                            href={ann.link}
                            target="_blank"
                            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white bg-zinc-800 hover:bg-zinc-700 px-4 py-3 rounded-xl transition-all border border-zinc-700 hover:border-zinc-600 shadow-lg"
                          >
                            <ExternalLink className="w-4 h-4" />
                            {ann.linkLabel || 'View Details'}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-20 border border-dashed border-zinc-800 rounded-3xl text-zinc-500">
                  No announcements posted yet.
                </div>
              )}
            </section>

            {/* PROJECT SPOTLIGHT */}
            {communityConfig?.spotlight?.title && (
              <section>
                <div className="flex items-center gap-4 mb-8">
                  <div className="p-2 bg-zinc-800 rounded text-zinc-400">
                    <Star className="w-5 h-5" />
                  </div>
                  <h2 className="text-3xl font-black italic text-white uppercase tracking-tight">
                    Project Spotlight
                  </h2>
                  <div className="h-px flex-1 bg-gradient-to-r from-zinc-800 to-transparent"></div>
                </div>
                <div className="rounded-2xl border border-zinc-800 bg-[#09090b] p-1 overflow-hidden">
                  <div className="bg-zinc-900/50 p-6 md:p-8 rounded-xl flex flex-col md:flex-row gap-8 items-center">
                    <div className="w-full md:w-1/3 aspect-video bg-zinc-800 rounded-lg border border-zinc-700 flex items-center justify-center relative overflow-hidden group">
                      <div className="absolute inset-0 bg-gradient-to-tr from-red-600/20 to-transparent opacity-50"></div>
                      <Code className="w-12 h-12 text-zinc-600 group-hover:text-red-500 transition-colors" />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xl font-bold text-white">
                          {communityConfig.spotlight.title}
                        </h3>
                        <span className="px-2 py-0.5 rounded bg-green-500/10 text-green-500 border border-green-500/20 text-[10px] font-bold uppercase tracking-wider">
                          Winner
                        </span>
                      </div>
                      <div className="text-sm text-zinc-400 mb-6 leading-relaxed">
                        <MarkdownRenderer content={communityConfig.spotlight.description || ''} />
                      </div>
                      <div className="flex gap-4">
                        {communityConfig.spotlight.demoLink && (
                          <a
                            href={communityConfig.spotlight.demoLink}
                            target="_blank"
                            className="text-xs font-bold uppercase tracking-wider text-white hover:text-red-500 flex items-center gap-2 transition-colors"
                          >
                            <ExternalLink className="w-3 h-3" /> View Demo
                          </a>
                        )}
                        {communityConfig.spotlight.sourceLink && (
                          <a
                            href={communityConfig.spotlight.sourceLink}
                            target="_blank"
                            className="text-xs font-bold uppercase tracking-wider text-zinc-500 hover:text-white flex items-center gap-2 transition-colors"
                          >
                            <Code className="w-3 h-3" /> Source Code
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* NEW COURSES */}
            {communityConfig?.courses?.length > 0 && (
              <section>
                <div className="flex items-center gap-4 mb-8">
                  <div className="p-2 bg-zinc-800 rounded text-zinc-400">
                    <Rocket className="w-5 h-5" />
                  </div>
                  <h2 className="text-3xl font-black italic text-white uppercase tracking-tight">
                    New Courses
                  </h2>
                  <div className="h-px flex-1 bg-gradient-to-r from-zinc-800 to-transparent"></div>
                </div>
                <div className="grid sm:grid-cols-2 gap-6">
                  {communityConfig.courses.map((c: any, i: number) => {
                    const style =
                      c.type === 'ai'
                        ? { icon: '🤖', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' }
                        : c.type === 'design'
                          ? {
                              icon: '🎨',
                              color: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
                            }
                          : {
                              icon: '🌐',
                              color: 'text-green-400 bg-green-500/10 border-green-500/20',
                            };

                    return (
                      <div
                        key={i}
                        className="group flex items-center gap-5 p-6 rounded-2xl border border-zinc-800 bg-[#09090b] hover:border-red-500/30 hover:-translate-y-1 transition-all"
                      >
                        <div
                          className={`h-16 w-16 rounded-2xl flex items-center justify-center text-3xl border ${style.color}`}
                        >
                          {style.icon}
                        </div>
                        <div>
                          <h4 className="font-bold text-white text-lg group-hover:text-red-500 transition-colors">
                            {c.title}
                          </h4>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mt-2">
                            {c.level}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        </div>
      </Container>
      <Footer />
    </AppShell>
  );
}
