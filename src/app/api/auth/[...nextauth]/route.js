import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { getUserByEmail } from "@/lib/action";

export const authOptions = {
  pages: {
    signIn: "/login",
  },

  providers: [
    CredentialsProvider({
      name: "Login",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },

      async authorize(credentials) {
        // 1. Ambil user dari database
        const user = await getUserByEmail(credentials.email);
        console.log("USER =", user);

        if (!user) return null;

        // 2. Cek password
        const valid = await compare(credentials.password, user.password);
        if (!valid) return null;

        // 3. RETURN → akan masuk ke JWT callback
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role, // ROLE WAJIB ADA
        };
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },

    async session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      return session;
    },
  },

  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as POST, handler as GET };
