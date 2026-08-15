import { AlertCircle } from "lucide-react";
import { signIn } from "@/auth";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) {
  const { callbackUrl, error } = await searchParams;

  return (
    <div className="min-h-screen bg-ink flex items-center justify-center p-6">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-elevated">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-brand-600 to-brand-800 text-white font-display text-lg mb-5">FB</span>
        <h1 className="font-display text-xl text-ink">Franko Beauty Admin</h1>
        <p className="mt-2 text-sm text-ink-soft">Sign in with the authorised Google account to manage products, catalogues and inquiries.</p>

        {error && (
          <p className="mt-4 flex items-center gap-2 justify-center text-xs text-red-600 bg-red-50 rounded-lg py-2 px-3">
            <AlertCircle className="size-3.5" /> That Google account isn&apos;t authorised for this dashboard.
          </p>
        )}

        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: callbackUrl || "/admin" });
          }}
        >
          <button
            type="submit"
            className="mt-6 w-full flex items-center justify-center gap-2.5 rounded-full border border-line bg-white px-5 py-3 text-sm font-medium text-ink hover:border-brand-300 hover:bg-brand-50 transition-colors"
          >
            <svg className="size-4.5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Sign in with Google
          </button>
        </form>
      </div>
    </div>
  );
}
