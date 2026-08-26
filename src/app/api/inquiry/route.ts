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
  // Honeypot field -- left empty by real users, filled by bots. Deliberately
  // NOT constrained with .max(0) here: that would make Zod itself reject a
  // filled-in value with a 422 before the handler below ever runs, which
  // skips the "pretend it succeeded" response bots expect (and could tip
  // off anything sophisticated enough to notice a validation-error
  // pattern), leaving the intended silent-accept branch below dead code.
  // Accept any string here, then decide what to do with it explicitly.
  website: z.string().optional().default(""),
});

// Best-effort in-memory rate limit: max 5 submissions per IP per 10 minutes.
// This is a real limitation, not a false sense of security -- each
// serverless function instance has its own memory, so on a platform that
// scales horizontally (Vercel included) a determined attacker spread across
// enough cold starts can exceed this. It still stops the common case (a
// script hammering the endpoint from one connection) for free, with no
// extra infrastructure. For real protection under sustained abuse, add
// Vercel's Firewall rate limiting (Pro plan) or an Upstash/Vercel KV-backed
// limiter shared across instances.
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const hits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const timestamps = (hits.get(ip) ?? []).filter((t) => t > windowStart);
  timestamps.push(now);
  hits.set(ip, timestamps);
  // Prevent unbounded growth if a single instance runs for a long time.
  if (hits.size > 5000) hits.clear();
  return timestamps.length > RATE_LIMIT_MAX;
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }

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
