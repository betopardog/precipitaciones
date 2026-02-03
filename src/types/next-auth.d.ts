import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "ADMIN" | "CONSULTA";
    } & DefaultSession["user"];
  }

  interface User {
    role: "ADMIN" | "CONSULTA";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId: string;
    role: "ADMIN" | "CONSULTA";
  }
}
