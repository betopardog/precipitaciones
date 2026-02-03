import { getServerSession } from "next-auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppHeader } from "@/components/AppHeader";
import { ImageModal } from "@/components/precipitations/ImageModal";
import { PrecipitationEditForm } from "@/components/precipitations/PrecipitationEditForm";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function PrecipitationDetailPage({ params }: PageProps) {
  const session = await getServerSession(authOptions);

  const resolvedParams = await params;
  const id = Number(resolvedParams.id);
  if (Number.isNaN(id)) {
    redirect("/precipitations");
  }

  const record = await prisma.precipitation.findUnique({
    where: { id },
  });

  if (!record) {
    redirect("/precipitations");
  }

  const apiBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const imageUrl = `${apiBasePath}/api/precipitations/${record.id}/image`;
  const downloadUrl = `${apiBasePath}/api/precipitations/${record.id}/image?download=1`;
  const openUrl = `${apiBasePath}/api/precipitations/${record.id}/image?inline=1`;

  return (
    <div className="min-h-screen bg-gray-50">
      <AppHeader
        role={session?.user?.role}
        isAuthenticated={Boolean(session?.user)}
      />
      <main className="mx-auto flex max-w-4xl flex-col gap-6 px-6 py-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-gray-900">
            Registro #{record.id}
          </h1>
          <Link href="/precipitations" className="text-sm text-blue-600">
            Volver
          </Link>
        </div>
        <div className="rounded-lg border bg-white p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-xs uppercase text-gray-500">
                Fecha de precipitación
              </p>
              <p className="mt-1 text-sm text-gray-900">
                {record.precipitationDate.toLocaleDateString("es-ES", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase text-gray-500">Registrado</p>
              <p className="mt-1 text-sm text-gray-900">
                {record.createdAt.toLocaleString("es-ES", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                  hour12: false,
                })}
              </p>
            </div>
            <div className="md:col-span-2">
              <p className="text-xs uppercase text-gray-500">Notas</p>
              <p className="mt-1 text-sm text-gray-900">
                {record.notes || "Sin notas"}
              </p>
            </div>
            <div className="md:col-span-2 flex items-center gap-2">
              <ImageModal imageUrl={imageUrl} />
              <a
                href={downloadUrl}
                className="rounded-lg bg-green-100 px-3 py-2 text-base font-bold text-green-700 shadow-sm hover:bg-green-200 hover:shadow-md"
                title="Descargar imagen"
              >
                ⬇
              </a>
              <a
                href={openUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg bg-blue-100 px-3 py-2 text-base font-bold text-blue-700 shadow-sm hover:bg-blue-200 hover:shadow-md"
                title="Abrir en nueva pestaña"
              >
                🗗
              </a>
            </div>
          </div>
        </div>

        {session?.user?.role === "ADMIN" ? (
          <PrecipitationEditForm
            id={record.id}
            defaultDate={record.precipitationDate.toISOString().slice(0, 10)}
            defaultNotes={record.notes}
            imageName={record.imageOriginalName}
          />
        ) : null}
      </main>
    </div>
  );
}
