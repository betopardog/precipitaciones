import { getServerSession, type Session } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";

export type Role = "ADMIN" | "CONSULTA";

type AuthResult =
  | { session: Session }
  | { response: NextResponse };

export async function requireSession(): Promise<AuthResult> {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return {
      response: NextResponse.json({ error: "No autorizado." }, { status: 401 }),
    };
  }
  return { session: session as Session };
}

export function requireRole(session: { user?: { role?: Role } }, role: Role) {
  if (session.user?.role !== role) {
    return NextResponse.json({ error: "No autorizado." }, { status: 403 });
  }
  return null;
}
