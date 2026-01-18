import AppShell from '@/components/ui/AppShell';
import Container from '@/components/ui/Container';
import Footer from '@/components/layout/Footer';

export default function TermsPage() {
  return (
    <AppShell>
      <Container className="pt-32 pb-20 max-w-3xl text-gray-300">
        <h1 className="text-3xl font-bold text-white mb-6">
          Terms and Conditions
        </h1>
        <div className="space-y-6 text-sm leading-relaxed">
          <p>
            <strong>Last Updated: Dec 2025</strong>
          </p>
          <p>
            Welcome to Babua LMS. By accessing our website, you agree to these
            terms.
          </p>

          <h2 className="text-xl font-bold text-white mt-4">1. Usage</h2>
          <p>
            You agree to use our platform for lawful purposes only. You must not
            use our content for any illegal or unauthorized purpose.
          </p>

          <h2 className="text-xl font-bold text-white mt-4">
            2. Intellectual Property
          </h2>
          <p>
            All course materials, videos, and code snippets are the property of
            Babua LMS. You may not reproduce or redistribute them without
            permission.
          </p>

          <h2 className="text-xl font-bold text-white mt-4">
            3. Account Termination
          </h2>
          <p>
            We reserve the right to terminate accounts that violate our
            community guidelines or share account credentials.
          </p>

          <h2 className="text-xl font-bold text-white mt-4">
            4. Limitation of Liability
          </h2>
          <p>
            Babua LMS is not liable for any damages arising from the use or
            inability to use our services.
          </p>
        </div>
      </Container>
      <Footer />
    </AppShell>
  );
}
