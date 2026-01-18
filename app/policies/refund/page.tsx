import AppShell from '@/components/ui/AppShell';
import Container from '@/components/ui/Container';
import Footer from '@/components/layout/Footer';

export default function RefundPage() {
  return (
    <AppShell>
      <Container className="pt-32 pb-20 max-w-3xl text-gray-300">
        <h1 className="text-3xl font-bold text-white mb-6">
          Cancellation and Refund Policy
        </h1>
        <div className="space-y-6 text-sm leading-relaxed">
          <h2 className="text-xl font-bold text-white mt-4">
            1. Refund Eligibility
          </h2>
          <p>
            We offer a <strong>7-day money-back guarantee</strong> for our
            recorded courses if you have consumed less than 20% of the content.
          </p>

          <h2 className="text-xl font-bold text-white mt-4">
            2. Non-Refundable Items
          </h2>
          <p>
            Services such as <strong>1-on-1 Mentorship</strong>,{" "}
            <strong>Resume Reviews</strong>, and{" "}
            <strong>Mock Interviews</strong> are non-refundable once the session
            has been booked or completed.
          </p>

          <h2 className="text-xl font-bold text-white mt-4">
            3. How to Request
          </h2>
          <p>
            To request a refund, email us at{" "}
            <strong className="text-white">support@babualms.com</strong> with
            your Order ID. Refunds are processed within 5-7 working days.
          </p>

          <h2 className="text-xl font-bold text-white mt-4">
            4. Cancellations
          </h2>
          <p>
            Subscription cancellations must be made at least 24 hours before the
            next billing cycle to avoid being charged.
          </p>
        </div>
      </Container>
      <Footer />
    </AppShell>
  );
}
