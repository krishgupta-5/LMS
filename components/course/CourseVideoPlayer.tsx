"use client";

import { useState } from "react";

export default function CourseVideoPlayer({ videoUrl }: { videoUrl: string }) {
  const [isOpen, setIsOpen] = useState(false);

  // Helper to extract Video ID from various YouTube URL formats
  const getVideoId = (url: string) => {
    const regExp =
      /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
  };

  const videoId = getVideoId(videoUrl);

  if (!videoId) return null;

  return (
    <>
      {/* 1. THE TRIGGER BUTTON */}
      <button
        onClick={() => setIsOpen(true)}
        className="group relative flex items-center justify-center gap-3 rounded-lg border border-white/10 bg-white/5 px-8 h-12 text-base font-bold text-white hover:bg-white/10 transition-all active:scale-95"
      >
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-red-600 group-hover:bg-red-500 transition-colors">
          <svg className="h-3 w-3 fill-white ml-0.5" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
        </div>
        <span>Watch Trailer</span>
      </button>

      {/* 2. THE MODAL (OVERLAY) */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          {/* Close Overlay (Click outside to close) */}
          <div
            className="absolute inset-0 cursor-pointer"
            onClick={() => setIsOpen(false)}
          />

          {/* Video Container */}
          <div className="relative w-full max-w-4xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/10">
            {/* Close Button */}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/50 text-white hover:bg-white/20 transition-colors backdrop-blur-md"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>

            {/* YouTube Iframe */}
            <iframe
              src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`}
              title="YouTube video player"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            ></iframe>
          </div>
        </div>
      )}
    </>
  );
}
