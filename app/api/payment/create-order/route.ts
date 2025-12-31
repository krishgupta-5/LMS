import { NextResponse } from "next/server";
import Razorpay from "razorpay";

export async function POST(req: Request) {
  try {
    // ✅ FIX: Initialize INSIDE the handler function
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID!, 
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });

    const body = await req.json();
    
    const order = await razorpay.orders.create({
      amount: body.amount * 100, // Amount in paisa
      currency: "INR",
      receipt: "receipt_" + Math.random().toString(36).substring(7),
    });

    return NextResponse.json(order);
  } catch (error) {
    console.error("Payment Error:", error);
    return NextResponse.json({ error: "Error creating order" }, { status: 500 });
  }
}