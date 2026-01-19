'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthGuard } from '@/lib/useAuthGuard';
import AppShell from '@/components/ui/AppShell';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Container from '@/components/ui/Container';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import { useAlert } from '@/components/ui/Alert';
import { CheckCircle, Loader2, ArrowLeft } from 'lucide-react';
import { createBooking, BookingType } from '@/services/booking.service';

// --- CONFIGURATION ---
const SERVICES: Record<
  string,
  {
    title: string;
    price: string;
    amount: number;
    period: string;
    description: string;
    features: string[];
    icon: string;
    color: string;
  }
> = {
  'mock-interview': {
    title: '1-on-1 Mock Interview',
    price: '₹99',
    amount: 99,
    period: '/ session',
    description: '60-minute technical interview with a FAANG engineer.',
    features: ['Real Interview Pressure', 'Written Feedback', 'Code Quality Check'],
    icon: '🎯',
    color: 'text-yellow-500',
  },
  'resume-review': {
    title: 'Resume & Project Review',
    price: '₹99',
    amount: 99,
    period: '/ review',
    description: 'Deep dive into your CV and GitHub. We fix formatting and optimize for ATS.',
    features: ['ATS Score Analysis', 'GitHub Audit', 'Line-by-line Critique'],
    icon: '📝',
    color: 'text-amber-500',
  },
  'weekly-guidance': {
    title: 'Weekly Career Guidance',
    price: '₹299',
    amount: 299,
    period: '/ month',
    description: 'The Inner Circle subscription. Access live weekly sessions.',
    features: ['Weekly Live Q&A', 'Private Discord', 'Roadmap Planning'],
    icon: '👑',
    color: 'text-yellow-400',
  },
  'live-job-apply': {
    title: 'Live Job Apply Session',
    price: '₹199',
    amount: 199,
    period: '/ session',
    description: 'Watch us apply live. Learn the art of Cold DMs.',
    features: ['Cold DM Templates', 'Live Application Demo', 'Follow-up Strategy'],
    icon: '💼',
    color: 'text-green-500',
  },
  'hackathon-entry': {
    // Changed key to match booking type logic
    title: 'Hackathon Entry',
    price: '₹59',
    amount: 59,
    period: '/ entry',
    description: 'Secure your spot in the upcoming Babua Premier League (BPL).',
    features: ['Entry to BPL', 'Team Matching', 'Prize Pool ₹1L+'],
    icon: '🏆',
    color: 'text-red-500',
  },
};

// Helper for dates
function getNextDays(days = 7) {
  const dates = [];
  const today = new Date();
  for (let i = 0; i < days; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    dates.push({
      dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dateNum: d.getDate(),
      fullDate: d.toISOString().split('T')[0],
    });
  }
  return dates;
}

const TIME_SLOTS = ['10:00 AM', '11:00 AM', '02:00 PM', '04:00 PM', '06:00 PM', '08:00 PM'];

export default function BookingPage() {
  const params = useParams();
  const router = useRouter();
  const user = useAuthGuard();
  const { showAlert } = useAlert();

  // Handle hackathon edge case in URL if needed, map 'hackathon' to 'hackathon-entry' if using that key
  const serviceId =
    params?.serviceId === 'hackathon' ? 'hackathon-entry' : (params?.serviceId as string);
  const service = SERVICES[serviceId];

  // --- STATE ---
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Additional Details State
  const [details, setDetails] = useState({
    resumeLink: '',
    projectLink: '',
    linkedinProfile: '',
    notes: '',
  });

  useEffect(() => {
    const dates = getNextDays(1);
    if (dates[0]) setSelectedDate(dates[0].fullDate);
  }, []);

  if (!service)
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-white">
        Service Not Found
      </div>
    );

  // --- SUBMIT HANDLER ---
  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    // Validation
    if ((serviceId === 'mock-interview' || serviceId === 'resume-review') && !details.resumeLink) {
      await showAlert({ message: 'Please provide a Resume Link.', type: 'error' });
      return;
    }
    if (
      serviceId !== 'weekly-guidance' &&
      serviceId !== 'hackathon-entry' &&
      (!selectedDate || !selectedTime)
    ) {
      await showAlert({ message: 'Please select a date and time.', type: 'error' });
      return;
    }

    setIsProcessing(true);

    // SIMULATE PAYMENT & SAVE TO DB
    setTimeout(async () => {
      try {
        await createBooking({
          userId: user.uid,
          userEmail: user.email!,
          userName: user.displayName || 'Babua User',
          type: serviceId as BookingType,
          serviceName: service.title,
          amount: service.amount,
          paymentId: `PAY-${Date.now()}`, // Mock Payment ID
          bookingDate: selectedDate,
          bookingTime: selectedTime,
          details: details,
        });

        setIsSuccess(true);
      } catch (error) {
        console.error('Payment Error:', error);
        await showAlert({ message: 'Booking failed. Try again.', type: 'error' });
      } finally {
        setIsProcessing(false);
      }
    }, 1500);
  };

  const nextDays = getNextDays();

  // --- SUCCESS VIEW ---
  if (isSuccess) {
    return (
      <AppShell>
        <Container className="pt-20 pb-20 flex flex-col items-center justify-center text-center min-h-[60vh]">
          <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mb-6 border border-green-500/20">
            <CheckCircle className="w-10 h-10 text-green-500" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Booking Confirmed!</h1>
          <p className="text-zinc-400 mb-8 max-w-md">
            We have received your payment for <b>{service.title}</b>. You will receive an email
            shortly with the meeting details.
          </p>
          <Button onClick={() => router.push('/dashboard')}>Go to Dashboard</Button>
        </Container>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="fixed top-0 left-0 right-0 h-full bg-[#02040a] -z-50" />
      <div className="fixed top-[-20%] right-0 h-[600px] w-[800px] bg-blue-600/5 blur-[150px] -z-40 pointer-events-none" />

      <Container className="pt-2 sm:pt-4 pb-20">
        <div className="mb-8">
          <Link
            href="/plus"
            className="text-sm text-gray-500 hover:text-white transition-colors flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Services
          </Link>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
          {/* LEFT: SUMMARY */}
          <div className="lg:col-span-5 order-2 lg:order-1">
            <Card className="p-8 border-white/10 bg-[#0A0A0A] sticky top-24">
              <div className="flex items-center gap-4 mb-6">
                <div className="h-14 w-14 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-3xl">
                  {service.icon}
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">
                    Order Summary
                  </p>
                  <h1 className="text-xl font-bold text-white">{service.title}</h1>
                </div>
              </div>
              <div className="py-6 border-t border-b border-white/5 space-y-4">
                <p className="text-gray-400 leading-relaxed text-sm">{service.description}</p>
                <ul className="space-y-3">
                  {service.features.map((feature, i) => (
                    <li key={i} className="flex gap-3 text-sm text-gray-300">
                      <span className={service.color}>✓</span> {feature}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-6 flex justify-between items-end">
                <span className="text-gray-500 text-sm">Total Payable</span>
                <div className="text-right">
                  <span className={`text-3xl font-black ${service.color}`}>{service.price}</span>
                  <span className="text-sm text-gray-500">{service.period}</span>
                </div>
              </div>
            </Card>
          </div>

          {/* RIGHT: FORM */}
          <div className="lg:col-span-7 order-1 lg:order-2">
            <div className="max-w-xl">
              <h2 className="text-3xl font-black text-white mb-2 uppercase tracking-tight">
                Finalize Booking
              </h2>
              <p className="text-gray-400 mb-8">Secure 256-bit encrypted payment gateway.</p>

              <form onSubmit={handlePayment} className="space-y-8">
                {/* 1. DATE & TIME (Conditional) */}
                {serviceId !== 'weekly-guidance' && serviceId !== 'hackathon-entry' && (
                  <section>
                    <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-4">
                      Select Slot
                    </h3>
                    <div className="flex gap-3 overflow-x-auto pb-4 custom-scrollbar mb-4">
                      {nextDays.map(day => (
                        <button
                          key={day.fullDate}
                          type="button"
                          onClick={() => setSelectedDate(day.fullDate)}
                          className={`flex-shrink-0 flex flex-col items-center justify-center w-16 h-20 rounded-xl border transition-all ${selectedDate === day.fullDate ? `bg-white text-black border-white` : 'bg-white/5 border-white/10 text-gray-400'}`}
                        >
                          <span className="text-xs font-medium uppercase">{day.dayName}</span>
                          <span className="text-xl font-bold">{day.dateNum}</span>
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                      {TIME_SLOTS.map(time => (
                        <button
                          key={time}
                          type="button"
                          onClick={() => setSelectedTime(time)}
                          className={`py-2 px-1 rounded-lg text-xs font-bold border transition-all ${selectedTime === time ? `bg-blue-600 border-blue-500 text-white` : 'bg-[#0A0A0A] border-white/10 text-gray-400'}`}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {/* 2. REQUIRED LINKS (Based on Feature) */}
                <section className="space-y-4">
                  <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-2">
                    Requirements
                  </h3>

                  {/* RESUME LINK INPUT */}
                  {(serviceId === 'resume-review' ||
                    serviceId === 'mock-interview' ||
                    serviceId === 'weekly-guidance') && (
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-gray-500 uppercase">
                        Resume / CV Link (Drive/Dropbox)
                      </label>
                      <input
                        required
                        type="url"
                        placeholder="https://drive.google.com/..."
                        value={details.resumeLink}
                        onChange={e => setDetails({ ...details, resumeLink: e.target.value })}
                        className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500/50"
                      />
                    </div>
                  )}

                  {/* PROJECT LINK INPUT */}
                  {(serviceId === 'resume-review' || serviceId === 'hackathon-entry') && (
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-gray-500 uppercase">
                        Project / GitHub Link
                      </label>
                      <input
                        type="url"
                        placeholder="https://github.com/..."
                        value={details.projectLink}
                        onChange={e => setDetails({ ...details, projectLink: e.target.value })}
                        className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500/50"
                      />
                    </div>
                  )}

                  {/* LINKEDIN INPUT */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase">
                      LinkedIn Profile
                    </label>
                    <input
                      type="url"
                      placeholder="https://linkedin.com/in/..."
                      value={details.linkedinProfile}
                      onChange={e => setDetails({ ...details, linkedinProfile: e.target.value })}
                      className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500/50"
                    />
                  </div>

                  {/* NOTES INPUT */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase">
                      Specific Questions / Notes
                    </label>
                    <textarea
                      placeholder="Any specific questions for us?"
                      value={details.notes}
                      onChange={e => setDetails({ ...details, notes: e.target.value })}
                      className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500/50 min-h-[80px]"
                    />
                  </div>
                </section>

                {/* 3. PAYMENT METHOD */}
                <section>
                  <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-4">
                    Payment Method
                  </h3>
                  <div className="grid gap-3">
                    <label
                      className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${paymentMethod === 'upi' ? 'bg-blue-500/10 border-blue-500/50' : 'bg-[#0A0A0A] border-white/10'}`}
                    >
                      <div className="flex items-center gap-4">
                        <input
                          type="radio"
                          name="payment"
                          value="upi"
                          checked={paymentMethod === 'upi'}
                          onChange={() => setPaymentMethod('upi')}
                          className="accent-blue-500 h-4 w-4"
                        />
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-white">UPI / QR Code</span>
                          <span className="text-[10px] text-gray-500">
                            GooglePay, PhonePe, Paytm
                          </span>
                        </div>
                      </div>
                      <span className="text-xl">⚡️</span>
                    </label>
                    <label
                      className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${paymentMethod === 'card' ? 'bg-blue-500/10 border-blue-500/50' : 'bg-[#0A0A0A] border-white/10'}`}
                    >
                      <div className="flex items-center gap-4">
                        <input
                          type="radio"
                          name="payment"
                          value="card"
                          checked={paymentMethod === 'card'}
                          onChange={() => setPaymentMethod('card')}
                          className="accent-blue-500 h-4 w-4"
                        />
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-white">Card</span>
                          <span className="text-[10px] text-gray-500">Visa, MasterCard</span>
                        </div>
                      </div>
                      <span className="text-xl">💳</span>
                    </label>
                  </div>
                </section>

                {/* 4. SUBMIT */}
                <div className="pt-4">
                  <Button
                    type="submit"
                    fullWidth
                    size="lg"
                    className="bg-white text-black hover:bg-gray-200 font-bold h-14 text-lg border-0 disabled:opacity-50"
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin" /> Processing...
                      </span>
                    ) : (
                      `Pay ${service.price} & Book Now`
                    )}
                  </Button>
                  <p className="text-center text-[10px] text-gray-600 mt-4">
                    By proceeding, you agree to the Terms of Service.
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </Container>
      <Footer />
    </AppShell>
  );
}
