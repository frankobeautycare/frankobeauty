"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { COUNTRIES } from "@/lib/utils";

type Status = "idle" | "loading" | "success" | "error";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function InquiryForm() {
  const searchParams = useSearchParams();
  const presetProduct = searchParams.get("product") ?? "";
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());

    const nextErrors: Record<string, string> = {};
    if (!String(data.name || "").trim()) nextErrors.name = "Required";
    const email = String(data.email || "").trim();
    if (!email) nextErrors.email = "Required";
    else if (!EMAIL_PATTERN.test(email)) nextErrors.email = "Enter a valid email address";
    if (!String(data.country || "").trim()) nextErrors.country = "Required";
    if (!String(data.message || "").trim()) nextErrors.message = "Required";
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    setErrorMessage("");
    setStatus("loading");

    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        // Surface server-side validation issues (e.g. an edge case the
        // client check missed) instead of a generic failure message, so a
        // fixable mistake doesn't look like a broken form.
        if (res.status === 422) {
          const body = await res.json().catch(() => null);
          const fieldErrors = body?.issues?.fieldErrors as Record<string, string[]> | undefined;
          if (fieldErrors) {
            const flattened: Record<string, string> = {};
            for (const [key, messages] of Object.entries(fieldErrors)) {
              if (messages?.[0]) flattened[key] = messages[0];
            }
            if (Object.keys(flattened).length > 0) {
              setErrors(flattened);
              setStatus("idle");
              return;
            }
          }
        }
        throw new Error("Request failed");
      }
      setStatus("success");
      form.reset();
    } catch {
      setErrorMessage("Something went wrong. Please try again or email us directly.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-center text-center py-10">
        <CheckCircle2 className="size-12 text-brand-600 mb-4" />
        <h3 className="font-display text-xl text-ink mb-2">Inquiry sent</h3>
        <p className="text-ink-soft max-w-sm">Thank you — our export team will respond within one business day.</p>
        <Button className="mt-6" variant="secondary" onClick={() => setStatus("idle")}>Send another inquiry</Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {presetProduct && (
        <div className="rounded-xl bg-brand-50 border border-brand-100 px-4 py-3 text-sm text-brand-800">
          Inquiring about: <span className="font-medium">{presetProduct}</span>
        </div>
      )}
      <input type="hidden" name="product" value={presetProduct} />

      {/* Honeypot: real users never see or fill this in (off-screen + hidden
          from assistive tech), so any submission with it filled in is
          almost certainly a bot -- the API route rejects it silently. */}
      <div className="absolute -left-[9999px] top-auto size-px overflow-hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input type="text" id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <Field label="Full Name" name="name" required error={errors.name} />
        <Field label="Company" name="company" />
      </div>
      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-ink mb-1.5">
            Country <span className="text-brand-600">*</span>
          </label>
          <select
            name="country"
            required
            className={`w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand-300 ${errors.country ? "border-red-300" : "border-line"}`}
          >
            <option value="">Select country</option>
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          {errors.country && <p className="mt-1 text-xs text-red-600">{errors.country}</p>}
        </div>
        <Field label="Phone" name="phone" type="tel" />
      </div>
      <Field label="Email" name="email" type="email" required error={errors.email} />
      <div>
        <label className="block text-sm font-medium text-ink mb-1.5">
          Message <span className="text-brand-600">*</span>
        </label>
        <textarea
          name="message"
          required
          rows={5}
          placeholder="Tell us about the products, quantities and timeline you're inquiring about…"
          className={`w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-soft/60 focus:outline-none focus:ring-2 focus:ring-brand-300 ${errors.message ? "border-red-300" : "border-line"}`}
        />
        {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message}</p>}
      </div>

      {status === "error" && (
        <p className="flex items-center gap-2 text-sm text-red-600">
          <AlertCircle className="size-4" /> {errorMessage}
        </p>
      )}

      <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={status === "loading"}>
        {status === "loading" && <Loader2 className="size-4 animate-spin" />}
        {status === "loading" ? "Sending…" : "Submit Inquiry"}
      </Button>
    </form>
  );
}

function Field({ label, name, type = "text", required, error }: { label: string; name: string; type?: string; required?: boolean; error?: string }) {
  return (
    <div>
      <label className="block text-sm font-medium text-ink mb-1.5">
        {label} {required && <span className="text-brand-600">*</span>}
      </label>
      <input
        type={type}
        name={name}
        required={required}
        className={`w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-soft/60 focus:outline-none focus:ring-2 focus:ring-brand-300 ${error ? "border-red-300" : "border-line"}`}
      />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
