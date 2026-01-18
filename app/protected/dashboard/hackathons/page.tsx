'use client';

import { useAuthGuard } from '@/lib/useAuthGuard';
import AppShell from '@/components/ui/AppShell';
import { Heart } from 'lucide-react';

export default function HackathonsPage() {
  const user = useAuthGuard();

  if (!user) return null;

  return (
    <AppShell>
      <div className="fixed inset-0 bg-[#02040a] -z-50" />
      <div className="fixed inset-0 -z-40 pointer-events-none overflow-hidden flex justify-center items-center">
        <div className="absolute top-[-10%] w-[70vw] h-[70vh] bg-blue-700/10 blur-[130px] rounded-full animate-pulse" />
        <div
          className="absolute top-[5%] w-[50vw] h-[50vh] bg-indigo-600/10 blur-[100px] rounded-full animate-pulse"
          style={{ animationDelay: '1.5s' }}
        />
      </div>

      <div className="flex min-h-screen font-sans text-gray-100">
        <aside className="hidden md:flex flex-col w-64 bg-[#02040a]/80 backdrop-blur-md border-r border-blue-500/10 fixed h-full z-30">
          <div className="p-6 pt-8 pb-6">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
                  />
                </svg>
              </div>
              <h1 className="text-xl font-bold text-white">Hackathons</h1>
            </div>
          </div>
        </aside>

        <main className="flex-1 md:ml-64 p-4 sm:p-6 lg:p-8 relative z-10 max-w-[1600px] flex items-center justify-center">
          <div className="text-center">
            <div
              className="fixed inset-0 z-0 pointer-events-none opacity-20"
              style={{
                backgroundImage: `linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)`,
                backgroundSize: '40px 40px',
              }}
            />
            <div className="fixed top-0 left-0 right-0 h-full bg-[#000000] -z-50" />

            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center animate-in fade-in zoom-in duration-500 relative z-10">
              <Heart className="w-16 h-16 text-red-500 fill-red-500 mx-auto mb-6 animate-pulse" />
              <h1 className="text-4xl md:text-6xl font-black text-white italic uppercase tracking-tighter mb-4 drop-shadow-2xl">
                Coming Soon
              </h1>
              <p className="text-zinc-400 text-lg uppercase tracking-widest font-bold">
                Hackathons Dashboard
              </p>
            </div>
          </div>
        </main>
      </div>
    </AppShell>
  );
}
