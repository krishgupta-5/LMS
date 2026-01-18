'use client';

import Link from 'next/link';

export default function PrivacyPage() {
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
            <h1 className="text-xl font-bold text-white">Privacy Policy</h1>
            <div className="w-20"></div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 pt-32 pb-12">
        <div className="prose prose-invert max-w-none">
          <div className="space-y-8 text-zinc-300">
            <section>
              <h2 className="text-xl font-bold text-white mb-4">1. Introduction</h2>
              <p className="leading-relaxed">
                Babua LMS ("we," "our," or "us") is committed to protecting your privacy. This
                Privacy Policy explains how we collect, use, disclose, and safeguard your
                information when you visit our website and use our Learning Management System.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4">2. Information We Collect</h2>

              <h3 className="text-lg font-semibold text-white mb-3 mt-4">
                2.1 Personal Information
              </h3>
              <p className="leading-relaxed mb-3">
                We may collect personal information that can be used to identify you, including:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Name and email address</li>
                <li>Profile information and photos</li>
                <li>Authentication credentials</li>
                <li>Communication preferences</li>
              </ul>

              <h3 className="text-lg font-semibold text-white mb-3 mt-4">2.2 Usage Data</h3>
              <p className="leading-relaxed mb-3">
                We automatically collect information about how you use our Service:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Course progress and completion data</li>
                <li>Learning analytics and performance metrics</li>
                <li>Interaction patterns with educational content</li>
                <li>Device and browser information</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4">3. How We Use Your Information</h2>
              <p className="leading-relaxed mb-3">We use the information we collect to:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Provide, maintain, and improve our Service</li>
                <li>Personalize your learning experience</li>
                <li>Process transactions and send related information</li>
                <li>Send technical notices and support messages</li>
                <li>Respond to your comments and questions</li>
                <li>Monitor and analyze trends and usage</li>
                <li>Detect, prevent, and address technical issues</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4">4. Information Sharing</h2>
              <p className="leading-relaxed mb-3">
                We do not sell, trade, or otherwise transfer your personal information to third
                parties without your consent, except in the following circumstances:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Service Providers:</strong> We may share information with trusted
                  third-party service providers who assist us in operating our service
                </li>
                <li>
                  <strong>Legal Requirements:</strong> We may disclose information when required by
                  law or to protect our rights
                </li>
                <li>
                  <strong>Business Transfers:</strong> Information may be transferred in connection
                  with a merger, acquisition, or sale of assets
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4">5. Data Security</h2>
              <p className="leading-relaxed">
                We implement appropriate technical and organizational measures to protect your
                personal information against unauthorized access, alteration, disclosure, or
                destruction. These include encryption, secure servers, and regular security
                assessments.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4">6. Data Retention</h2>
              <p className="leading-relaxed">
                We retain your personal information only as long as necessary to provide the Service
                and fulfill the purposes outlined in this Privacy Policy, unless a longer retention
                period is required or permitted by law.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4">7. Your Rights</h2>
              <p className="leading-relaxed mb-3">
                Depending on your location, you may have the following rights regarding your
                personal information:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Access and update your personal information</li>
                <li>Delete your account and associated data</li>
                <li>Opt-out of marketing communications</li>
                <li>Request a copy of your data</li>
                <li>Object to processing of your information</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4">8. Cookies and Tracking</h2>
              <p className="leading-relaxed mb-3">
                We use cookies and similar tracking technologies to enhance your experience:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Essential Cookies:</strong> Required for basic site functionality
                </li>
                <li>
                  <strong>Analytics Cookies:</strong> Help us understand how our service is used
                </li>
                <li>
                  <strong>Preference Cookies:</strong> Remember your settings and preferences
                </li>
              </ul>
              <p className="leading-relaxed mt-3">
                You can control cookie settings through your browser preferences.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4">9. Third-Party Services</h2>
              <p className="leading-relaxed mb-3">
                Our Service may contain links to third-party websites or services. We are not
                responsible for the privacy practices of these third parties. We encourage you to
                review their privacy policies.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4">10. Children's Privacy</h2>
              <p className="leading-relaxed">
                Our Service is not intended for children under 13 years of age. We do not knowingly
                collect personal information from children under 13. If you become aware that a
                child has provided us with personal information, please contact us.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4">11. Changes to This Policy</h2>
              <p className="leading-relaxed">
                We may update this Privacy Policy from time to time. We will notify you of any
                changes by posting the new Privacy Policy on this page and updating the "Last
                updated" date.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4">12. Contact Us</h2>
              <p className="leading-relaxed mb-3">
                If you have any questions about this Privacy Policy, please contact us:
              </p>
              <div className="space-y-1 text-[#ef4444]">
                <p>Email: privacy@babua-lms.com</p>
                <p>Address: 123 Learning Street, Education City, EC 12345</p>
              </div>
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
