"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/components/layout/AuthProvider";
import AppShell from "@/components/ui/AppShell";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import Script from "next/script"; // ✅ Added Script for Razorpay

// --- CONFIGURATION: Service Details ---
const SERVICES: Record<string, {
  title: string;
  price: string; // Display price
  amount: number; // Numeric for calculation
  period: string;
  description: string;
  features: string[];
  icon: string;
  color: string;
}> = {
  "mock-interview": {
    title: "1-on-1 Mock Interview",
    price: "₹99",
    amount: 99,
    period: "/ session",
    description: "60-minute technical interview with a FAANG engineer. Get real-time feedback.",
    features: ["Real Interview Pressure", "Written Feedback Report", "Code Quality Check"],
    icon: "🎯",
    color: "text-yellow-500",
  },
  "resume-review": {
    title: "Resume & Project Review",
    price: "₹99",
    amount: 99,
    period: "/ review",
    description: "Deep dive into your CV and GitHub. We fix formatting and optimize for ATS.",
    features: ["ATS Score Analysis", "GitHub Readme Audit", "Line-by-line Critique"],
    icon: "📝",
    color: "text-amber-500",
  },
  "weekly-guidance": {
    title: "Weekly Career Guidance",
    price: "₹299",
    amount: 299,
    period: "/ month",
    description: "The Inner Circle subscription. Access live weekly sessions and direct mentorship.",
    features: ["Weekly Live Q&A", "Private Discord", "Roadmap Planning"],
    icon: "👑",
    color: "text-yellow-400",
  },
  "live-job-apply": {
    title: "Live Job Apply Session",
    price: "₹199",
    amount: 199,
    period: "/ session",
    description: "Watch us apply live. Learn the art of Cold DMs and Cover Letters.",
    features: ["Cold DM Templates", "Live Application Demo", "Follow-up Strategy"],
    icon: "💼",
    color: "text-green-500",
  },
  "hackathon": {
    title: "Sponsored Hackathon Entry",
    price: "₹59",
    amount: 59,
    period: "/ entry",
    description: "Secure your spot in the upcoming Babua Premier League (BPL).",
    features: ["Entry to BPL Season 5", "Team Matching", "Prize Pool ₹1L+"],
    icon: "🏆",
    color: "text-red-500",
  },
};

// --- HELPER: Generate Next 7 Days ---
function getNextDays(days = 7) {
  const dates = [];
  const today = new Date();
  for (let i = 0; i < days; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    dates.push({
      dayName: d.toLocaleDateString("en-US", { weekday: "short" }), // e.g., Mon
      dateNum: d.getDate(), // e.g., 24
      fullDate: d.toISOString().split("T")[0], // YYYY-MM-DD
    });
  }
  return dates;
}

const TIME_SLOTS = [
  "10:00 AM", "11:00 AM", "02:00 PM", "04:00 PM", "06:00 PM", "08:00 PM"
];

export default function BookingPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const serviceId = params?.serviceId as string;
  const service = SERVICES[serviceId];

  // Form State
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [email, setEmail] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [isProcessing, setIsProcessing] = useState(false);

  // Auto-fill Email
  useEffect(() => {
    if (user?.email) {
      setEmail(user.email);
    }
  }, [user]);

  // Set default date to today
  useEffect(() => {
    const dates = getNextDays(1);
    if(dates[0]) setSelectedDate(dates[0].fullDate);
  }, []);

  if (!service) {
    return (
        <div className="min-h-screen bg-black flex items-center justify-center text-white">
            <div className="text-center">
                <h1 className="text-2xl font-bold mb-2">Service Not Found</h1>
                <Link href="/plus"><Button>Go Back</Button></Link>
            </div>
        </div>
    );
  }

  // ✅ FIXED: Proper Async Razorpay Integration
  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
        console.log("Starting payment for service:", serviceId);
        
        // 1. Create Order on Server
        const res = await fetch("/api/payment/create-order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ serviceId }),
        });
        
        if (!res.ok) {
            const errorData = await res.json();
            console.error("Order creation failed:", errorData);
            throw new Error(errorData.error || "Failed to create order");
        }
        
        const order = await res.json();
        console.log("Order created:", order);

        if (!order.id) {
            throw new Error("Invalid order response");
        }

        // 2. Check if Razorpay key is available
        const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
        if (!razorpayKey) {
            throw new Error("Razorpay key not configured");
        }

        // 3. Razorpay Options
        const options = {
            key: razorpayKey, 
            amount: order.amount,
            currency: order.currency,
            name: "Babua LMS",
            description: `Booking: ${service.title}`,
            order_id: order.id, 
            handler: function (response: any) {
                console.log("Payment successful:", response);
                alert(`Payment Successful! Payment ID: ${response.razorpay_payment_id}`);
                router.push("/dashboard");
            },
            prefill: {
                name: user?.displayName || "User",
                email: email,
                contact: "9999999999", // Can be dynamic if you collect phone
            },
            theme: {
                color: "#EAB308", // Matches the Gold/Yellow theme
            },
            modal: {
                ondismiss: function() {
                    console.log("Payment modal dismissed");
                    setIsProcessing(false);
                }
            }
        };

        // 4. Check if Razorpay is loaded
        if (typeof (window as any).Razorpay === 'undefined') {
            throw new Error("Razorpay SDK not loaded");
        }

        // 5. Open Razorpay
        const paymentObject = new (window as any).Razorpay(options);
        paymentObject.open();

    } catch (error) {
        console.error("Payment Error:", error);
        alert(error instanceof Error ? error.message : "Something went wrong while initializing payment. Please try again.");
    } finally {
        setIsProcessing(false);
    }
  };

  const nextDays = getNextDays();

  return (
    <AppShell>
      {/* ✅ Added Script for Razorpay */}
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />

      {/* Background Ambience */}
      <div className="fixed top-0 left-0 right-0 h-full bg-[#02040a] -z-50" />
      <div className="fixed top-[-20%] right-0 h-[600px] w-[800px] bg-blue-600/5 blur-[150px] -z-40 pointer-events-none" />

      <Container className="pt-2 sm:pt-4 pb-20">
        
        {/* Back Link */}
        <div className="mb-8">
            <Link href="/plus" className="text-sm text-gray-500 hover:text-white transition-colors flex items-center gap-2">
                ← Back to Services
            </Link>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
            
            {/* --- LEFT: SERVICE SUMMARY --- */}
            <div className="lg:col-span-5 order-2 lg:order-1">
                <Card className="p-8 border-white/10 bg-[#0A0A0A] sticky top-24">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="h-14 w-14 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-3xl">
                            {service.icon}
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Order Summary</p>
                            <h1 className="text-xl font-bold text-white">{service.title}</h1>
                        </div>
                    </div>

                    <div className="py-6 border-t border-b border-white/5 space-y-4">
                        <p className="text-gray-400 leading-relaxed text-sm">
                            {service.description}
                        </p>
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

                {/* Trust Badges */}
                <div className="mt-6 flex items-center justify-center gap-6 opacity-40 grayscale">
                     <span className="text-xs font-bold text-white border border-white px-2 py-1 rounded">UPI</span>
                     <span className="text-xs font-bold text-white border border-white px-2 py-1 rounded">VISA</span>
                     <span className="text-xs font-bold text-white border border-white px-2 py-1 rounded">MasterCard</span>
                </div>
            </div>

            {/* --- RIGHT: BOOKING & PAYMENT FORM --- */}
            <div className="lg:col-span-7 order-1 lg:order-2">
                <div className="max-w-xl">
                    <h2 className="text-3xl font-black text-white mb-2 uppercase tracking-tight">Finalize Booking</h2>
                    <p className="text-gray-400 mb-8">Secure 256-bit encrypted payment gateway.</p>

                    <form onSubmit={handlePayment} className="space-y-8">
                        
                        {/* 1. DATE & TIME PICKER */}
                        {serviceId !== 'weekly-guidance' && serviceId !== 'hackathon' && (
                            <section>
                                <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-4">Select Slot</h3>
                                
                                {/* Date Scroller */}
                                <div className="flex gap-3 overflow-x-auto pb-4 custom-scrollbar mb-4">
                                    {nextDays.map((day) => {
                                        const isSelected = selectedDate === day.fullDate;
                                        return (
                                            <button
                                                key={day.fullDate}
                                                type="button"
                                                onClick={() => setSelectedDate(day.fullDate)}
                                                className={`flex-shrink-0 flex flex-col items-center justify-center w-16 h-20 rounded-xl border transition-all ${
                                                    isSelected 
                                                    ? `bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.3)]` 
                                                    : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:border-white/20"
                                                }`}
                                            >
                                                <span className="text-xs font-medium uppercase">{day.dayName}</span>
                                                <span className="text-xl font-bold">{day.dateNum}</span>
                                            </button>
                                        )
                                    })}
                                </div>

                                {/* Time Grid */}
                                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                                    {TIME_SLOTS.map((time) => {
                                        const isSelected = selectedTime === time;
                                        return (
                                            <button
                                                key={time}
                                                type="button"
                                                onClick={() => setSelectedTime(time)}
                                                className={`py-2 px-1 rounded-lg text-xs font-bold border transition-all ${
                                                    isSelected
                                                    ? `bg-blue-600 border-blue-500 text-white shadow-lg`
                                                    : "bg-[#0A0A0A] border-white/10 text-gray-400 hover:border-white/30"
                                                }`}
                                            >
                                                {time}
                                            </button>
                                        )
                                    })}
                                </div>
                            </section>
                        )}

                        {/* 2. PERSONAL DETAILS */}
                        <section className="space-y-4">
                            <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-2">Your Details</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-gray-500 uppercase">First Name</label>
                                    <input required type="text" placeholder="Babua" className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500/50 transition-colors placeholder:text-gray-700" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-gray-500 uppercase">Last Name</label>
                                    <input required type="text" placeholder="Dev" className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500/50 transition-colors placeholder:text-gray-700" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-gray-500 uppercase">Email Address</label>
                                <input 
                                    required 
                                    type="email" 
                                    placeholder="you@example.com" 
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500/50 transition-colors placeholder:text-gray-700" 
                                />
                            </div>
                        </section>

                        {/* 3. PAYMENT GATEWAY SELECTION */}
                        <section>
                            <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-4">Payment Method</h3>
                            <div className="grid gap-3">
                                
                                {/* UPI Option */}
                                <label className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${paymentMethod === 'upi' ? 'bg-blue-500/10 border-blue-500/50 shadow-[inset_0_0_0_1px_rgba(59,130,246,0.5)]' : 'bg-[#0A0A0A] border-white/10 hover:border-white/20'}`}>
                                    <div className="flex items-center gap-4">
                                        <input type="radio" name="payment" value="upi" checked={paymentMethod === 'upi'} onChange={() => setPaymentMethod('upi')} className="accent-blue-500 h-4 w-4" />
                                        <div className="flex flex-col">
                                            <span className="text-sm font-bold text-white">UPI / QR Code</span>
                                            <span className="text-[10px] text-gray-500">GooglePay, PhonePe, Paytm</span>
                                        </div>
                                    </div>
                                    <span className="text-xl">⚡️</span>
                                </label>

                                {/* Card Option */}
                                <label className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${paymentMethod === 'card' ? 'bg-blue-500/10 border-blue-500/50 shadow-[inset_0_0_0_1px_rgba(59,130,246,0.5)]' : 'bg-[#0A0A0A] border-white/10 hover:border-white/20'}`}>
                                    <div className="flex items-center gap-4">
                                        <input type="radio" name="payment" value="card" checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')} className="accent-blue-500 h-4 w-4" />
                                        <div className="flex flex-col">
                                            <span className="text-sm font-bold text-white">Credit / Debit Card</span>
                                            <span className="text-[10px] text-gray-500">Visa, MasterCard, Rupay</span>
                                        </div>
                                    </div>
                                    <span className="text-xl">💳</span>
                                </label>

                            </div>
                        </section>

                        {/* 4. SUBMIT BUTTON */}
                        <div className="pt-4">
                            <Button 
                                type="submit"
                                fullWidth 
                                size="lg" 
                                className="bg-white text-black hover:bg-gray-200 font-bold h-14 text-lg border-0 shadow-[0_0_30px_-5px_rgba(255,255,255,0.4)] disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={isProcessing}
                            >
                                {isProcessing ? "Processing..." : `Pay ${service.price} & Book Now`}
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