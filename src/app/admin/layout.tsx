import { auth, signOut } from "@/auth";
import { AdminNav } from "@/components/admin/admin-nav";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <div className="flex flex-col md:flex-row bg-paper-muted min-h-screen">
      <AdminNav
        signOutAction={async () => {
          "use server";
          await signOut({ redirectTo: "/admin/login" });
        }}
      />
      <div className="flex-1 min-w-0">
        <header className="flex items-center justify-end gap-3 px-6 py-4 border-b border-line bg-white">
          <span className="text-sm text-ink-soft">{session?.user?.email}</span>
          {session?.user?.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={session.user.image} alt="" className="size-8 rounded-full" />
          )}
        </header>
        <main className="p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}
