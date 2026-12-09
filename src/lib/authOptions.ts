import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

const API = "https://ecommerce.routemisr.com/api/v1";

interface SignInResponse {
  message?: string;
  token?: string;
  user?: { name?: string; email?: string; role?: string };
}

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET || "freshcart-local-dev-secret-please-change-in-production",
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "FreshCart",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) return null;
        const response = await fetch(API + "/auth/signin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: credentials.email, password: credentials.password }),
        });
        const data = (await response.json().catch(() => ({}))) as SignInResponse;
        if (!response.ok || !data.token || !data.user) {
          throw new Error(data.message || "Incorrect email or password");
        }
        return {
          id: data.user.email || credentials.email,
          name: data.user.name || "",
          email: data.user.email || credentials.email,
          role: data.user.role || "user",
          accessToken: data.token,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.accessToken = user.accessToken;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      session.user = {
        ...session.user,
        name: token.name || "",
        email: token.email || "",
        role: token.role || "user",
      };
      return session;
    },
  },
};
