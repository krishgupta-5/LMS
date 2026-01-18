import AppShell from '@/components/ui/AppShell';
import Container from '@/components/ui/Container';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import Image from 'next/image';
import { Code, Zap, Trophy, ArrowRight } from 'lucide-react';
import CourseVideoPlayer from '@/components/course/CourseVideoPlayer';

export default function LandingPage() {
  return (
    <AppShell>
      {/* 1. BACKGROUND & ANIMATION (UPDATED) */}
      <div className="fixed top-0 left-0 right-0 h-full bg-[#02040a] -z-50" />

      {/* --- NEW: ANIMATED "MYSTIC BLUE FIRE" BACKGROUND --- */}
      {/* This replaces the previous static blur with animated blue energy */}
      <div className="fixed inset-0 -z-40 pointer-events-none overflow-hidden flex justify-center items-center">
        {/* CSS Styles for the animation */}
        <style>{`
          @keyframes mystic-fire-rise {
              0% { transform: translateY(0) scale(1); opacity: 0.4; }
              50% { transform: translateY(-40px) scale(1.15); opacity: 0.7; }
              100% { transform: translateY(0) scale(1); opacity: 0.4; }
          }
          @keyframes mystic-pulse {
              0%, 100% { opacity: 0.3; transform: scale(1) translateY(0); }
              50% { opacity: 0.6; transform: scale(1.1) translateY(-10px); }
          }
          .animate-mystic-rise { animation: mystic-fire-rise 9s ease-in-out infinite; }
          .animate-mystic-pulse { animation: mystic-pulse 6s ease-in-out infinite; }
          `}</style>

        {/* Core Blue Energy (The main "fire" body) - Positioned near the top center */}
        <div className="absolute top-[-10%] w-[70vw] h-[70vh] bg-blue-700/20 blur-[130px] rounded-full animate-mystic-rise" />

        {/* Secondary Indigo/Purple Accents (Flickering edges) */}
        <div
          className="absolute top-[5%] w-[50vw] h-[50vh] bg-indigo-600/20 blur-[100px] rounded-full animate-mystic-pulse"
          style={{ animationDelay: "1.5s" }}
        />
        <div
          className="absolute top-[0%] w-[40vw] h-[40vh] bg-blue-500/10 blur-[80px] rounded-full animate-mystic-pulse"
          style={{ animationDelay: "3s" }}
        />
      </div>

      <Container className="pt-8 pb-20 relative z-10">
        {/* --- 1. HERO SECTION --- */}
        <div className="flex flex-col items-center text-center gap-8 mb-24">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-900/10 px-4 py-1.5 text-xs font-bold text-blue-400 uppercase tracking-widest">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            Next Cohort Starting Soon
          </div>

          {/* Title */}
          <div className="space-y-2">
            <h1 className="text-5xl sm:text-7xl font-black text-white leading-[0.95] tracking-tighter uppercase max-w-5xl mx-auto">
              Learn Together. <br />
              Build{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
                Discipline
              </span>
              . <br />
              Grow For Real.
            </h1>
          </div>

          {/* Description */}
          <p className="text-xl text-gray-400 leading-relaxed max-w-2xl mx-auto">
            A community-first platform. No fake promises. No noisy content.
            <br />
            Just structured learning, peer accountability, and real-world
            clarity.
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4 mt-4 relative z-20">
            <Link href="/courses">
              <Button
                size="md"
                className="h-12 px-8 text-base font-bold shadow-[0_0_30px_-5px_rgba(59,130,246,0.4)] hover:shadow-[0_0_30px_-5px_rgba(59,130,246,0.6)] bg-white text-black hover:bg-gray-200 border-0"
              >
                Join Free Cohort ↗
              </Button>
            </Link>
            <CourseVideoPlayer videoUrl="https://www.youtube.com/watch?v=zvK49innOZY" />
          </div>
        </div>

        {/* --- 2. WHAT IS A COHORT? --- */}
        <div className="mb-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight uppercase">
              Why <span className="text-blue-500">Cohort Based?</span>
            </h2>
            <p className="mt-4 text-gray-400 max-w-xl mx-auto">
              Most learners fail because learning alone is boring and lacks
              direction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto items-center">
            {[
              { title: "Structured Plan", sub: "Time-bound goals", icon: "📅" },
              { title: "Accountability", sub: "Learn with peers", icon: "🤝" },
              { title: "Real Growth", sub: "Zero fluff content", icon: "🚀" },
            ].map((step, i) => (
              <div
                key={i}
                className="flex flex-col items-center gap-4 p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all text-center"
              >
                <div className="text-4xl mb-2">{step.icon}</div>
                <div>
                  <h3 className="text-xl font-bold text-white">{step.title}</h3>
                  <p className="text-sm text-gray-500 mt-1">{step.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* --- 3. FREE BENEFITS (Everything You Get) --- */}
        <div className="mb-24">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold text-white tracking-tight uppercase">
              Everything You Get{" "}
              <span className="text-green-400 text-2xl block font-medium mt-2">
                (For Free)
              </span>
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
            {[
              {
                title: "Free Content",
                desc: "Complete DSA & Dev roadmap access without paywalls.",
                color: "text-green-400",
                icon: "📚",
              },
              {
                title: "Live Peer Groups",
                desc: "Find your coding buddy and build projects together.",
                color: "text-blue-400",
                icon: "👥",
              },
              {
                title: "Weekly Targets",
                desc: "Don't get lost. Know exactly what to study this week.",
                color: "text-yellow-400",
                icon: "🎯",
              },
              {
                title: "Doubt Support",
                desc: "Community-driven doubt solving on Discord.",
                color: "text-purple-400",
                icon: "💬",
              },
              {
                title: "Project Ideas",
                desc: "Curated list of projects to build for your portfolio.",
                color: "text-pink-400",
                icon: "💡",
              },
              {
                title: "Real Roadmaps",
                desc: "Step-by-step guides from industry experts.",
                color: "text-red-400",
                icon: "🗺️",
              },
            ].map((feature, i) => (
              <Card
                key={i}
                className="group p-6 border-white/5 bg-[#0A0A0A] hover:bg-white/[0.02] hover:border-white/10 transition-all cursor-default flex flex-col gap-4"
              >
                <div
                  className={`h-10 w-10 flex items-center justify-center rounded-lg bg-white/5 text-2xl group-hover:scale-110 transition-transform`}
                >
                  {feature.icon}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-gray-500 leading-relaxed group-hover:text-gray-400 transition-colors">
                    {feature.desc}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* --- 4. PREMIUM SERVICES OVERVIEW --- */}
        <div className="mb-24">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold text-white tracking-tight uppercase">
              Optional <span className="text-yellow-500">Upgrades</span>
            </h2>
            <p className="mt-4 text-gray-400">
              Need personalized attention? We offer premium support when you're
              ready.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 max-w-6xl mx-auto">
            {/* 1. Guidance */}
            <div className="p-6 rounded-2xl border border-yellow-500/20 bg-yellow-500/5 hover:bg-yellow-500/10 transition-all text-center">
              <div className="text-4xl mb-4">👑</div>
              <h3 className="text-lg font-bold text-white">Babua Guidance</h3>
              <p className="text-sm text-gray-400 mt-2">
                Weekly live mentorship & accountability.
              </p>
            </div>

            {/* 2. Mock Interviews */}
            <div className="p-6 rounded-2xl border border-white/10 bg-[#0A0A0A] hover:border-white/20 transition-all text-center">
              <div className="text-4xl mb-4">🎯</div>
              <h3 className="text-lg font-bold text-white">Mock Interviews</h3>
              <p className="text-sm text-gray-400 mt-2">
                1:1 practice with industry seniors.
              </p>
            </div>

            {/* 3. Resume Review */}
            <div className="p-6 rounded-2xl border border-white/10 bg-[#0A0A0A] hover:border-white/20 transition-all text-center">
              <div className="text-4xl mb-4">📝</div>
              <h3 className="text-lg font-bold text-white">Resume Reviews</h3>
              <p className="text-sm text-gray-400 mt-2">
                Expert feedback on your CV & projects.
              </p>
            </div>

            {/* 4. Hackathons */}
            <div className="p-6 rounded-2xl border border-white/10 bg-[#0A0A0A] hover:border-white/20 transition-all text-center">
              <div className="text-4xl mb-4">🏆</div>
              <h3 className="text-lg font-bold text-white">
                Sponsored Hackathons
              </h3>
              <p className="text-sm text-gray-400 mt-2">
                Compete for prizes and referrals.
              </p>
            </div>
          </div>
        </div>

        {/* --- 5. INSTRUCTOR SECTION --- */}
        <div className="mb-24">
          <div className="max-w-5xl mx-auto bg-[#0A0A0A] border border-white/10 rounded-3xl p-8 sm:p-12 relative overflow-hidden">
            <div className="grid md:grid-cols-12 gap-10 items-center relative z-10">
              {/* Image */}
              <div className="md:col-span-4 flex flex-col items-center">
                <div className="relative h-48 w-48 sm:h-56 sm:w-56 mb-6 rounded-full border-4 border-white/5 overflow-hidden shadow-2xl">
                  <Image
                    src="/mentor.png"
                    alt="CTO Bhaiya"
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="text-center">
                  <h3 className="text-2xl font-black text-white uppercase">
                    CTO Bhaiya
                  </h3>
                  <div className="bg-blue-500/10 text-blue-400 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest mt-2 inline-block border border-blue-500/20">
                    Ex-CTO • Engineer • Mentor
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="md:col-span-8 space-y-8">
                <div className="space-y-4">
                  <h2 className="text-3xl font-bold text-white">
                    Meet the Instructor
                  </h2>
                  <p className="text-gray-400 text-lg leading-relaxed italic">
                    "I focus on real interview problem-solving, not just theory.
                    My goal is to bridge the gap between college and industry
                    expectations."
                  </p>
                </div>

                {/* ✅ UPDATED: Font Sizes Increased for Readability */}
                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    {
                      title: "NIT Surathkal",
                      sub: "B.Tech Alumni",
                      icon: "🎓",
                    },
                    { title: "Ex-CTO", sub: "Engineering Leader", icon: "🧠" },
                    { title: "CEO", sub: "NextGen CTO", icon: "🚀" },
                    {
                      title: "Experience",
                      sub: "Adobe, Intuit, Monet",
                      icon: "💼",
                    },
                    { title: "YouTube", sub: "CTO Bhaiya", icon: "📺" },
                  ].map((stat, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-4 p-4 rounded-xl border border-white/5 bg-white/[0.02]"
                    >
                      <div className="text-3xl">{stat.icon}</div>
                      <div>
                        {/* Increased Title to text-base (16px) */}
                        <div className="text-base font-bold text-white">
                          {stat.title}
                        </div>
                        {/* Increased Subtitle to text-xs (12px) from text-[10px] */}
                        <div className="text-xs text-gray-500 uppercase font-bold tracking-wider mt-0.5">
                          {stat.sub}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* --- 6. FAQ --- */}
        <div className="mb-24 max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-white text-center mb-10">
            Common Questions
          </h2>
          <div className="space-y-4">
            {[
              {
                q: "Is this really free?",
                a: "Yes. The learning content, cohort access, and community are 100% free. We only charge for optional personalized career services.",
              },
              {
                q: "Do I get a certificate?",
                a: "No. Certificates don't get you hired. Skills do. We focus on building projects that you can show on your resume.",
              },
              {
                q: "Who is this for?",
                a: "Engineering students and early professionals who want structured learning without the fluff.",
              },
            ].map((faq, i) => (
              <details
                key={i}
                className="group p-4 rounded-xl bg-white/5 border border-white/5 open:bg-white/[0.08] transition-all"
              >
                <summary className="font-bold text-white cursor-pointer flex justify-between items-center list-none">
                  {faq.q}
                  <span className="text-gray-500 group-open:rotate-180 transition-transform">
                    ▼
                  </span>
                </summary>
                <p className="mt-4 text-sm text-gray-400 leading-relaxed">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>

        {/* --- 7. FINAL CTA --- */}
        <div className="text-center py-12 border-t border-white/5">
          <h2 className="text-3xl font-bold text-white mb-6">
            Ready to stop learning alone?
          </h2>
          <Link href="/courses">
            <Button
              size="lg"
              className="px-10 h-14 text-lg bg-white text-black hover:bg-gray-200 font-bold border-0 shadow-2xl shadow-blue-500/20"
            >
              Join the Cohort Now
            </Button>
          </Link>
          <p className="mt-4 text-sm text-gray-500">
            No credit card required. Starts immediately.
          </p>
        </div>
      </Container>

      <Footer />
    </AppShell>
  );
}
