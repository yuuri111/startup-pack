import Credentials from "next-auth/providers/credentials";
import type { NextAuthOptions } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import prisma from "./server/db";
import { compare } from "bcrypt";
import { z } from "zod";
import type { JWT } from "next-auth/jwt";
import type { AdapterUser } from "next-auth/adapters";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

const config: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      name: "Credentials",
      authorize: async (credentials) => {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !user.hashedPassword) return null;

        const isValid = await compare(password, user.hashedPassword);
        if (!isValid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name ?? undefined,
          image: user.image ?? undefined,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        (token as JWT & { userId?: string }).userId = (user as AdapterUser).id;
      }
      return token;
    },
    async session({ session, token }) {
      const userId = (token as JWT & { userId?: string }).userId;
      if (session.user && userId) {
        session.user.id = userId;
      }
      return session;
    },
  },
};

export default config;
