import { clsx, type ClassValue } from "clsx";

// Plain clsx -- no tailwind-merge dependency. clsx only concatenates class
// strings; it doesn't know that e.g. "bg-brand-700" and "bg-white" both set
// background-color, so if a caller ever needs a different color than a
// Button variant provides, the fix is a proper variant (see Button below),
// never a className override that fights the variant's own color classes.
// Which of two conflicting utility classes wins is decided by Tailwind's
// internal stylesheet order, not by where the class appears in this
// string, so overriding colors via className is unreliable by construction
// -- that's what caused a real button to render white-on-white.
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  } catch {
    return iso;
  }
}

export const COUNTRIES = [
  "United States","United Kingdom","Germany","France","Spain","Italy","Netherlands","Canada","Australia",
  "United Arab Emirates","Saudi Arabia","Qatar","Kuwait","South Africa","Nigeria","Egypt","Turkey","Pakistan",
  "India","China","Japan","South Korea","Brazil","Mexico","Poland","Sweden","Norway","Denmark","Belgium",
  "Switzerland","Ireland","Portugal","Greece","Russia","Malaysia","Singapore","Indonesia","Philippines","Other",
];
