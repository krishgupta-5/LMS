import AppShell from "@/components/ui/AppShell";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import Image from "next/image";

export default function LandingPage() {
  return (
    <AppShell>
      <Container className="pt-10 sm:pt-20">
        {/* --- HERO SECTION --- */}
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div className="flex flex-col items-start text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/5 bg-white/5 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur-xl">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              Trusted by 1.5M+ Developers
            </div>

            <h1 className="mt-8 text-5xl font-bold tracking-tight text-white sm:text-7xl leading-[1.1]">
              Consistency{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-white/60">
                and Community
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">
              Content is everywhere. We provide what is rare: <span className="text-white font-medium">"An Unmatched Learning Experience"</span> with peer learning, code reviews, and alum network.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <a href="/courses">
                <Button size="md" className="h-12 px-8 text-base shadow-[0_0_20px_-5px_rgba(249,115,22,0.4)] hover:shadow-[0_0_25px_-5px_rgba(249,115,22,0.6)] transition-shadow">
                  Start Learning ↗
                </Button>
              </a>
              <a href="#features">
                <Button variant="secondary" size="md" className="h-12 px-8 text-base border-white/10 bg-white/5 hover:bg-white/10 backdrop-blur-md">
                  Explore Features
                </Button>
              </a>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[500px] lg:max-w-none">
            <div className="absolute inset-0 top-10 bg-blue-500/20 blur-[80px] rounded-full" />
            <div className="relative aspect-square w-full overflow-hidden">
               {/* Replace with your instructor image */}
               <Image
                src="/anuj-clone.png" 
                alt="Instructor"
                fill
                className="object-contain drop-shadow-2xl"
                priority
              />
            </div>
          </div>
        </div>

        {/* --- TRENDING SECTION --- */}
        <div className="mt-32">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-white">Trending</h2>
            <p className="mt-2 text-muted-foreground">
              Latest and most Impactful Course that <span className="text-white font-medium">Combine Fresh Insights</span> with real-world application.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Main Trending Course Card */}
            <Card className="group relative overflow-hidden p-0 lg:col-span-2 border-primary/20 bg-gradient-to-br from-white/5 to-white/0">
              <div className="absolute inset-0 bg-primary/5 opacity-0 transition-opacity group-hover:opacity-100" />
              <div className="flex h-full flex-col p-8 sm:flex-row sm:items-center sm:gap-8">
                <div className="flex-1">
                  <div className="inline-flex items-center rounded-md border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                    BESTSELLER
                  </div>
                  <h3 className="mt-4 text-2xl font-bold text-white">DSA Pattern – The Visual Guide</h3>
                  <p className="mt-2 text-muted-foreground">
                    Master 30+ patterns like Sliding Window and Two Pointers. Stop memorizing code and start recognizing patterns.
                  </p>
                  <div className="mt-6 flex items-center gap-4">
                    <a href="/courses/dsa">
                      <Button className="shadow-lg shadow-primary/20">View Course</Button>
                    </a>
                    <span className="text-sm text-muted-foreground">30 Modules • 120+ Lessons</span>
                  </div>
                </div>
                {/* Visual Graphic Placeholder */}
                <div className="mt-6 h-40 w-full shrink-0 overflow-hidden rounded-xl border border-white/10 bg-black/40 sm:mt-0 sm:h-full sm:w-64 relative">
                   <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-purple-500/20" />
                   <div className="absolute inset-0 flex items-center justify-center text-4xl font-bold text-white/10">DSA</div>
                </div>
              </div>
            </Card>

            {/* Coming Soon / Secondary Card */}
            <Card className="flex flex-col justify-center p-8 border-white/5 bg-white/5">
              <h3 className="text-xl font-bold text-white">System Design</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Learn how to scale applications from 0 to 1 Million users.
              </p>
              <div className="mt-auto pt-6">
                <Button variant="secondary" fullWidth={false} className="w-full opacity-50 cursor-not-allowed">
                  Coming Soon
                </Button>
              </div>
            </Card>
          </div>
        </div>

        {/* --- FEATURES / REVENUE MODELS SECTION --- */}
        <div id="features" className="mt-32 mb-20">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">Everything you need to crack it</h2>
            <p className="mt-4 text-muted-foreground">
              Beyond just video tutorials. A complete ecosystem for your career.
            </p>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Mock Interview Sessions",
                desc: "Practice with real industry engineers from top tech companies.",
                icon: (
                  <svg className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                )
              },
              {
                title: "Resume & Project Review",
                desc: "Get actionable feedback on your portfolio to stand out.",
                icon: (
                  <svg className="h-6 w-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                )
              },
              {
                title: "Live Job Apply",
                desc: "Learn how to write cold DMs and cover letters that actually get replies.",
                icon: (
                  <svg className="h-6 w-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                )
              },
              {
                title: "Weekly Guidance",
                desc: "Live sessions with Bhaiya, FAANG Mentors, and Community support.",
                icon: (
                  <svg className="h-6 w-6 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" /></svg>
                )
              },
              {
                title: "Sponsored Hackathons",
                desc: "Participate in company-sponsored challenges to win prizes and referrals.",
                icon: (
                  <svg className="h-6 w-6 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                )
              },
              {
                title: "Community Access",
                desc: "Join a network of 5,000+ builders learning daily.",
                icon: (
                  <svg className="h-6 w-6 text-pink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                )
              },
            ].map((feature, i) => (
              <Card key={i} className="group p-6 border-white/5 bg-white/5 hover:bg-white/10 hover:border-primary/20 transition-all">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-background/50 text-foreground group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-white">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {feature.desc}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </Container>

      {/* --- FOOTER (100xDevs Style) --- */}
      <footer className="relative border-t border-white/5 bg-[#02040a] pt-16 pb-8 overflow-hidden">
        <Container className="relative z-10">
          <div className="flex flex-col items-center justify-between gap-10 md:flex-row md:items-start">
            
            {/* Left: Logo */}
            <div className="flex flex-col gap-2 text-center md:text-left">
              <span className="text-2xl font-bold text-white">
                Babua<span className="text-red-500">LMS</span>
              </span>
            </div>

            {/* Center: Legal Links */}
            <div className="flex flex-col items-center gap-3 text-sm font-medium text-muted-foreground md:items-start">
              <a href="#" className="hover:text-white transition-colors">Terms & Conditions</a>
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Refund & Cancellation</a>
            </div>
            
            {/* Right: Socials & Copyright */}
            <div className="flex flex-col items-center gap-6 md:items-end">
              <div className="flex gap-4">
                {/* YouTube */}
                <a href="#" className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 border border-white/10 text-white hover:bg-white/10 hover:border-primary/50 transition-all">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                </a>
                {/* Twitter */}
                <a href="#" className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 border border-white/10 text-white hover:bg-white/10 hover:border-primary/50 transition-all">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                </a>
                {/* Instagram */}
                <a href="#" className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 border border-white/10 text-white hover:bg-white/10 hover:border-primary/50 transition-all">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>
                </a>
                {/* LinkedIn */}
                <a href="#" className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 border border-white/10 text-white hover:bg-white/10 hover:border-primary/50 transition-all">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                </a>
              </div>
              <p className="text-xs text-muted-foreground">
                © {new Date().getFullYear()} Babua LMS. All rights reserved.
              </p>
            </div>
          </div>
        </Container>

        {/* Large Faded Background Text */}
        <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/4 select-none opacity-[0.03]">
          <span className="whitespace-nowrap text-[12rem] font-black leading-none text-white sm:text-[16rem] md:text-[20rem]">
            BABUA
          </span>
        </div>
      </footer>
    </AppShell>
  );
}