import AppShell from '@/components/ui/AppShell';
import Container from '@/components/ui/Container';
import Footer from '@/components/layout/Footer';

export default function ContactPage() {
  return (
    <AppShell>
      <Container className="pt-2 sm:pt-4 pb-20 max-w-4xl">
        <h1 className="text-4xl font-black text-white mb-8 uppercase">
          Contact Us
        </h1>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Contact Info */}
          <div className="space-y-6 text-gray-400">
            <p>
              Have questions about Babua Plus or our courses? Reach out to us.
              We usually respond within 24 hours.
            </p>

            <div className="space-y-2">
              <h3 className="text-white font-bold">Operating Address</h3>
              <p>
                Babua Labs Pvt Ltd.
                <br />
                123, Tech Park, Sector 62
                <br />
                Noida, Uttar Pradesh - 201301
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-white font-bold">Email Us</h3>
              <p>support@babualms.com</p>
            </div>

            <div className="space-y-2">
              <h3 className="text-white font-bold">Phone</h3>
              <p>+91 98765 43210</p>
            </div>
          </div>

          {/* Simple Form */}
          <form className="space-y-4">
            <input
              type="text"
              placeholder="Your Name"
              className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-yellow-500"
            />
            <input
              type="email"
              placeholder="Your Email"
              className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-yellow-500"
            />
            <textarea
              rows={4}
              placeholder="Message"
              className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-yellow-500"
            ></textarea>
            <button className="w-full bg-white text-black font-bold py-3 rounded hover:bg-gray-200">
              Send Message
            </button>
          </form>
        </div>
      </Container>
      <Footer />
    </AppShell>
  );
}
