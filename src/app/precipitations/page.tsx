import { getServerSession } from "next-auth";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppHeader } from "@/components/AppHeader";

type PageProps = {
  searchParams?: Promise<{ from?: string; to?: string }>;
};

export default async function PrecipitationsPage({ searchParams }: PageProps) {
  const session = await getServerSession(authOptions);

  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const from = resolvedSearchParams?.from
    ? new Date(resolvedSearchParams.from)
    : undefined;
  const to = resolvedSearchParams?.to
    ? new Date(resolvedSearchParams.to)
    : undefined;

  const records = await prisma.precipitation.findMany({
    where: {
      precipitationDate: {
        ...(from ? { gte: from } : {}),
        ...(to ? { lte: to } : {}),
      },
    },
    orderBy: { precipitationDate: "desc" },
    take: 50,
  });

  return (
    <div className="min-h-screen bg-slate-100">
      <AppHeader
        role={session?.user?.role}
        isAuthenticated={Boolean(session?.user)}
      />
      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-8">
        <h1 className="text-2xl font-semibold text-slate-900">
          Precipitaciones
        </h1>
        <form className="grid gap-4 rounded-lg border border-slate-200 bg-white p-4 md:grid-cols-3">
          <div>
            <label className="text-sm font-semibold text-slate-800">Desde</label>
            <input
              type="date"
              name="from"
              defaultValue={resolvedSearchParams?.from ?? ""}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-800">Hasta</label>
            <input
              type="date"
              name="to"
              defaultValue={resolvedSearchParams?.to ?? ""}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>
          <div className="flex items-end">
            <button className="rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-300">
              Filtrar
            </button>
          </div>
        </form>
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-sm text-slate-800">
            <thead className="bg-slate-100 text-left text-slate-700">
              <tr>
                <th className="px-4 py-3">Consecutivo</th>
                <th className="px-4 py-3">Fecha de precipitación</th>
                <th className="px-4 py-3">Registro</th>
                <th className="px-4 py-3">Imagen</th>
                <th className="px-4 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id} className="border-t border-slate-200">
                  <td className="px-4 py-3">{record.id}</td>
                  <td className="px-4 py-3">
                    {record.precipitationDate.toLocaleDateString("es-ES", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-3">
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
                  <td className="px-4 py-3">
                    <div className="text-xs text-slate-700">
                      {record.imageOriginalName ?? "—"}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/precipitations/${record.id}`}
                      className="text-blue-700 hover:underline"
                    >
                      Ver detalle
                    </Link>
                  </td>
                </tr>
              ))}
              {!records.length ? (
                <tr>
                  <td className="px-4 py-6 text-slate-600" colSpan={5}>
                    Sin registros en el rango seleccionado.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
