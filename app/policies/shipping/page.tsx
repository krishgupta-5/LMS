import AppShell from "@/components/ui/AppShell";
import Container from "@/components/ui/Container";
import Footer from "@/components/layout/Footer";

export default function ShippingPage() {
  return (
    <AppShell>
      <Container className="pt-32 pb-20 max-w-3xl text-gray-300">
        <h1 className="text-3xl font-bold text-white mb-6">
          Shipping and Delivery Policy
        </h1>
        <div className="space-y-6 text-sm leading-relaxed">
          <h2 className="text-xl font-bold text-white mt-4">
            1. Digital Delivery
          </h2>
          <p>
            Babua LMS sells exclusively digital products (Online Courses,
            Mentorship, and Digital Assets).{" "}
            <strong>No physical goods are shipped.</strong>
          </p>

          <h2 className="text-xl font-bold text-white mt-4">
            2. Delivery Timeline
          </h2>
          <p>
            Access to purchased content is provided <strong>immediately</strong>{" "}
            upon successful payment confirmation. You will receive an email with
            login details or access instructions instantly.
          </p>

          <h2 className="text-xl font-bold text-white mt-4">
            3. Access Issues
          </h2>
          <p>
            If you do not receive access within 15 minutes of purchase, please
            check your spam folder or contact support at{" "}
            <strong className="text-white">support@babualms.com</strong>.
          </p>
        </div>
      </Container>
      <Footer />
    </AppShell>
  );
}
