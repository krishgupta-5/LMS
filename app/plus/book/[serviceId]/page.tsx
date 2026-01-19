'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthGuard } from '@/lib/useAuthGuard';
import AppShell from '@/components/ui/AppShell';
import Button from '@/components/ui/Button';
import Container from '@/components/ui/Container';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import { useAlert } from '@/components/ui/Alert';
import {
  CheckCircle2,
  Loader2,
  ArrowLeft,
  Calendar,
  CreditCard,
  Wallet,
  Target,
  FileText,
  Crown,
  Briefcase,
  Trophy,
  ShieldCheck,
} from 'lucide-react';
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
    iconKey: string;
    colorClass: string;
    colorHex: string;
  }
> = {
  'mock-interview': {
    title: '1-on-1 Mock Interview',
    price: '₹99',
    amount: 99,
    period: '/ session',
    description:
      'A real interview simulation designed to test your problem-solving, communication, and coding skills under pressure.',
    features: [
      'Real interview-level questions',
      'Detailed written feedback',
      'Code quality & approach review',
    ],
    iconKey: 'target',
    colorClass: 'text-yellow-500',
    colorHex: '#eab308',
  },
  'resume-review': {
    title: 'Resume & Project Review',
    price: '₹99',
    amount: 99,
    period: '/ review',
    description:
      'A detailed review of your resume and projects to improve clarity, impact, and ATS compatibility.',
    features: [
      'ATS-friendly resume analysis',
      'Project and GitHub review',
      'Actionable improvement suggestions',
    ],
    iconKey: 'file',
    colorClass: 'text-amber-500',
    colorHex: '#f59e0b',
  },
  'weekly-guidance': {
    title: 'Weekly Career Guidance',
    price: '₹299',
    amount: 299,
    period: '/ month',
    description:
      'A monthly guidance program to help you plan, execute, and stay consistent with your career goals.',
    features: [
      'Weekly live doubt-clearing sessions',
      'Career roadmap planning',
      'Access to a focused private community',
    ],
    iconKey: 'crown',
    colorClass: 'text-yellow-400',
    colorHex: '#facc15',
  },
  'live-job-apply': {
    title: 'Live Job Apply Session',
    price: '₹199',
    amount: 199,
    period: '/ session',
    description:
      'Learn how to apply strategically for jobs by watching real applications and outreach in action.',
    features: [
      'Cold DM & referral strategies',
      'Live job application walkthrough',
      'Follow-up and tracking techniques',
    ],
    iconKey: 'briefcase',
    colorClass: 'text-green-500',
    colorHex: '#22c55e',
  },
  'hackathon-entry': {
    title: 'Hackathon Entry',
    price: '₹59',
    amount: 59,
    period: '/ entry',
    description:
      'Participate in the Babua Premier League and compete with serious builders and problem solvers.',
    features: [
      'Entry to Babua Premier League',
      'Team matching support',
      'Prize pool worth ₹1,00,000+',
    ],
    iconKey: 'trophy',
    colorClass: 'text-red-500',
    colorHex: '#ef4444',
  },
};

const IconMap: Record<string, any> = {
  target: Target,
  file: FileText,
  crown: Crown,
  briefcase: Briefcase,
  trophy: Trophy,
};
const TIME_SLOTS = ['10:00 AM', '11:00 AM', '02:00 PM', '04:00 PM', '06:00 PM', '08:00 PM'];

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

export default function BookingPage() {
  const params = useParams();
  const router = useRouter();
  const user = useAuthGuard();
  const { showAlert } = useAlert();

  const serviceId =
    params?.serviceId === 'hackathon' ? 'hackathon-entry' : (params?.serviceId as string);
  const service = SERVICES[serviceId];

  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [details, setDetails] = useState({
    resumeLink: '',
    projectLink: '',
    linkedinProfile: '',
    notes: '',
    demoUrl: '',
  });

  useEffect(() => {
    const dates = getNextDays(1);
    if (dates[0]) setSelectedDate(dates[0].fullDate);
  }, []);

  if (!service)
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-zinc-500 font-bold">
        Service Not Found
      </div>
    );

  const ServiceIcon = IconMap[service.iconKey] || Target;
  const nextDays = getNextDays();

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (['mock-interview', 'resume-review'].includes(serviceId) && !details.resumeLink) {
      await showAlert({ message: 'Please provide a Resume Link.', type: 'error' });
      return;
    }
    if (serviceId === 'resume-review' && !details.projectLink) {
      await showAlert({
        message: 'Please provide a Project/GitHub Repository Link.',
        type: 'error',
      });
      return;
    }
    if (serviceId === 'resume-review' && !details.demoUrl) {
      await showAlert({ message: 'Please provide a Live Demo URL.', type: 'error' });
      return;
    }
    if (
      ['resume-review', 'mock-interview', 'weekly-guidance'].includes(serviceId) &&
      !details.linkedinProfile
    ) {
      await showAlert({ message: 'Please provide your LinkedIn Profile URL.', type: 'error' });
      return;
    }
    if (serviceId === 'resume-review' && !details.notes) {
      await showAlert({
        message: 'Please provide Additional Notes about your project.',
        type: 'error',
      });
      return;
    }
    if (
      !['weekly-guidance', 'hackathon-entry'].includes(serviceId) &&
      (!selectedDate || !selectedTime)
    ) {
      await showAlert({ message: 'Please select a date and time.', type: 'error' });
      return;
    }
    setIsProcessing(true);
    setTimeout(async () => {
      try {
        await createBooking({
          userId: user.uid,
          userEmail: user.email!,
          userName: user.displayName || 'Babua User',
          type: serviceId as BookingType,
          serviceName: service.title,
          amount: service.amount,
          paymentId: `PAY-${Date.now()}`,
          bookingDate: selectedDate,
          bookingTime: selectedTime,
          details,
        });
        setIsSuccess(true);
      } catch (error) {
        await showAlert({ message: 'Booking failed.', type: 'error' });
      } finally {
        setIsProcessing(false);
      }
    }, 1500);
  };

  if (isSuccess) {
    return (
      <AppShell>
        <div className="fixed inset-0 z-0 bg-black">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)`,
              backgroundSize: '40px 40px',
            }}
          />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_10%,#000_90%)]" />
        </div>
        <Container className="relative z-10 pt-16 pb-20 flex flex-col items-center justify-center text-center min-h-[60vh]">
          <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mb-8 border border-green-500/20 animate-in zoom-in duration-500">
            <CheckCircle2 className="w-12 h-12 text-green-500" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tight">
            BOOKING CONFIRMED
          </h1>
          <p className="text-zinc-400 mb-10 max-w-md text-lg">
            Your booking for <strong className="text-white">{service.title}</strong> has been
            successfully confirmed.
          </p>
          <Button
            onClick={() => router.push('/protected/dashboard')}
            className="bg-white text-black hover:bg-zinc-200 font-bold uppercase tracking-widest px-8 py-4"
          >
            Go to My Dashboard
          </Button>
        </Container>
      </AppShell>
    );
  }

  return (
    <AppShell>
      {/* CSS to Hide Scrollbar */}
      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      <div className="fixed inset-0 z-0 bg-black">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_10%,#000_90%)]" />
      </div>

      <Container className="relative z-10 pt-8 pb-20">
        <div className="mb-10">
          <Link
            href="/plus"
            className="text-xs font-bold text-zinc-500 hover:text-white transition-colors flex items-center gap-2 uppercase tracking-widest"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Services
          </Link>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-16">
          {/* Summary Card */}
          <div className="lg:col-span-5 order-2 lg:order-1">
            <div
              className="sticky top-28 p-8 bg-zinc-900/80 backdrop-blur-md border border-zinc-800 rounded-2xl flex flex-col shadow-2xl transition-all duration-500"
              style={{ boxShadow: `0 0 40px -20px ${service.colorHex}30` }}
            >
              <div className="flex items-center gap-5 mb-8">
                <div
                  className={`h-16 w-16 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center`}
                  style={{ borderColor: `${service.colorHex}40` }}
                >
                  <ServiceIcon className={`w-8 h-8 ${service.colorClass}`} />
                </div>
                <div>
                  <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.2em] mb-1">
                    Service Summary
                  </p>
                  <h1 className="text-2xl font-black text-white leading-tight tracking-tight">
                    {service.title}
                  </h1>
                </div>
              </div>
              <div className="py-8 border-t border-zinc-800 space-y-6">
                <p className="text-zinc-400 leading-relaxed text-sm">{service.description}</p>
                <ul className="space-y-4">
                  {service.features.map((feature, i) => (
                    <li key={i} className="flex gap-3 text-sm text-zinc-300 font-medium">
                      <CheckCircle2 className={`w-5 h-5 ${service.colorClass}`} /> {feature}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-8 border-t border-zinc-800 flex justify-between items-end">
                <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider">
                  Amount Payable
                </span>
                <div className="text-right">
                  <span className={`text-4xl font-black ${service.colorClass}`}>
                    {service.price}
                  </span>
                  <span className="text-sm text-zinc-500 font-medium ml-1">{service.period}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-7 order-1 lg:order-2">
            <div className="max-w-2xl">
              <div className="mb-10">
                <h2 className="text-4xl font-black text-white mb-3 uppercase tracking-tighter">
                  Complete Your Booking
                </h2>
                <div className="flex items-center gap-2 text-zinc-500 text-sm font-medium">
                  <ShieldCheck className="w-4 h-4 text-green-500" /> Secure payment with
                  industry-standard encryption.
                </div>
              </div>

              <form onSubmit={handlePayment} className="space-y-10">
                {!['weekly-guidance', 'hackathon-entry'].includes(serviceId) && (
                  <section>
                    <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                      <Calendar className="w-4 h-4" /> Choose Your Slot
                    </h3>

                    {/* Date Scroller - NO SCROLLBAR */}
                    <div className="flex gap-3 overflow-x-auto no-scrollbar mb-6">
                      {nextDays.map(day => {
                        const isSelected = selectedDate === day.fullDate;
                        return (
                          <button
                            key={day.fullDate}
                            type="button"
                            onClick={() => setSelectedDate(day.fullDate)}
                            className={`flex-shrink-0 flex flex-col items-center justify-center w-20 h-24 rounded-xl border-2 transition-all duration-300 ${isSelected ? 'bg-zinc-100 border-zinc-100 text-black' : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-700'}`}
                          >
                            <span className="text-[10px] font-bold uppercase tracking-widest mb-1">
                              {day.dayName}
                            </span>
                            <span className="text-2xl font-black">{day.dateNum}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                      {TIME_SLOTS.map(time => {
                        const isSelected = selectedTime === time;
                        return (
                          <button
                            key={time}
                            type="button"
                            onClick={() => setSelectedTime(time)}
                            className={`py-3 px-2 rounded-lg text-xs font-bold border transition-all duration-300 ${isSelected ? `bg-zinc-800 text-white` : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:bg-zinc-900'}`}
                            style={
                              isSelected
                                ? {
                                    borderColor: service.colorHex,
                                    color: service.colorHex,
                                    backgroundColor: `${service.colorHex}10`,
                                  }
                                : {}
                            }
                          >
                            {time}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                )}

                {/* Details Inputs */}
                <section className="space-y-6">
                  <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                    <FileText className="w-4 h-4" /> Required Information
                  </h3>
                  {['resume-review', 'mock-interview', 'weekly-guidance'].includes(serviceId) && (
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                        Resume or CV Link *
                      </label>
                      <input
                        required
                        type="url"
                        placeholder="https://drive.google.com/..."
                        value={details.resumeLink}
                        onChange={e => setDetails({ ...details, resumeLink: e.target.value })}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-4 text-white text-sm focus:outline-none focus:border-zinc-600 transition-all font-medium"
                      />
                    </div>
                  )}
                  {['resume-review'].includes(serviceId) && (
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                        Project/GitHub Repository Link *
                      </label>
                      <input
                        required
                        type="url"
                        placeholder="https://github.com/username/repository"
                        value={details.projectLink}
                        onChange={e => setDetails({ ...details, projectLink: e.target.value })}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-4 text-white text-sm focus:outline-none focus:border-zinc-600 transition-all font-medium"
                      />
                    </div>
                  )}
                  {['resume-review'].includes(serviceId) && (
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                        Live Demo URL *
                      </label>
                      <input
                        required
                        type="url"
                        placeholder="https://your-project-demo.com"
                        value={details.demoUrl || ''}
                        onChange={e => setDetails({ ...details, demoUrl: e.target.value })}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-4 text-white text-sm focus:outline-none focus:border-zinc-600 transition-all font-medium"
                      />
                    </div>
                  )}
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                      LinkedIn Profile *
                    </label>
                    <input
                      required
                      type="url"
                      placeholder="https://linkedin.com/in/yourprofile"
                      value={details.linkedinProfile}
                      onChange={e => setDetails({ ...details, linkedinProfile: e.target.value })}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-4 text-white text-sm focus:outline-none focus:border-zinc-600 transition-all font-medium"
                    />
                  </div>
                  {['resume-review'].includes(serviceId) && (
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                        Additional Notes *
                      </label>
                      <textarea
                        required
                        placeholder="Please describe your project, technologies used, and any specific areas you'd like us to focus on during the review..."
                        value={details.notes}
                        onChange={e => setDetails({ ...details, notes: e.target.value })}
                        rows={4}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-4 text-white text-sm focus:outline-none focus:border-zinc-600 transition-all font-medium resize-none"
                      />
                    </div>
                  )}
                </section>

                {/* Payment */}
                <section>
                  <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                    <CreditCard className="w-4 h-4" /> Choose Payment Method
                  </h3>
                  <div className="grid gap-4">
                    {['upi', 'card'].map(method => (
                      <label
                        key={method}
                        className={`flex items-center justify-between p-5 rounded-xl border cursor-pointer transition-all duration-300 group ${paymentMethod === method ? 'bg-zinc-800/50 border-zinc-600' : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'}`}
                      >
                        <div className="flex items-center gap-4">
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === method ? '' : 'border-zinc-600'}`}
                            style={
                              paymentMethod === method ? { borderColor: service.colorHex } : {}
                            }
                          >
                            {paymentMethod === method && (
                              <div
                                className="w-2.5 h-2.5 rounded-full"
                                style={{ backgroundColor: service.colorHex }}
                              />
                            )}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-white uppercase">
                              {method === 'upi' ? 'UPI / QR' : 'Card'}
                            </span>
                          </div>
                        </div>
                        {method === 'upi' ? (
                          <Wallet className="w-6 h-6 text-zinc-600" />
                        ) : (
                          <CreditCard className="w-6 h-6 text-zinc-600" />
                        )}
                        <input
                          type="radio"
                          name="payment"
                          value={method}
                          checked={paymentMethod === method}
                          onChange={() => setPaymentMethod(method)}
                          className="hidden"
                        />
                      </label>
                    ))}
                  </div>
                </section>

                <div className="pt-6">
                  <Button
                    type="submit"
                    fullWidth
                    disabled={isProcessing}
                    className="h-16 text-lg font-black uppercase tracking-widest border-0 text-black hover:opacity-90 transition-all"
                    style={{
                      backgroundColor: service.colorHex,
                      boxShadow: `0 0 30px -10px ${service.colorHex}`,
                    }}
                  >
                    {isProcessing ? (
                      <span className="flex items-center gap-3">
                        <Loader2 className="w-5 h-5 animate-spin" /> Processing...
                      </span>
                    ) : (
                      `Confirm & Pay ${service.price}`
                    )}
                  </Button>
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
