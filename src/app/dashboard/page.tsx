import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { AppHeader } from "@/components/AppHeader";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  return (
    <div className="min-h-screen bg-gray-50">
      <AppHeader
        role={session?.user?.role}
        isAuthenticated={Boolean(session?.user)}
      />
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-10">
        <div className="flex items-center justify-between rounded-lg border bg-white p-6 shadow-sm">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              Panel principal
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              Sesión activa para {session?.user?.email ?? "usuario"} (
              {session?.user?.role ?? "CONSULTA"})
            </p>
          </div>
        </div>
        <div className="rounded-lg border bg-white p-6 text-sm text-gray-600">
          Configuración inicial lista. Ya puedes gestionar precipitaciones.
        </div>
      </div>
    </div>
  );
}
