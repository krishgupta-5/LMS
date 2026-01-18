import AppShell from "@/components/ui/AppShell";
import Container from "@/components/ui/Container";
import Footer from "@/components/layout/Footer";

export default function PrivacyPage() {
  return (
    <AppShell>
      <Container className="pt-32 pb-20 max-w-3xl text-gray-300">
        <h1 className="text-3xl font-bold text-white mb-6">Privacy Policy</h1>
        <div className="space-y-6 text-sm leading-relaxed">
          <p>
            <strong>Effective Date: Dec 2025</strong>
          </p>
          <p>
            We respect your privacy and are committed to protecting your
            personal data.
          </p>

          <h2 className="text-xl font-bold text-white mt-4">
            1. Data Collection
          </h2>
          <p>
            We collect information such as your name, email, and payment details
            (via secure gateways) to provide our services.
          </p>

          <h2 className="text-xl font-bold text-white mt-4">2. Data Usage</h2>
          <p>
            Your data is used solely for account management, course delivery,
            and communicating important updates. We do not sell your data to
            third parties.
          </p>

          <h2 className="text-xl font-bold text-white mt-4">3. Security</h2>
          <p>
            We implement industry-standard security measures to protect your
            information.
          </p>

          <h2 className="text-xl font-bold text-white mt-4">4. Cookies</h2>
          <p>
            We use cookies to improve your browsing experience and keep you
            logged in.
          </p>
        </div>
      </Container>
      <Footer />
    </AppShell>
  );
}
