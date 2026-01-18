import { NextResponse } from "next/server";
import Razorpay from "razorpay";

export const runtime = 'nodejs';

const SERVICES: Record<string, { amount: number }> = {
  "mock-interview": { amount: 99 },
  "resume-review": { amount: 99 },
  "weekly-guidance": { amount: 299 },
  "live-job-apply": { amount: 199 },
  hackathon: { amount: 59 },
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { serviceId } = body;

    if (!serviceId || !SERVICES[serviceId]) {
      return NextResponse.json({ error: "Invalid service" }, { status: 400 });
    }

    // Payment processing disabled - Razorpay removed
    return NextResponse.json(
      { error: "Payment processing is currently unavailable" },
      { status: 503 },
    );
  } catch (error: any) {
    console.error("Payment Error:", error);

    return NextResponse.json(
      { error: "Payment service unavailable" },
      { status: 503 },
    );
  }
}
