import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || "zainnajam2424@gmail.com").toLowerCase();

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  pages: { signIn: "/admin/login" },
  trustHost: true,
  session: { strategy: "jwt" },
  callbacks: {
    async signIn({ user }) {
      // Single-admin allowlist -- only this Google account may reach /admin.
      return !!user.email && user.email.toLowerCase() === ADMIN_EMAIL;
    },
    async session({ session }) {
      return session;
    },
  },
});
