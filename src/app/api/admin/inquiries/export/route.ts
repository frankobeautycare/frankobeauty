import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { repo } from "@/lib/repo";

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const inquiries = await repo.getInquiries();
  const header = ["Date", "Name", "Company", "Country", "Email", "Phone", "Product", "Message"];
  const rows = inquiries.map((inq) => [inq.date, inq.name, inq.company, inq.country, inq.email, inq.phone, inq.product, inq.message]);
  const csv = [header, ...rows].map((row) => row.map((cell) => csvEscape(String(cell ?? ""))).join(",")).join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="franko-beauty-inquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
