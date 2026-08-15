import { clsx, type ClassValue } from "clsx";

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
