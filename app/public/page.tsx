import Footer from "@/components/layout/Footer";

export default function LandingPage() {
  return (
    <>
      <main className="max-w-4xl mx-auto px-6 py-24">
        <h1 className="text-4xl font-bold">
          Free Tech Education.
          Real Engineering.
        </h1>

        <p className="mt-6 text-gray-600 text-lg">
          No certificates. No paywalls.
          Just structured learning for real engineers.
        </p>

        <button className="mt-8 px-6 py-3 bg-black text-white">
          Start Learning
        </button>
      </main>
      <Footer />
    </>
  );
}
