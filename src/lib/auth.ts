import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

const backendBaseUrl =
  process.env.BACKEND_URL ?? process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://127.0.0.1:8000";

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
  },
  providers: [
    CredentialsProvider({
      name: "OTP",
      credentials: {
        phone: { label: "Phone", type: "text" },
        otp: { label: "OTP", type: "text" },
        requestedRole: { label: "Requested Role", type: "text" },
        adminPasscode: { label: "Admin Passcode", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.phone || !credentials?.otp) {
          return null;
        }

        const response = await fetch(`${backendBaseUrl}/api/v1/auth/verify-otp`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phone: credentials.phone,
            otp: credentials.otp,
            requested_role: credentials.requestedRole ?? "worker",
            admin_passcode: credentials.adminPasscode ?? "",
          }),
        });

        if (!response.ok) {
          return null;
        }

        const data = (await response.json()) as {
          access_token: string;
          worker_id: string;
          role?: string;
          token_type: string;
        };

        return {
          id: data.worker_id,
          accessToken: data.access_token,
          role: data.role ?? "worker",
          name: data.worker_id,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.accessToken = user.accessToken as string;
        token.role = user.role as string;
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken as string;
      session.user.role = token.role as string;
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET ?? "pravasicare-dev-secret",
};
