import { NextResponse } from "next/server";
import Razorpay from "razorpay";

export const runtime = "nodejs";

const SERVICES: Record<string, { amount: number }> = {
  "mock-interview": { amount: 99 },
  "resume-review": { amount: 99 },
  "weekly-guidance": { amount: 299 },
  "live-job-apply": { amount: 199 },
  "hackathon": { amount: 59 },
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { serviceId } = body;

    if (!serviceId || !SERVICES[serviceId]) {
      return NextResponse.json(
        { error: "Invalid service" },
        { status: 400 }
      );
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });

    const order = await razorpay.orders.create({
      amount: SERVICES[serviceId].amount * 100,
      currency: "INR",
      receipt: `receipt_${serviceId}_${Date.now()}`,
    });

    return NextResponse.json(order);
  } catch (error: any) {
    console.error("Razorpay Error:", {
      message: error?.message,
      statusCode: error?.statusCode,
      error: error?.error,
    });

    return NextResponse.json(
      { error: error?.error || error?.message },
      { status: 500 }
    );
  }
}
