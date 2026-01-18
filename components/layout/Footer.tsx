'use client';

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Github,
  Twitter,
  Mail,
  Heart,
  ExternalLink,
  Youtube,
  Linkedin,
  Instagram,
  GraduationCap,
} from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const featuresLinks = [
    { name: "Courses", href: "/courses" },
    { name: "Practice Arena", href: "/practice" },
    { name: "Community", href: "/community" },
  ];

  const quickLinks = [
    { name: "Terms & Conditions", href: "/policies/terms" },
    { name: "Privacy Policy", href: "/policies/privacy" },
    { name: "Refund Policy", href: "/policies/refund" },
    { name: "Support", href: "mailto:support@babualms.com", external: true },
  ];

  const socialLinks = [
    {
      name: "YouTube",
      href: "https://www.youtube.com/@CodingwithCTOBhaiya",
      icon: <Youtube className="h-5 w-5" />,
    },
    {
      name: "Discord",
      href: "https://discord.com/invite/bbJXxFcauK",
      icon: <DiscordIcon className="h-5 w-5" />,
    },
    {
      name: "LinkedIn",
      href: "https://linkedin.com/in/anuj-kumar-9a188968",
      icon: <Linkedin className="h-5 w-5" />,
    },
    {
      name: "GitHub",
      href: "https://github.com/team-codebug",
      icon: <Github className="h-5 w-5" />,
    },
    {
      name: "Instagram",
      href: "https://www.instagram.com/cto_bhaiya_",
      icon: <Instagram className="h-5 w-5" />,
    },
  ];

  return (
    <footer className="bg-black mt-auto text-gray-400 relative overflow-hidden">
      <div className="max-w-6xl mx-auto py-12 px-6 relative z-0">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 mb-12">
          {/* Logo & Description */}
          <div className="lg:col-span-5 space-y-4">
            <Link
              href="/"
              className="flex items-center gap-3 text-white hover:text-red-500 transition-colors mb-2 w-fit group"
            >
              <div className="relative">
                <div className="h-10 w-10 rounded-lg bg-zinc-900/50 backdrop-blur-sm border border-zinc-700/50 flex items-center justify-center relative z-10 overflow-hidden">
                  <img
                    src="/main-logo.png"
                    alt="Babua LMS"
                    className="h-7 w-7 object-contain opacity-90"
                  />
                </div>
                <motion.div
                  className="absolute inset-0 rounded-full bg-red-500/20 -z-0"
                  animate={{ scale: [1, 1.4, 1], opacity: [0.5, 0.2, 0.5] }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    repeatType: "loop",
                  }}
                />
              </div>
              <span className="font-bold text-2xl tracking-tight group-hover:text-white transition-colors">
                Babua <span className="text-red-500">LMS</span>
              </span>
            </Link>

            <p className="text-gray-500 max-w-sm leading-relaxed text-sm font-medium">
              We are an open-source community dedicated to helping students and
              professionals master full-stack development without the fluff.
            </p>

            <div className="flex items-center gap-3 pt-4">
              {socialLinks.map(link => (
                <motion.a
                  key={link.name}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-500 hover:text-white p-2.5 rounded-xl bg-white/5 border border-white/5 hover:border-red-500/30 hover:bg-white/10 transition-all duration-200"
                  aria-label={link.name}
                  whileHover={{ y: -3, scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {link.icon}
                </motion.a>
              ))}
            </div>
          </div>

          {/* Spacer */}
          <div className="hidden lg:block lg:col-span-1"></div>

          {/* Platform Links */}
          <div className="lg:col-span-3">
            <h3 className="font-bold mb-4 text-red-500 text-sm tracking-wider uppercase">
              Platform
            </h3>
            <ul className="space-y-3">
              {featuresLinks.map(link => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-white transition-colors text-sm hover:translate-x-1 transform duration-200 inline-block font-medium"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div className="lg:col-span-3">
            <h3 className="font-bold mb-4 text-red-500 text-sm tracking-wider uppercase">
              Legal & Support
            </h3>
            <ul className="space-y-3">
              {quickLinks.map(link => (
                <li key={link.name}>
                  {link.external ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-white transition-colors text-sm inline-flex items-center gap-1 font-medium group"
                    >
                      <span className="group-hover:translate-x-1 transition-transform duration-200">
                        {link.name}
                      </span>
                      <ExternalLink className="h-3 w-3 opacity-50 group-hover:opacity-100 transition-opacity" />
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-gray-400 hover:text-white transition-colors text-sm hover:translate-x-1 transform duration-200 inline-block font-medium"
                    >
                      {link.name}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-4 text-xs font-medium text-gray-600">
            <span>&copy; {currentYear} Babua LMS. All rights reserved.</span>
          </div>
          <div className="flex items-center text-gray-500 text-xs font-medium">
            <span>Made with</span>
            <Heart className="h-3.5 w-3.5 mx-1.5 text-red-500 fill-current animate-pulse" />
            <span>
              by{" "}
              <a
                href="https://github.com/team-codebug"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-300 hover:text-white transition-colors"
              >
                Krish and Sahil
              </a>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

// Custom Icons
function DiscordIcon({ className }: { className?: string }) {
  return (
    <svg
      className={`fill-current ${className}`}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515a.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0a12.64 12.64 0 0 0-.617-1.25a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057a19.9 19.9 0 0 0 5.993 3.03a.078.078 0 0 0 .084-.028a14.09 14.09 0 0 0 1.226-1.994a.076.076 0 0 0-.041-.106a13.107 13.107 0 0 1-1.872-.892a.077.077 0 0 1-.008-.128a10.2 10.2 0 0 0 .372-.292a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127a12.299 12.299 0 0 1-1.873.892a.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028a19.839 19.839 0 0 0 6.002-3.03a.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.956-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.955-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}
