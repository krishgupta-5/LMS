'use client';

import { useState } from 'react';
import MarkdownRenderer from '@/components/ui/MarkdownRenderer';

const FAQ_DATA = [
  {
    q: 'What are the prerequisites for this course?',
    a: 'You only need basic knowledge of any Programming Language. We provide a dedicated Onboarding Sheet to help you setup your environment.',
  },
  {
    q: 'Is this course completely free?',
    a: 'Yes! The entire course content is available for free on YouTube. This platform helps you track your progress and access assignments.',
  },
  {
    q: 'Will I get a certificate upon completion?',
    a: 'Yes, once you complete all modules and the final project, you will receive an official verifiable certificate.',
  },
  {
    q: 'How do I get my doubts resolved?',
    a: 'You can join our active Discord community. Our mentors and peer group are always there to help you debug issues.',
  },
  {
    q: 'Is this course suitable for beginners?',
    a: 'Absolutely. We start from the fundamentals of the web and gradually move to advanced system design concepts.',
  },
  {
    q: 'What projects will we build?',
    a: 'You will build production-grade applications, including a full-stack LMS (like this one) and a real-time chat application.',
  },
];

export default function FAQAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="flex flex-col gap-3">
      {FAQ_DATA.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <div
            key={index}
            onClick={() => toggleFAQ(index)}
            className={`group rounded-xl border transition-all cursor-pointer overflow-hidden ${
              isOpen
                ? 'border-white/20 bg-white/[0.05]'
                : 'border-white/5 bg-[#0A0A0A] hover:bg-white/[0.02]'
            }`}
          >
            {/* Question Header */}
            <div className="flex items-center justify-between p-6">
              <span
                className={`font-medium transition-colors ${isOpen ? 'text-white' : 'text-gray-300'}`}
              >
                {item.q}
              </span>
              <div className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
                <svg
                  className="h-5 w-5 text-gray-500 group-hover:text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </div>

            {/* Answer Content (Collapsible) */}
            <div
              className={`transition-all duration-300 ease-in-out overflow-hidden ${
                isOpen ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'
              }`}
            >
              <div className="px-6 pb-6 text-sm text-gray-400 leading-relaxed">
                <MarkdownRenderer content={item.a} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
