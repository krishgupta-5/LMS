import nodemailer from "nodemailer";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const {
      to,
      userName,
      serviceName,
      meetingLink,
      bookingDate,
      bookingTime,
    } = await req.json();

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.GMAIL_EMAIL,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    });

    await transporter.sendMail({
      from: `"Babua Plus" <${process.env.GMAIL_EMAIL}>`,
      to,
      subject: `Booking Confirmed: ${serviceName}`,
      html: `
        <h2>Hello ${userName} 👋</h2>
        <p>Your <b>${serviceName}</b> is confirmed.</p>
        <p><b>Date:</b> ${bookingDate}</p>
        <p><b>Time:</b> ${bookingTime}</p>
        <p><b>Meeting Link:</b></p>
        <a href="${meetingLink}">${meetingLink}</a>
        <br/><br/>
        <p>Babua Plus Team 🚀</p>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { success: false },
      { status: 500 }
    );
  }
}
