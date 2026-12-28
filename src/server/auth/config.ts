import { type DefaultSession, type NextAuthConfig } from "next-auth";

declare module "next-auth" {
  interface Session extends DefaultSession {
    user: {
      id: string;
    } & DefaultSession["user"];
  }
}

/**
 * Edge-safe config used by middleware. Credentials live in the Node auth
 * handler so this file does not import Prisma or bcrypt.
 */
export const authConfig = {
  trustHost: true,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    session: ({ session, token }) => ({
      ...session,
      user: {
        ...session.user,
        id: token.sub ?? "",
      },
    }),
    authorized: ({ auth, request }) => {
      const { pathname } = request.nextUrl;
      if (pathname.startsWith("/api/auth")) return true;
      if (pathname === "/api/register") return true;

      if (pathname === "/login" || pathname === "/register") {
        if (auth?.user) {
          return Response.redirect(new URL("/", request.nextUrl));
        }
        return true;
      }

      return !!auth?.user;
    },
  },
} satisfies NextAuthConfig;
