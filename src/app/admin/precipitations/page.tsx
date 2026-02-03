import { getServerSession } from "next-auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppHeader } from "@/components/AppHeader";
import { AdminPrecipitationForm } from "@/components/precipitations/AdminPrecipitationForm";
import { DeletePrecipitationButton } from "@/components/precipitations/DeletePrecipitationButton";
import { ImageModal } from "@/components/precipitations/ImageModal";

export default async function AdminPrecipitationsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login");
  }
  if (session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const records = await prisma.precipitation.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

  return (
    <div className="min-h-screen bg-slate-100">
      <AppHeader
        role={session.user.role}
        isAuthenticated={Boolean(session.user)}
      />
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Panel de Administración
            </h1>
            <p className="mt-2 text-base text-slate-600">
              Gestión completa de precipitaciones: crear, ver, editar, descargar y eliminar
            </p>
          </div>
          <div className="rounded-lg bg-blue-50 px-4 py-3">
            <p className="text-sm font-semibold text-blue-900">
              Usuario: {session.user.email}
            </p>
            <p className="text-xs text-blue-700">Rol: {session.user.role}</p>
            <Link
              href="/admin/change-password"
              className="mt-2 inline-block text-xs font-medium text-blue-600 hover:text-blue-800 hover:underline"
            >
              🔐 Cambiar contraseña
            </Link>
          </div>
        </div>

        <div className="rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white shadow-lg">
          <h2 className="text-xl font-bold">📊 Crear Nueva Precipitación</h2>
          <p className="mt-1 text-sm text-blue-100">
            Completa el formulario para registrar una nueva precipitación con su imagen
          </p>
        </div>

        <AdminPrecipitationForm />

        <div className="mt-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">
              Registros Existentes ({records.length})
            </h2>
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-sm text-slate-800">
              <thead className="bg-gradient-to-r from-slate-100 to-slate-200 text-left text-slate-700">
                <tr>
                  <th className="px-4 py-4 font-bold">ID</th>
                  <th className="px-4 py-4 font-bold">Fecha Precipitación</th>
                  <th className="px-4 py-4 font-bold">Fecha Registro</th>
                  <th className="px-4 py-4 font-bold">Archivo</th>
                  <th className="px-4 py-4 font-bold">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr
                    key={record.id}
                    className="border-t border-slate-200 hover:bg-slate-50"
                  >
                    <td className="px-4 py-4">
                      <span className="rounded-full bg-blue-100 px-3 py-1 font-semibold text-blue-800">
                        #{record.id}
                      </span>
                    </td>
                    <td className="px-4 py-4 font-medium">
                      {record.precipitationDate.toLocaleDateString("es-ES", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-4 text-slate-600">
                      {record.createdAt.toLocaleString("es-ES", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                        hour12: false,
                      })}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        {record.imageOriginalName ? (
                          <>
                            <span className="rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-800">
                              ✓ Imagen
                            </span>
                            <div className="max-w-[200px] truncate text-xs text-slate-600">
                              {record.imageOriginalName}
                            </div>
                          </>
                        ) : (
                          <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-semibold text-red-800">
                            ✗ Sin imagen
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <ImageModal
                          imageUrl={`${basePath}/api/precipitations/${record.id}/image`}
                        />
                        <a
                          href={`${basePath}/api/precipitations/${record.id}/image?download=1`}
                          className="rounded-lg bg-green-100 px-3 py-2 text-base font-bold text-green-700 shadow-sm hover:bg-green-200 hover:shadow-md"
                          title="Descargar imagen"
                        >
                          ⬇
                        </a>
                        <a
                          href={`${basePath}/api/precipitations/${record.id}/image?inline=1`}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-lg bg-blue-100 px-3 py-2 text-base font-bold text-blue-700 shadow-sm hover:bg-blue-200 hover:shadow-md"
                          title="Abrir en nueva pestaña"
                        >
                          🗗
                        </a>
                        <Link
                          href={`/precipitations/${record.id}`}
                          className="rounded-lg bg-amber-100 px-3 py-2 text-base font-bold text-amber-700 shadow-sm hover:bg-amber-200 hover:shadow-md"
                          title="Editar registro"
                        >
                          ✏
                        </Link>
                        <DeletePrecipitationButton id={record.id} />
                      </div>
                    </td>
                  </tr>
                ))}
                {!records.length ? (
                  <tr>
                    <td
                      className="px-4 py-10 text-center text-slate-500"
                      colSpan={5}
                    >
                      <div className="flex flex-col items-center gap-3">
                        <div className="text-4xl">📭</div>
                        <p className="text-lg font-semibold">
                          No hay registros aún
                        </p>
                        <p className="text-sm">
                          Usa el formulario de arriba para crear el primer registro
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
