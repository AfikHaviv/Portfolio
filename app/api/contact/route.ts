import { NextResponse } from "next/server";
import { Resend } from "resend";
import { siteConfig } from "@/lib/site-config";

const resend = new Resend(process.env.RESEND_API_KEY);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_SUBJECT_LENGTH = 200;
const MAX_MESSAGE_LENGTH = 5000;

export async function POST(request: Request) {
  try {
    const { subject, email, message, company } = await request.json();

    // Honeypot: a hidden field real visitors never fill in. If it's
    // populated, this was a bot — pretend success without sending anything.
    if (company) {
      return NextResponse.json({ ok: true });
    }

    const isValid =
      typeof subject === "string" &&
      subject.trim().length > 0 &&
      subject.length <= MAX_SUBJECT_LENGTH &&
      typeof email === "string" &&
      EMAIL_REGEX.test(email) &&
      typeof message === "string" &&
      message.trim().length > 0 &&
      message.length <= MAX_MESSAGE_LENGTH;

    if (!isValid) {
      return NextResponse.json(
        { ok: false, error: "Please fill out all fields with valid values." },
        { status: 400 },
      );
    }

    const { error } = await resend.emails.send({
      from: "Portfolio Contact <onboarding@resend.dev>",
      to: siteConfig.contactEmail,
      replyTo: email,
      subject: `[Portfolio] ${subject}`,
      text: `From: ${email}\n\n${message}`,
    });

    if (error) {
      console.error("Failed to send contact email:", error);
      return NextResponse.json(
        { ok: false, error: "Failed to send. Please try again later." },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Unexpected error handling contact form submission:", err);
    return NextResponse.json(
      { ok: false, error: "Something went wrong. Please try again later." },
      { status: 500 },
    );
  }
}
