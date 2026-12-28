import { cache } from "react";

import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { authConfig } from "~/server/auth/config";
import { passwordMatches } from "~/server/auth/password";
import { db } from "~/server/db";

// Compared against when the email is unknown, so login timing does not
// reveal whether an account exists. Not a real credential.
const DUMMY_HASH =
  "$2b$12$E.LF46iC68kRuU0oebUIHORu2fKRVzZMPo9LpqcxFOMkjl6BnfyYi";

const { auth: uncachedAuth, handlers, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "Email",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const email =
          typeof credentials?.email === "string"
            ? credentials.email.trim().toLowerCase()
            : "";
        const password =
          typeof credentials?.password === "string" ? credentials.password : "";
        if (!email || !password) return null;

        const user = await db.user.findUnique({ where: { email } });
        const matches = await passwordMatches(
          password,
          user?.passwordHash ?? DUMMY_HASH,
        );
        if (!user || !matches) return null;

        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],
});

const auth = cache(uncachedAuth);

export { auth, handlers, signIn, signOut };
