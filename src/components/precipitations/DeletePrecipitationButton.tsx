"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  id: number;
};

export function DeletePrecipitationButton({ id }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const apiBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

  const onDelete = async () => {
    if (!confirm("¿Seguro que deseas eliminar este registro?")) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${apiBasePath}/api/precipitations/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        const message =
          payload && typeof payload === "object" && "error" in payload
            ? String(payload.error)
            : null;
        if (response.status === 401 || response.status === 403) {
          alert(message ?? "No autorizado para eliminar este registro.");
        } else {
          alert(message ?? "No se pudo eliminar el registro.");
        }
        return;
      }
      const payload = await response.json().catch(() => null);
      const imageName =
        payload && typeof payload === "object" && "imageOriginalName" in payload
          ? String(payload.imageOriginalName || "")
          : "";
      const detail = imageName ? `Archivo eliminado: ${imageName}` : "Registro eliminado.";
      alert(detail);
      router.refresh();
    } catch {
      alert("No se pudo eliminar el registro.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={onDelete}
      disabled={loading}
      className="rounded-lg bg-red-100 px-3 py-2 text-base font-bold text-red-700 shadow-sm hover:bg-red-200 hover:shadow-md disabled:opacity-60"
      title="Eliminar registro"
    >
      {loading ? "⏳" : "🗑"}
    </button>
  );
}
