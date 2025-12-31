import { NextResponse } from "next/server";
import Razorpay from "razorpay";

// 1. Initialize with keys from .env
const razorpay = new Razorpay({
  key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

// 2. Define Prices (Matches your frontend)
const SERVICES_PRICING: Record<string, number> = {
  "mock-interview": 99,
  "resume-review": 99,
  "weekly-guidance": 299,
  "live-job-apply": 199,
  "hackathon": 59,
};

export async function POST(request: Request) {
  try {
    const { serviceId } = await request.json();
    const price = SERVICES_PRICING[serviceId];

    if (!price) {
      return NextResponse.json({ error: "Invalid Service" }, { status: 400 });
    }

    // 3. Create Order
    // Note: Amount must be in 'paise' (multiply by 100)
    const order = await razorpay.orders.create({
      amount: price * 100, 
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });

    return NextResponse.json(order);
  } catch (error) {
    console.error("Razorpay Error:", error);
    return NextResponse.json({ error: "Error creating order" }, { status: 500 });
  }
}