import AppShell from '@/components/ui/AppShell';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import Image from 'next/image';
import {
  Code,
  Zap,
  Trophy,
  ArrowRight,
  Play,
  Star,
  Building2,
  Swords,
  Timer,
  Terminal,
  Crown,
  Target,
  FileText,
  Briefcase,
  Users,
} from 'lucide-react';

export default function LandingPage() {
  // Mock Data for Courses
  const courses = [
    {
      id: 1,
      title: 'Data Science and Analytics with GenAI',
      tags: ['HINGLISH', 'AI'],
      price: 6999,
      originalPrice: 15000,
      discount: '53% OFF',
      gradient: 'from-blue-600 to-purple-600',
    },
    {
      id: 2,
      title: '2.0 Job Ready AI Powered Cohort: Web + DSA',
      tags: ['LIVE BATCH', 'HINGLISH'],
      price: 5999,
      originalPrice: 11999,
      discount: '50% OFF',
      gradient: 'from-orange-500 to-red-600',
    },
    {
      id: 3,
      title: 'DSA Domination Cohort',
      tags: ['HINGLISH', 'LOGIC BUILDING'],
      price: 6600,
      originalPrice: 7500,
      discount: '12% OFF',
      gradient: 'from-emerald-500 to-teal-600',
    },
    {
      id: 4,
      title: 'Three.js Domination',
      tags: ['HINDI', 'ANIMATION'],
      price: 2499,
      originalPrice: 3500,
      discount: '29% OFF',
      gradient: 'from-pink-500 to-rose-600',
    },
    {
      id: 5,
      title: 'Java & DSA Domination',
      tags: ['HINGLISH', 'INDEPTH'],
      price: 4999,
      originalPrice: 9999,
      discount: '50% OFF',
      gradient: 'from-violet-600 to-indigo-600',
    },
    {
      id: 6,
      title: 'Front-End Domination: Create Anything',
      tags: ['HINDI', 'INDEPTH'],
      price: 3999,
      originalPrice: 9999,
      discount: '60% OFF',
      gradient: 'from-yellow-500 to-orange-500',
    },
    {
      id: 7,
      title: 'Aptitude & Reasoning for Placements',
      tags: ['HINGLISH', 'PLACEMENTS'],
      price: 1100,
      originalPrice: 1999,
      discount: '45% OFF',
      gradient: 'from-cyan-500 to-blue-500',
    },
    {
      id: 8,
      title: 'System Design Masterclass',
      tags: ['HINGLISH', 'ADVANCED'],
      price: 2999,
      originalPrice: 5000,
      discount: '40% OFF',
      gradient: 'from-zinc-500 to-zinc-700',
    },
  ];

  // Updated Companies List (Using your provided Adobe path)
  const companies = [
    {
      name: 'Google',
      url: 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg',
    },
    {
      name: 'Microsoft',
      url: 'https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg',
    },
    { name: 'Amazon', url: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg' },
    { name: 'PayPal', url: 'https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg' },
    {
      name: 'Flipkart',
      url: 'https://www.freepnglogos.com/uploads/flipkart-logo-png/flipkart-logo-transparent-png-download-0.png',
    },
    { name: 'Zomato', url: 'https://upload.wikimedia.org/wikipedia/commons/b/bd/Zomato_Logo.svg' },
    {
      name: 'Swiggy',
      url: 'https://cdn.brandfetch.io/ideeTxiKQK/theme/dark/logo.svg?c=1bxid64Mup7aczewSAYMX&t=1764508826501',
    },
    {
      name: 'Intuit',
      url: 'https://cdn.brandfetch.io/idWrWLZ_I5/theme/dark/logo.svg?c=1bxid64Mup7aczewSAYMX&t=1676261446352',
    },
    {
      name: 'Atlassian',
      url: 'https://cdn.brandfetch.io/idlQIwGMOK/theme/dark/logo.svg?c=1bxid64Mup7aczewSAYMX&t=1667563471928',
    },
    { name: 'Adobe', url: '/logo-company/adobe.png' }, // Preserved local path
    {
      name: 'Meta',
      url: 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Meta_Platforms_Inc._logo.svg',
    },
  ];

  return (
    <AppShell>
      {/* --- BACKGROUND LAYER --- */}
      <div className="fixed inset-0 z-0 bg-black">
        {/* Grid Pattern */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />
        {/* Radial Fade (Vignette) */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_10%,#000_90%)]" />
      </div>

      {/* --- MAIN CONTENT --- */}
      <main className="relative z-10 flex flex-col items-center justify-center pt-20 pb-0 min-h-screen">
        {/* =========================================
            SECTION 1: HERO
           ========================================= */}
        <div className="text-center max-w-5xl w-full px-4 mb-32">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-red-900/50 bg-red-950/20 text-red-400 text-xs font-bold uppercase tracking-widest mb-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            FREE EDUCATION • REAL SKILLS • REAL OUTCOMES
          </div>

          {/* Logo Container */}
          <div className="relative w-48 h-48 md:w-64 md:h-64 mx-auto mb-8 animate-in zoom-in-50 duration-700">
            <div className="absolute inset-0 bg-orange-600/30 blur-[80px] rounded-full" />
            <div className="relative w-full h-full">
              <Image
                src="/logo_gif-s5Eujut_.gif"
                alt="Babua LMS Logo"
                fill
                className="object-contain drop-shadow-2xl"
                unoptimized
              />
            </div>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white mb-8 leading-tight px-4">
            BABUA{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500 pr-2">
              LMS
            </span>
          </h1>

          {/* Subheadline */}
          <p className="text-lg sm:text-xl md:text-2xl text-zinc-300 font-normal mb-8 leading-relaxed">
            Learn. Practice. Build. Get Job-Ready.
          </p>

          {/* Description */}
          <p className="text-zinc-300 text-sm sm:text-base md:text-lg mb-12 max-w-3xl mx-auto leading-relaxed">
            A cohort-based learning platform focused on structured learning, daily practice, and
            measurable progress.
            <br className="hidden md:block" />
            <span className="text-zinc-300 font-medium">
              No fake promises. No shortcuts. Learn for free — pay only if you need guidance.
            </span>
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col items-center justify-center gap-4 mb-20 pr-4">
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/courses" className="w-full sm:w-auto">
                <button className="w-full sm:w-auto px-6 py-3 text-sm font-black uppercase italic tracking-wider bg-red-600 text-white hover:bg-red-500 shadow-[0_0_30px_rgba(220,38,38,0.5)] border border-red-500 rounded transform skew-x-[-10deg] transition-all hover:scale-105 hover:-translate-y-1 flex items-center justify-center gap-2 min-w-[200px]">
                  <div className="skew-x-[10deg] flex items-center gap-2 whitespace-nowrap">
                    Start Learning Free <ArrowRight className="w-4 h-4" />
                  </div>
                </button>
              </Link>

              <Link href="/practice" className="w-full sm:w-auto">
                <button className="w-full sm:w-auto px-6 py-3 text-sm font-black uppercase italic tracking-wider bg-white text-black hover:bg-zinc-200 border border-white rounded transform skew-x-[-10deg] transition-all hover:scale-105 hover:-translate-y-1 flex items-center justify-center gap-2 min-w-[200px]">
                  <div className="skew-x-[10deg] flex items-center gap-2 whitespace-nowrap">
                    <Code className="w-4 h-4" /> Practice in Arena
                  </div>
                </button>
              </Link>
            </div>
          </div>

          {/* --- SOCIAL PROOF STRIP --- */}
          <div className="w-full max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
            <div className="bg-zinc-900/30 backdrop-blur-sm border border-white/5 rounded-2xl p-8 md:p-10">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 items-center justify-center">
                {/* Stat 1 */}
                <div className="flex flex-col items-center justify-center relative group">
                  <div className="absolute inset-0 bg-red-500/10 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <span className="text-3xl sm:text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-white to-zinc-500 tracking-tight mb-2 relative z-10">
                    250k+
                  </span>
                  <span className="text-zinc-300 text-xs sm:text-sm font-semibold uppercase tracking-wide relative z-10">
                    Students Taught
                  </span>
                </div>
                {/* Stat 2 */}
                <div className="flex flex-col items-center justify-center relative group">
                  <div className="absolute inset-0 bg-orange-500/10 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <span className="text-3xl sm:text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-white to-zinc-500 tracking-tight mb-2 relative z-10">
                    20+
                  </span>
                  <span className="text-zinc-300 text-xs sm:text-sm font-semibold uppercase tracking-wide relative z-10">
                    Instructors
                  </span>
                </div>
                {/* Stat 3 */}
                <div className="flex flex-col items-center justify-center relative group">
                  <div className="absolute inset-0 bg-red-500/10 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <span className="text-3xl sm:text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-white to-zinc-500 tracking-tight mb-2 relative z-10">
                    623K+
                  </span>
                  <span className="text-zinc-300 text-xs sm:text-sm font-semibold uppercase tracking-wide relative z-10">
                    YouTube Subs
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================
            SECTION 2: OUR JOURNEY (Video)
           ========================================= */}
        <section className="w-full max-w-5xl mx-auto px-4 mb-32">
          <div className="text-center">
            <h3 className="text-orange-500 text-xs sm:text-sm font-semibold uppercase tracking-wide mb-4">
              Our Journey
            </h3>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6 tracking-tight leading-tight">
              This is not a platform built for selling courses.
              <br className="hidden md:block" />{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500">
                It is built to fix how people actually learn.
              </span>
            </h2>
            <div className="relative w-full aspect-video bg-zinc-900 rounded-2xl overflow-hidden border border-white/10 shadow-[0_0_100px_rgba(234,88,12,0.15)] group cursor-pointer mb-12 hover:border-orange-500/30 transition-all duration-300">
              <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 to-black"></div>
              <div className="absolute inset-0 flex items-center justify-center z-10">
                <div className="w-20 h-20 bg-red-600/90 rounded-full flex items-center justify-center pl-1 shadow-lg group-hover:scale-110 group-hover:bg-red-500 transition-all duration-300">
                  <Play className="w-8 h-8 text-white fill-white" />
                </div>
              </div>
              <div className="absolute bottom-6 left-6 flex gap-3 z-10">
                <div className="px-3 py-1 bg-yellow-500 text-black text-xs font-bold rounded shadow-lg rotate-[-2deg]">
                  Open Source ??
                </div>
                <div className="px-3 py-1 bg-white text-black text-xs font-bold rounded shadow-lg rotate-[3deg]">
                  Projects 💩
                </div>
              </div>
            </div>
            <Link href="/free-learning">
              <button className="px-8 py-3 rounded-md bg-zinc-800 text-white font-bold hover:bg-zinc-700 hover:text-orange-400 transition-colors border border-white/5 shadow-lg">
                Explore free learning
              </button>
            </Link>
          </div>
        </section>

        {/* =========================================
            SECTION 2.5: SPECIAL TOOLS (FREE TO USE)
           ========================================= */}
        <section className="w-full max-w-7xl mx-auto px-4 mb-32">
          {/* Header */}
          <div className="text-center mb-16">
            <span className="text-orange-500 text-xs sm:text-sm font-bold uppercase tracking-wide mb-2 block">
              Built for Practice, Not Just Watching
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white tracking-tight">
              Special Tools{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500">
                (Free to Use)
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Tool 1 */}
            <div className="group relative p-8 bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden hover:border-red-500/50 transition-all duration-300">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Swords className="w-24 h-24 text-red-500 rotate-12" />
              </div>
              <div className="relative z-10">
                <div className="w-14 h-14 bg-red-500/10 rounded-xl flex items-center justify-center mb-6 border border-red-500/20 group-hover:scale-110 transition-transform">
                  <Swords className="w-7 h-7 text-red-500" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">Practice Arena</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  Solve carefully curated DSA and problem-solving questions. Practice pattern-wise,
                  track progress, and build consistency that interviews demand.
                </p>
              </div>
            </div>

            {/* Tool 2 */}
            <div className="group relative p-8 bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden hover:border-orange-500/50 transition-all duration-300">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Timer className="w-24 h-24 text-orange-500 rotate-12" />
              </div>
              <div className="relative z-10">
                <div className="w-14 h-14 bg-orange-500/10 rounded-xl flex items-center justify-center mb-6 border border-orange-500/20 group-hover:scale-110 transition-transform">
                  <Timer className="w-7 h-7 text-orange-500" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">Time Arena</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  Built to maintain consistency, stay focused, help others, and win rewards. Solve
                  timed challenges, build discipline, and grow together as a community.
                </p>
              </div>
            </div>

            {/* Tool 3 */}
            <div className="group relative p-8 bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden hover:border-blue-500/50 transition-all duration-300">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Terminal className="w-24 h-24 text-blue-500 rotate-12" />
              </div>
              <div className="relative z-10">
                <div className="w-14 h-14 bg-blue-500/10 rounded-xl flex items-center justify-center mb-6 border border-blue-500/20 group-hover:scale-110 transition-transform">
                  <Terminal className="w-7 h-7 text-blue-500" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">Built-in Code Editor</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  Code directly in your browser with instant feedback. No setup, no distractions —
                  just logic, execution, and learning.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================
            SECTION 3: COURSES OFFERED
           ========================================= */}
        <section className="w-full max-w-7xl mx-auto px-4 mb-32">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-12 text-left tracking-tight">
            Courses Offered.
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {courses.map(course => (
              <div
                key={course.id}
                className="group flex flex-col bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden hover:border-red-500/50 hover:shadow-[0_0_20px_rgba(220,38,38,0.2)] transition-all duration-300"
              >
                {/* Image Placeholder */}
                <div
                  className={`h-40 w-full bg-gradient-to-br ${course.gradient} relative overflow-hidden`}
                >
                  <div className="absolute inset-0 bg-black/20" />
                  <div className="absolute top-3 right-3">
                    <span className="px-2 py-1 bg-white/90 text-black text-[10px] font-bold uppercase tracking-wide rounded">
                      {course.tags[1]}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="flex flex-col flex-grow p-5">
                  <h3 className="text-base sm:text-lg font-semibold text-white leading-tight mb-4 min-h-[2.5rem]">
                    {course.title}
                  </h3>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {course.tags.map((tag, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 bg-zinc-800 border border-zinc-700 text-zinc-400 text-[10px] font-semibold uppercase rounded-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex-grow" />

                  <div className="mt-4 pt-4 border-t border-zinc-800">
                    <div className="flex items-end gap-2 mb-4">
                      <span className="text-lg font-bold text-white">₹{course.price}</span>
                      <span className="text-sm text-zinc-500 line-through mb-1">
                        ₹{course.originalPrice}
                      </span>
                      <span className="ml-auto text-xs font-semibold text-green-400 bg-green-400/10 px-2 py-1 rounded">
                        {course.discount}
                      </span>
                    </div>

                    <button className="w-full py-2.5 bg-zinc-100 text-black text-sm font-bold uppercase tracking-wide rounded hover:bg-zinc-300 transition-colors">
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* =========================================
            SECTION 3.5: PREMIUM / PLUS FEATURES (GLIMPSE)
           ========================================= */}
        <section className="w-full max-w-7xl mx-auto px-4 mb-32">
          {/* Header */}
          <div className="flex flex-col md:flex-row items-end justify-between mb-12 gap-6">
            <div>
              <span className="text-yellow-500 text-xs sm:text-sm font-semibold uppercase tracking-wide mb-2 block">
                Premium Ecosystem
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white tracking-tight">
                Unlock{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">
                  Exclusive Services
                </span>
              </h2>
            </div>

            <Link href="/premium">
              <button className="px-6 py-3 border border-yellow-500/50 text-yellow-400 font-semibold uppercase tracking-wide rounded hover:bg-yellow-500/10 transition-colors flex items-center gap-2 group">
                Explore All Features{' '}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </Link>
          </div>

          {/* Feature Grid (Glimpse of "Group") */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {/* Card 1: Mock Interviews */}
            <div className="group bg-zinc-900 border border-zinc-800 hover:border-red-500/50 rounded-xl p-6 flex flex-col items-start transition-all duration-300 cursor-default">
              <div className="w-10 h-10 bg-red-900/20 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Target className="w-5 h-5 text-red-500" />
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-white mb-2">
                Mock Interviews
              </h3>
              <p className="text-zinc-400 text-sm leading-relaxed mb-4">
                Practice real interviews with experienced mentors and receive actionable feedback.
              </p>
            </div>

            {/* Card 2: Resume Reviews */}
            <div className="group bg-zinc-900 border border-zinc-800 hover:border-orange-500/50 rounded-xl p-6 flex flex-col items-start transition-all duration-300 cursor-default">
              <div className="w-10 h-10 bg-orange-900/20 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <FileText className="w-5 h-5 text-orange-500" />
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-white mb-2">Resume Review</h3>
              <p className="text-zinc-400 text-sm leading-relaxed mb-4">
                Get your resume reviewed by professionals who know what recruiters actually look
                for.
              </p>
            </div>

            {/* Card 3: Career Guidance */}
            <div className="group bg-zinc-900 border border-zinc-800 hover:border-yellow-500/50 rounded-xl p-6 flex flex-col items-start transition-all duration-300 cursor-default">
              <div className="w-10 h-10 bg-yellow-900/20 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Crown className="w-5 h-5 text-yellow-500" />
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-white mb-2">
                Career Guidance
              </h3>
              <p className="text-zinc-400 text-sm leading-relaxed mb-4">
                Regular mentorship sessions to help you plan, course-correct, and stay focused.
              </p>
            </div>

            {/* Card 4: Job Support */}
            <div className="group bg-zinc-900 border border-zinc-800 hover:border-blue-500/50 rounded-xl p-6 flex flex-col items-start transition-all duration-300 cursor-default">
              <div className="w-10 h-10 bg-blue-900/20 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Briefcase className="w-5 h-5 text-blue-500" />
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-white mb-2">Job Support</h3>
              <p className="text-zinc-400 text-sm leading-relaxed mb-4">
                Learn how to apply strategically, write cold emails, and approach referrals
                correctly.
              </p>
            </div>
          </div>
        </section>

        {/* =========================================
            SECTION 4: TOP COMPANIES
           ========================================= */}
        <section className="w-full border-t border-zinc-800 bg-black py-24">
          <div className="max-w-7xl mx-auto px-4">
            {/* Header */}
            <div className="text-center mb-16">
              <div className="inline-flex items-center justify-center p-3 bg-zinc-900 border border-zinc-800 rounded-full mb-6">
                <Building2 className="w-6 h-6 text-zinc-400" />
              </div>
              <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-white tracking-tight mb-4">
                Our graduates are making an impact at the world's leading technology companies.
              </h2>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Our graduates are making an impact at the world's leading technology companies.
              </p>
            </div>

            {/* Companies Grid with SVG Logos - Size: h-20 */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-8 md:gap-12 items-center justify-items-center">
              {companies.map((company, index) => (
                <div
                  key={index}
                  className="group relative flex items-center justify-center w-full h-20"
                >
                  <div className="relative w-full h-full transition-all duration-500 transform group-hover:scale-110">
                    <Image
                      src={company.url}
                      alt={`${company.name} logo`}
                      fill
                      className="object-contain grayscale opacity-50 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500"
                      unoptimized={!company.url.startsWith('/')} // Optimizes local, skips external if needed
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </AppShell>
  );
}
