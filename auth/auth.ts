import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "@/database";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [GitHub({ clientId: process.env.NEXT_PUBLIC_GITHUB_PROVIDER_CLIENTID, clientSecret: process.env.NEXT_PUBLIC_GITHUB_PROVIDER_CLIENTSECRET })],
  adapter: DrizzleAdapter(db),
  callbacks: {
    async session({ session, user }) {
      session.user.id = user.id;
      return session;
    },
  },
});
