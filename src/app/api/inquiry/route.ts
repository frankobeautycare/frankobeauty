import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { repo } from "@/lib/repo";
import { sendInquiryNotification } from "@/lib/email";

const InquirySchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(200),
  company: z.string().trim().max(200).optional().default(""),
  country: z.string().trim().min(1, "Country is required").max(100),
  email: z.string().trim().email("Enter a valid email"),
  phone: z.string().trim().max(50).optional().default(""),
  product: z.string().trim().max(300).optional().default(""),
  message: z.string().trim().min(1, "Message is required").max(4000),
  // honeypot field -- left empty by real users, filled by bots
  website: z.string().max(0).optional().default(""),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = InquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", issues: parsed.error.flatten() }, { status: 422 });
  }

  const { website, ...input } = parsed.data;
  if (website) {
    // Honeypot triggered -- silently accept without persisting.
    return NextResponse.json({ ok: true });
  }

  try {
    const inquiry = await repo.createInquiry(input);
    await sendInquiryNotification(inquiry);
    return NextResponse.json({ ok: true, id: inquiry.id });
  } catch (err) {
    console.error("[api/inquiry] Failed to save inquiry", err);
    return NextResponse.json({ error: "Could not save inquiry" }, { status: 500 });
  }
}
