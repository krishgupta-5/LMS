import AppShell from "@/components/ui/AppShell";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import Footer from "@/components/layout/Footer";
import Link from "next/link";

export const dynamic = 'force-dynamic';

export default function BabuaPlusPage() {
  // Reusable Dark Button Style
  const darkButtonStyle =
    "w-full bg-white/5 border border-white/10 text-white hover:bg-white/10 font-medium py-3 rounded-lg transition-all shadow-[0_0_20px_-10px_rgba(255,255,255,0.1)]";

  return (
    <AppShell>
      {/* BACKGROUND */}
      <div className="fixed top-0 left-0 right-0 h-full bg-[#02040a] -z-50" />
      <div className="fixed top-[-20%] right-0 h-[600px] w-[800px] bg-yellow-600/10 blur-[150px] -z-40 pointer-events-none" />
      <div className="fixed bottom-0 left-0 h-[500px] w-[500px] bg-amber-600/5 blur-[150px] -z-40 pointer-events-none" />

      <Container className="pt-2 sm:pt-4 pb-20">
        {/* HERO */}
        <div className="flex flex-col items-center text-center gap-8 mb-24">
          <div className="inline-flex items-center gap-2 rounded-full border border-yellow-500/20 bg-yellow-900/10 px-4 py-1.5 text-xs font-bold text-yellow-400 uppercase tracking-widest">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-yellow-500"></span>
            </span>
            Career Support Program
          </div>

          {/* --- FIXED SECTION STARTS HERE --- */}
          {/* Changed leading-[0.9] to leading-none for better spacing */}
          <h1 className="text-5xl sm:text-7xl md:text-8xl font-black text-white leading-none tracking-tighter uppercase">
            BABUA <br />
            {/* Added 'inline-block', 'pr-4', 'pb-2' to prevent S cutting */}
            <span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-amber-500 pr-4 pb-2">
              PLUS
            </span>
          </h1>
          {/* --- FIXED SECTION ENDS HERE --- */}

          <p className="text-xl text-gray-400 leading-relaxed max-w-2xl mx-auto">
            Practical guidance for students and early professionals. Get help
            with interviews, resumes, job applications, and career clarity —
            only when you need it.
          </p>
        </div>

        {/* GRID */}
        <div className="grid gap-6 lg:grid-cols-2 max-w-6xl mx-auto mb-24">
          {/* 1. MOCK INTERVIEWS */}
          <Card className="p-8 border-white/10 bg-[#0A0A0A] hover:border-yellow-500/30 transition-all group relative overflow-hidden">
            <div className="absolute top-0 right-0 p-32 bg-yellow-600/5 blur-[80px] group-hover:bg-yellow-600/10 transition-colors pointer-events-none"></div>
            <div className="relative z-10 h-full flex flex-col">
              <div className="h-12 w-12 rounded-lg bg-yellow-500/10 flex items-center justify-center text-2xl mb-6">
                🎯
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">
                Mock Interviews
              </h3>
              <p className="text-gray-400 mb-6 flex-1">
                Practice real interviews in a safe, low-pressure environment.
                Get clear feedback on problem-solving, communication, and
                approach so you feel confident in actual interviews.
              </p>
              <div className="flex items-center justify-between mt-auto border-t border-white/5 pt-6 gap-4">
                <span className="text-2xl font-bold text-white whitespace-nowrap">
                  ₹99
                  <span className="text-sm text-gray-500 font-normal">
                    {" "}
                    / session
                  </span>
                </span>
                {/* Linked to Booking Page */}
                <Link href="/plus/book/mock-interview" className="w-full">
                  <button className={darkButtonStyle}>Book Now</button>
                </Link>
              </div>
            </div>
          </Card>

          {/* 2. RESUME REVIEW */}
          <Card className="p-8 border-white/10 bg-[#0A0A0A] hover:border-amber-500/30 transition-all group relative overflow-hidden">
            <div className="absolute top-0 right-0 p-32 bg-amber-600/5 blur-[80px] group-hover:bg-amber-600/10 transition-colors pointer-events-none"></div>
            <div className="relative z-10 h-full flex flex-col">
              <div className="h-12 w-12 rounded-lg bg-amber-500/10 flex items-center justify-center text-2xl mb-6">
                📝
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">
                Resume & Project Review
              </h3>
              <p className="text-gray-400 mb-6 flex-1">
                Not sure why you’re not getting callbacks? We review your resume
                and projects line-by-line and explain what recruiters expect and
                what you should improve.
              </p>
              <div className="flex items-center justify-between mt-auto border-t border-white/5 pt-6 gap-4">
                <span className="text-2xl font-bold text-white whitespace-nowrap">
                  ₹99
                  <span className="text-sm text-gray-500 font-normal">
                    {" "}
                    / review
                  </span>
                </span>
                {/* Linked to Booking Page */}
                <Link href="/plus/book/resume-review" className="w-full">
                  <button className={darkButtonStyle}>Book Now</button>
                </Link>
              </div>
            </div>
          </Card>

          {/* 3. WEEKLY GUIDANCE (Featured) */}
          <Card className="lg:col-span-2 p-0 border-yellow-500/20 bg-gradient-to-br from-yellow-900/10 to-black relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-yellow-500 to-orange-500"></div>

            <div className="p-8 md:p-12 flex flex-col md:flex-row gap-8 items-center relative z-10">
              <div className="flex-1">
                <div className="inline-flex items-center gap-2 mb-4 rounded bg-yellow-500/10 border border-yellow-500/20 px-3 py-1 text-xs font-bold text-yellow-400 uppercase tracking-widest">
                  Most Helpful
                </div>
                <h3 className="text-3xl md:text-4xl font-black text-white mb-4">
                  Weekly Career Guidance
                </h3>
                <p className="text-lg text-gray-300 mb-8">
                  Ongoing support for students who feel stuck or confused. Get
                  clarity on what to study, how to apply, and how to grow — one
                  step at a time.
                </p>

                <div className="grid sm:grid-cols-2 gap-4 mb-8">
                  {[
                    "Weekly live guidance & doubt-solving sessions",
                    "Clear career roadmap for students & freshers",
                    "Private community for accountability & support",
                    "Resume, interview & job-apply help every week",
                  ].map((item, i) => (
                    <div key={i} className="flex gap-3 text-sm text-gray-300">
                      <span className="text-yellow-500 font-bold">✓</span>{" "}
                      {item}
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-6">
                  {/* Linked to Booking Page */}
                  <Link href="/plus/book/weekly-guidance">
                    <Button
                      size="lg"
                      className="bg-yellow-500 text-black hover:bg-yellow-400 border-0 font-bold h-12 px-8"
                    >
                      Subscribe Now
                    </Button>
                  </Link>
                  <span className="text-lg font-bold text-white">
                    ₹299{" "}
                    <span className="text-sm font-normal text-gray-500">
                      / month • Cancel anytime
                    </span>
                  </span>
                </div>
              </div>

              <div className="hidden md:flex w-1/3 aspect-square rounded-2xl bg-black/50 border border-white/10 items-center justify-center relative">
                <div className="absolute inset-0 bg-yellow-500/5 blur-3xl"></div>
                <div className="text-center relative z-10">
                  <div className="text-6xl mb-4">👑</div>
                  <div className="text-2xl font-bold text-white uppercase tracking-widest">
                    Babua
                  </div>
                  <div className="text-xs text-yellow-500 font-bold uppercase tracking-[0.3em]">
                    Guidance
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* 4. LIVE JOB APPLY */}
          <Card className="p-8 border-white/10 bg-[#0A0A0A] hover:border-green-500/30 transition-all group relative overflow-hidden">
            <div className="absolute top-0 right-0 p-32 bg-green-600/5 blur-[80px] group-hover:bg-green-600/10 transition-colors pointer-events-none"></div>
            <div className="relative z-10 h-full flex flex-col">
              <div className="h-12 w-12 rounded-lg bg-green-500/10 flex items-center justify-center text-2xl mb-6">
                💼
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">
                Live Job Apply Sessions
              </h3>
              <p className="text-gray-400 mb-6 flex-1">
                Watch real job applications being done live. Learn how to write
                cover letters, cold DMs, and follow-ups that actually get
                replies.
              </p>
              <div className="flex items-center justify-between mt-auto border-t border-white/5 pt-6 gap-4">
                <span className="text-2xl font-bold text-white whitespace-nowrap">
                  ₹199
                  <span className="text-sm text-gray-500 font-normal">
                    {" "}
                    / session
                  </span>
                </span>
                {/* Linked to Booking Page */}
                <Link href="/plus/book/live-job-apply" className="w-full">
                  <button className={darkButtonStyle}>Book Now</button>
                </Link>
              </div>
            </div>
          </Card>

          {/* 5. HACKATHONS */}
          <Card className="p-8 border-white/10 bg-[#0A0A0A] hover:border-red-500/30 transition-all group relative overflow-hidden">
            <div className="absolute top-0 right-0 p-32 bg-red-600/5 blur-[80px] group-hover:bg-red-600/10 transition-colors pointer-events-none"></div>
            <div className="relative z-10 h-full flex flex-col">
              <div className="h-12 w-12 rounded-lg bg-red-500/10 flex items-center justify-center text-2xl mb-6">
                🏆
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">
                Sponsored Hackathons
              </h3>
              <p className="text-gray-400 mb-6 flex-1">
                Build real projects, collaborate with peers, and get noticed.
                Hackathons help you learn faster and stand out beyond just
                resumes.
              </p>

              <div className="mt-auto border-t border-white/5 pt-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm text-gray-400 font-bold uppercase tracking-wider">
                    Entry Fee
                  </span>
                  <span className="text-2xl font-bold text-white">₹59</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <div className="text-left">
                    <p className="text-xs text-red-400 font-bold uppercase tracking-widest mb-1">
                      Total Prize Pool
                    </p>
                    <p className="text-2xl sm:text-3xl font-black text-white leading-none">
                      ₹1,00,000+
                    </p>
                  </div>
                  <div className="w-32 sm:w-40">
                    {/* Redirects to BPL page, NOT booking page */}
                    <Link href="/bpl">
                      <button className={darkButtonStyle}>View BPL</button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <p className="text-center text-sm text-gray-500 max-w-xl mx-auto">
          Babua Plus is built to make career guidance accessible. Pay only when
          you need help — no pressure, no false promises.
        </p>
      </Container>

      <Footer />
    </AppShell>
  );
}
