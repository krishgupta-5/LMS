'use client';

import Link from 'next/link';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-black text-white">
      {/* Fixed Header */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-black/95 backdrop-blur-sm border-b border-zinc-800">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link
              href="/auth/signup"
              className="inline-flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
            >
              ← Back to Sign Up
            </Link>
            <h1 className="text-xl font-bold text-white">Terms of Service</h1>
            <div className="w-20"></div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 pt-32 pb-12">
        <div className="prose prose-invert max-w-none">
          <div className="space-y-8 text-zinc-300">
            <section>
              <h2 className="text-xl font-bold text-white mb-4">1. Acceptance of Terms</h2>
              <p className="leading-relaxed">
                By accessing and using Babua LMS ("the Service"), you accept and agree to be bound
                by the terms and provision of this agreement. If you do not agree to abide by the
                above, please do not use this service.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4">2. Description of Service</h2>
              <p className="leading-relaxed">
                Babua LMS is a Learning Management System designed to provide educational content
                and resources to students. The service includes access to courses, learning
                materials, and related educational tools.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4">3. User Accounts</h2>
              <p className="leading-relaxed mb-3">
                3.1. You are responsible for maintaining the confidentiality of your account
                credentials.
              </p>
              <p className="leading-relaxed mb-3">
                3.2. You are responsible for all activities that occur under your account.
              </p>
              <p className="leading-relaxed">
                3.3. You must notify us immediately of any unauthorized use of your account.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4">4. Acceptable Use</h2>
              <p className="leading-relaxed mb-3">
                You agree to use the Service only for lawful purposes and in accordance with these
                Terms. You shall not:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Use the Service for any illegal or unauthorized purpose</li>
                <li>Share your account credentials with others</li>
                <li>Attempt to gain unauthorized access to our systems</li>
                <li>Interfere with or disrupt the Service or servers</li>
                <li>Upload malicious code or harmful content</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4">5. Intellectual Property</h2>
              <p className="leading-relaxed">
                All content, features, and functionality of the Service are owned by Babua LMS and
                are protected by copyright, trademark, and other intellectual property laws. You may
                not reproduce, distribute, or create derivative works without our express written
                permission.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4">6. Privacy</h2>
              <p className="leading-relaxed">
                Your privacy is important to us. Please review our Privacy Policy, which also
                governs your use of the Service, to understand our practices.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4">7. Termination</h2>
              <p className="leading-relaxed">
                We may terminate or suspend your account immediately, without prior notice or
                liability, for any reason whatsoever, including without limitation if you breach the
                Terms.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4">8. Limitation of Liability</h2>
              <p className="leading-relaxed">
                In no event shall Babua LMS, nor its directors, employees, partners, agents,
                suppliers, or affiliates, be liable for any indirect, incidental, special,
                consequential, or punitive damages, including without limitation, loss of profits,
                data, use, goodwill, or other intangible losses.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4">9. Changes to Terms</h2>
              <p className="leading-relaxed">
                We reserve the right, at our sole discretion, to modify or replace these Terms at
                any time. If a revision is material, we will provide at least 30 days notice prior
                to any new terms taking effect.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4">10. Contact Information</h2>
              <p className="leading-relaxed">
                If you have any questions about these Terms, please contact us at:
              </p>
              <p className="text-[#ef4444] mt-2">legal@babua-lms.com</p>
            </section>

            <div className="mt-12 pt-8 border-t border-zinc-800">
              <p className="text-sm text-zinc-500">
                Last updated: {new Date().toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
