import React from 'react';
import AppShell from '@/components/ui/AppShell';
import Container from '@/components/ui/Container';
import CourseDetailActions from '@/components/course/CourseDetailActions';
import CourseAccordion from '@/components/course/CourseAccordion';
import CertificateCard from '@/components/course/CertificateCard';
import FAQAccordion from '@/components/course/FAQAccordion';
import Footer from '@/components/layout/Footer';
import MarkdownRenderer from '@/components/ui/MarkdownRenderer';
import { getCourseById } from '@/services/courses.service';
import { listPublishedLessonsByCourseId } from '@/services/lessons.service';
import { listPublishedModulesByCourseId } from '@/services/modules.service';
import Image from 'next/image';
import Link from 'next/link';
import {
  Terminal,
  CheckCircle2,
  Trophy,
  Award,
  Linkedin,
  Twitter,
  FileText,
  Github,
  MessageCircle,
  Zap,
  Code2,
  BrainCircuit,
  ArrowRight,
  Laptop,
  Swords,
  Youtube,
  Instagram,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

// --- CONSTANTS ---
const DSA_PREREQUISITES = [
  'One programming language (Java, C++, or Python)',
  'Time and space complexity knowledge',
  'Onboarding sheet completion',
];

const DSA_RESOURCES = [
  {
    title: 'Git Repo',
    type: 'github',
    link: 'https://github.com/team-codebug/babua-dsa-patterns-course',
    desc: 'Access project repositories.',
  },
  {
    title: 'Onboarding Sheet',
    type: 'notes',
    link: 'https://github.com/team-codebug/babua-dsa-patterns-course/blob/main/ONBOARDING.md',
    desc: 'Solve the Questions.',
  },
  {
    title: 'DSA Sheet',
    type: 'coding',
    link: '/practice',
    desc: 'Practice DSA problems and patterns.',
  },
];

// --- HELPERS ---

// 1. Parse "MM:SS" or "HH:MM:SS" to total seconds
function parseDurationToSeconds(durationStr?: string) {
  if (!durationStr) return 0;
  const parts = durationStr.split(':').map(Number);
  if (parts.length === 2) return parts[0] * 60 + parts[1]; // MM:SS
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2]; // HH:MM:SS
  return 0;
}

// 2. Format total seconds to "10h 30m"
function formatTotalDuration(totalSeconds: number) {
  if (!totalSeconds) return '0m';

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}

function getYouTubeEmbedUrl(url: string) {
  if (!url) return '';
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  const videoId = match && match[2].length === 11 ? match[2] : null;
  return videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=0&rel=0` : url;
}

const sanitizeData = (data: any) => {
  if (!data) return null;
  const { createdAt, updatedAt, ...rest } = data;
  return {
    ...rest,
    createdAt: createdAt?.toDate
      ? createdAt.toDate().toISOString()
      : createdAt?.seconds
        ? new Date(createdAt.seconds * 1000).toISOString()
        : null,
    updatedAt: updatedAt?.toDate
      ? updatedAt.toDate().toISOString()
      : updatedAt?.seconds
        ? new Date(updatedAt.seconds * 1000).toISOString()
        : null,
  };
};

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;

  let course: any = null;
  let modules: any[] = [];
  let lessons: any[] = [];

  try {
    const [fetchedCourse, fetchedModules, fetchedLessons] = await Promise.all([
      getCourseById(courseId),
      listPublishedModulesByCourseId(courseId),
      listPublishedLessonsByCourseId(courseId),
    ]);

    course = sanitizeData(fetchedCourse);
    modules = fetchedModules.map(sanitizeData);
    lessons = fetchedLessons.map(sanitizeData);
  } catch (error) {
    console.error('Error fetching course data:', error);
    console.error('Using Mock Data');
    course = {
      title: 'Mastering DSA Patterns',
      description:
        'Crack top-tier tech interviews by mastering the 15+ underlying patterns behind 99% of DSA problems.',
      thumbnailUrl: '/course-placeholder.jpeg',
      language: 'Hinglish',
      launchVideoUrl: 'https://www.youtube.com/watch?v=zvK49innOZY',
    };
    modules = [{ id: '1', title: 'Arrays & Hashing' }];
    lessons = Array(45).fill({});
  }

  if (!course) return <div className="p-20 text-center text-zinc-400">Course not found.</div>;

  const displayPrerequisites =
    course.prerequisites && course.prerequisites.length > 0
      ? course.prerequisites
      : DSA_PREREQUISITES;

  const displayResources =
    course.resources && course.resources.length > 0 ? course.resources : DSA_RESOURCES;

  let firstLessonId: string | null = null;
  if (lessons.length > 0 && modules.length > 0) {
    // Sort lessons by module order first, then lesson order within each module
    const moduleOrderMap = new Map(modules.map((m: any) => [m.id, m.order ?? 999]));
    const sortedLessons = [...lessons].sort((a: any, b: any) => {
      const modOrderA = moduleOrderMap.get(a.moduleId ?? '') ?? 999;
      const modOrderB = moduleOrderMap.get(b.moduleId ?? '') ?? 999;
      if (modOrderA !== modOrderB) return modOrderA - modOrderB;
      return (a.order ?? 0) - (b.order ?? 0);
    });
    firstLessonId = sortedLessons[0].id;
  }

  // ✅ CALCULATE TOTAL DURATION
  const totalSeconds = lessons.reduce(
    (acc, curr) => acc + parseDurationToSeconds(curr.duration),
    0
  );
  const durationString = formatTotalDuration(totalSeconds);

  const embedUrl = getYouTubeEmbedUrl(
    course.launchVideoUrl || 'https://www.youtube.com/watch?v=zvK49innOZY'
  );

  return (
    <AppShell>
      {/* PURE BLACK BACKGROUND */}
      <div className="fixed inset-0 bg-black -z-50" />

      <Container className="pt-8 sm:pt-12 pb-20 relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col gap-20">
          {/* HERO SECTION */}
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="flex flex-col gap-6 order-2 lg:order-1">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 w-fit px-4 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs font-bold uppercase tracking-widest shadow-lg">
                <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
                Cohort Enrolling
              </div>

              {/* Title */}
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-white uppercase leading-[0.9]">
                {course.title} <span className="text-red-600">COHORT</span>
              </h1>

              <div className="text-lg text-zinc-400 font-medium leading-relaxed max-w-xl">
                <MarkdownRenderer content={course.description || ''} />
              </div>

              {/* Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 mt-4">
                <div className="flex-1 max-w-xs">
                  <CourseDetailActions courseId={courseId} firstLessonId={firstLessonId} />
                </div>
                <Link
                  href="#syllabus"
                  className="flex-1 max-w-xs h-12 flex items-center justify-center rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-white font-semibold uppercase tracking-wide text-sm transition-all shadow-lg hover:shadow-red-900/10"
                >
                  View Syllabus
                </Link>
              </div>

              {/* Stats */}
              <div className="flex flex-wrap gap-8 pt-6 border-t border-zinc-800 mt-4">
                <div>
                  {/* ✅ DISPLAY CALCULATED DURATION */}
                  <div className="text-3xl font-black text-white italic">{durationString}</div>
                  <div className="text-xs text-zinc-500 font-bold uppercase tracking-wider">
                    Total Duration
                  </div>
                </div>
                <div>
                  <div className="text-3xl font-black text-white italic">{modules.length}</div>
                  <div className="text-xs text-zinc-500 font-bold uppercase tracking-wider">
                    Modules
                  </div>
                </div>
                <div>
                  <div className="text-3xl font-black text-white italic">{lessons.length}</div>
                  <div className="text-xs text-zinc-500 font-bold uppercase tracking-wider">
                    Lessons
                  </div>
                </div>
              </div>
            </div>

            {/* Video Area */}
            <div className="order-1 lg:order-2 relative rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900 shadow-2xl aspect-video group">
              <iframe
                className="w-full h-full absolute inset-0"
                src={embedUrl}
                title="Course Trailer"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
              <div className="absolute inset-0 border-2 border-white/5 rounded-2xl pointer-events-none group-hover:border-red-600/20 transition-colors duration-500"></div>
            </div>
          </div>

          {/* WHAT YOU'LL MASTER */}
          <div className="border-t border-zinc-800 pt-16">
            <h2 className="text-3xl md:text-4xl font-black text-white mb-10 tracking-tight uppercase">
              What you'll <span className="text-red-600">Master</span>
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Use course outcomes if available, else static placeholder or empty */}
              {(course.learningOutcomes && course.learningOutcomes.length > 0
                ? course.learningOutcomes
                : [
                  'Sliding Window & Two Pointers',
                  'Fast & Slow Pointers (Cycle Detection)',
                  'Merge Intervals & Cyclic Sort',
                  'Tree BFS & DFS Patterns',
                  "Two Heaps & Top 'K' Elements",
                  'Dynamic Programming (0/1 Knapsack)',
                ]
              ).map((item: string, i: number) => (
                <div
                  key={i}
                  className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-red-900/30 hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center mb-4">
                    <BrainCircuit className="w-6 h-6 text-red-600" />
                  </div>
                  <h3 className="text-lg font-bold text-zinc-200 leading-tight">
                    <MarkdownRenderer content={item} />
                  </h3>
                </div>
              ))}
            </div>
          </div>

          {/* PREREQUISITES */}
          <div className="border-t border-zinc-800 pt-16">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-zinc-800 rounded-lg">
                <Zap className="w-6 h-6 text-yellow-500 fill-current" />
              </div>
              <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight uppercase">
                Prerequisites
              </h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {displayPrerequisites.map((item: string, i: number) => (
                <div
                  key={i}
                  className="flex items-center gap-4 p-5 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-colors group"
                >
                  <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                  </div>
                  <span className="text-sm text-zinc-300 font-medium leading-relaxed group-hover:text-white transition-colors">
                    <MarkdownRenderer content={item} />
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* RESOURCES */}
          <div className="border-t border-zinc-800 pt-16">
            <h2 className="text-3xl md:text-4xl font-black text-white mb-4 tracking-tight uppercase">
              Course <span className="text-red-600">Resources</span>
            </h2>
            <p className="text-zinc-400 max-w-2xl mb-10 text-lg">
              Everything you need to succeed in this cohort.
            </p>

            <div className="grid sm:grid-cols-3 gap-6">
              {displayResources.map((res: any, i: number) => (
                <Link href={res.link || '#'} key={i} target="_blank" className="group h-full">
                  <div className="h-full p-8 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-red-900/30 hover:bg-zinc-800 transition-all duration-300 flex flex-col items-center text-center group-hover:-translate-y-2 shadow-lg">
                    <div
                      className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 bg-zinc-800 group-hover:scale-110 transition-transform duration-300 border border-zinc-700`}
                    >
                      {res.type === 'github' ? (
                        <Github className="w-8 h-8 text-white" />
                      ) : res.type === 'notes' ? (
                        <FileText className="w-8 h-8 text-red-400" />
                      ) : res.type === 'coding' ? (
                        <Code2 className="w-8 h-8 text-red-600" />
                      ) : (
                        <MessageCircle className="w-8 h-8 text-[#5865F2]" />
                      )}
                    </div>
                    <h4 className="text-xl font-bold text-white mb-2 uppercase tracking-tight">
                      {res.title}
                    </h4>
                    <p className="text-sm text-zinc-400 mb-6 font-medium">{res.desc}</p>
                    <span className="text-xs font-bold text-red-600 mt-auto uppercase tracking-widest flex items-center gap-2 group-hover:gap-3 transition-all">
                      Access Now <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* INSTRUCTORS - FIXED IMAGE VISIBILITY */}
          <div className="border-t border-zinc-800 pt-16">
            <h2 className="text-3xl md:text-4xl font-black text-white mb-10 tracking-tight uppercase">
              Meet your <span className="text-red-600">Instructor</span>
            </h2>

            <div className="group relative w-full rounded-3xl overflow-hidden bg-zinc-900 border border-zinc-800 hover:border-red-600/30 transition-all duration-500 shadow-2xl">
              {/* Background Gradient */}
              <div className="absolute top-0 right-0 -mt-20 -mr-20 w-80 h-80 bg-red-600/10 rounded-full blur-3xl group-hover:bg-red-600/20 transition-all duration-700"></div>

              <div className="flex flex-col md:flex-row relative z-10">
                {/* ✅ FIX: Added md:min-h-[500px] so the container always has height on desktop. 
                         Changed object-top to object-center for safer crop.
                       */}
                <div className="md:w-2/5 relative h-40 md:h-auto md:min-h-[220px] overflow-hidden bg-zinc-800">
                  <Image
                    src="/mentor.png"
                    alt="CTO Bhaiya - Anuj Kumar"
                    fill
                    className="object-cover object-center group-hover:scale-105 transition-transform duration-700 grayscale group-hover:grayscale-0"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-transparent to-transparent md:hidden" />
                </div>

                {/* Content Section */}
                <div className="p-3 md:p-4 flex flex-col justify-center flex-1">
                  <div className="mb-3">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="px-3 py-1 rounded-full bg-red-500/10 text-red-500 text-[10px] font-bold uppercase tracking-widest border border-red-500/20">
                        Lead Instructor
                      </span>
                      <span className="h-1 w-1 rounded-full bg-zinc-700"></span>
                      <span className="text-xs text-zinc-400 font-medium">
                        Ex-CTO, Engineering Leader
                      </span>
                    </div>

                    <h3 className="text-3xl sm:text-4xl font-black text-white uppercase italic tracking-tighter mb-3">
                      CTO Bhaiya
                    </h3>

                    <p className="text-zinc-400 leading-relaxed text-base sm:text-lg max-w-lg mb-3">
                      "I focus on real interview problem-solving, not just theory. My goal is to
                      bridge the gap between college and industry expectations."
                    </p>

                    {/* Instructor Stats */}
                    <div className="grid sm:grid-cols-2 gap-4 mb-3">
                      {[
                        { title: 'NIT Surathkal', sub: 'B.Tech Alumni', icon: '🎓' },
                        { title: 'Ex-CTO', sub: 'Engineering Leader', icon: '🧠' },
                        { title: 'CEO', sub: 'NextGen CTO', icon: '🚀' },
                        { title: 'Experience', sub: 'Adobe, Intuit, Monet', icon: '💼' },
                        { title: 'YouTube', sub: 'CTO Bhaiya', icon: '📺' },
                      ].map((stat, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-3 p-3 rounded-xl border border-zinc-800 bg-zinc-900/50"
                        >
                          <div className="text-2xl">{stat.icon}</div>
                          <div>
                            <div className="text-base font-bold text-white">{stat.title}</div>
                            <div className="text-xs text-zinc-500 uppercase font-bold tracking-wider mt-0.5">
                              {stat.sub}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Social Links */}
                  <div className="flex flex-wrap gap-4 mt-auto">
                    <Link
                      href="https://www.linkedin.com/in/anuj-kumar-a-k-a-cto-bhaiya-on-youtube-9a188968/"
                      target="_blank"
                      className="flex items-center gap-2 px-5 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white hover:border-[#0077b5] hover:bg-[#0077b5]/10 transition-all duration-300 group/link"
                    >
                      <Linkedin className="w-5 h-5 group-hover/link:text-[#0077b5] transition-colors" />
                      <span className="font-semibold text-sm">LinkedIn</span>
                    </Link>

                    <Link
                      href="https://www.instagram.com/cto_bhaiya_/"
                      target="_blank"
                      className="flex items-center gap-2 px-5 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white hover:border-[#E1306C] hover:bg-[#E1306C]/10 transition-all duration-300 group/link"
                    >
                      <Instagram className="w-5 h-5 group-hover/link:text-[#E1306C] transition-colors" />
                      <span className="font-semibold text-sm">Instagram</span>
                    </Link>

                    <Link
                      href="https://www.youtube.com/@CodingwithCTOBhaiya"
                      target="_blank"
                      className="flex items-center gap-2 px-5 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white hover:border-[#FF0000] hover:bg-[#FF0000]/10 transition-all duration-300 group/link"
                    >
                      <Youtube className="w-5 h-5 group-hover/link:text-[#FF0000] transition-colors" />
                      <span className="font-semibold text-sm">YouTube</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CERTIFICATE */}
          <div className="border-t border-zinc-800 pt-16">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl md:text-4xl font-black text-white mb-6 tracking-tight uppercase">
                  Get <span className="text-red-600">Certified</span>
                </h2>
                <p className="text-zinc-300 text-lg mb-8 leading-relaxed">
                  Certification awarded upon successful Course Completion and Final Evaluation. Add
                  value to your resume with verified skills.
                </p>

                <div className="flex gap-6">
                  <div className="flex items-center gap-3 text-sm text-white font-bold">
                    <div className="p-2 rounded-lg bg-red-600/10">
                      <Award className="w-5 h-5 text-red-500" />
                    </div>
                    Official Certificate
                  </div>
                  <div className="flex items-center gap-3 text-sm text-white font-bold">
                    <div className="p-2 rounded-lg bg-red-600/10">
                      <CheckCircle2 className="w-5 h-5 text-red-500" />
                    </div>
                    Verifiable ID
                  </div>
                </div>
              </div>

              <CertificateCard />
            </div>
          </div>

          {/* CURRICULUM */}
          <div id="syllabus" className="border-t border-zinc-800 pt-16 flex flex-col gap-10">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight uppercase">
                  Course <span className="text-red-600">Phases</span>
                </h2>
                <p className="text-zinc-400 mt-2 font-medium">
                  Breakdown of every module and lesson
                </p>
              </div>
            </div>
            <div>
              <CourseAccordion modules={modules} lessons={lessons} />
            </div>
          </div>

          {/* FAQ */}
          <div className="border-t border-zinc-800 pt-16 pb-10">
            <div className="text-center mb-10">
              <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight uppercase">
                Frequently Asked <span className="text-red-500">Questions</span>
              </h2>
            </div>
            <div className="max-w-3xl mx-auto">
              {/* Use dynamic FAQs if available, otherwise show component */}
              {course.faq && course.faq.length > 0 ? (
                <div className="space-y-4">
                  {course.faq.map((f: any, i: number) => (
                    <div key={i} className="p-4 rounded-xl border border-zinc-800 bg-zinc-900">
                      <h3 className="font-bold text-white mb-2">{f.question}</h3>
                      <div className="text-sm text-zinc-400">
                        <MarkdownRenderer content={f.answer || ''} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <FAQAccordion />
              )}
            </div>
          </div>
        </div>
      </Container>
      <Footer />
    </AppShell>
  );
}
