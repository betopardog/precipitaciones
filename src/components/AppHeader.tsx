import Link from "next/link";
import { SignOutButton } from "@/components/SignOutButton";

type Props = {
  role?: "ADMIN" | "CONSULTA";
  isAuthenticated?: boolean;
};

export function AppHeader({ role, isAuthenticated }: Props) {
  const signedIn = isAuthenticated ?? Boolean(role);

  return (
    <header className="border-b-4 border-blue-600 bg-gradient-to-r from-slate-800 to-slate-900 shadow-lg">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <nav className="flex items-center gap-6 text-base font-bold">
          <Link 
            href="/precipitations" 
            className="rounded-lg bg-white/10 px-4 py-2 text-white hover:bg-white/20 hover:shadow-md"
          >
            🌧️ Precipitaciones
          </Link>
          {role === "ADMIN" ? (
            <Link 
              href="/admin/precipitations" 
              className="rounded-lg bg-yellow-500 px-4 py-2 text-slate-900 hover:bg-yellow-400 hover:shadow-md"
            >
              ⚙️ ADMINISTRACIÓN
            </Link>
          ) : null}
        </nav>
        {signedIn ? (
          <SignOutButton />
        ) : (
          <Link
            href="/login"
            className="rounded-lg bg-blue-600 px-4 py-2 text-base font-bold text-white hover:bg-blue-700 hover:shadow-md"
          >
            🔐 Ingresar
          </Link>
        )}
      </div>
    </header>
  );
}
