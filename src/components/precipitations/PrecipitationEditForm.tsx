"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  id: number;
  defaultDate: string;
  defaultNotes?: string | null;
  imageName?: string | null;
};

export function PrecipitationEditForm({
  id,
  defaultDate,
  defaultNotes,
  imageName,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const apiBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    const formData = new FormData(event.currentTarget);
    const notes = String(formData.get("notes") ?? "").trim();
    const image = formData.get("image");
    
    // Validar descripción
    if (!notes) {
      setError("❌ La descripción es obligatoria.");
      setLoading(false);
      return;
    }
    
    if (notes.length < 10) {
      setError("❌ La descripción debe tener al menos 10 caracteres.");
      setLoading(false);
      return;
    }
    
    // Si se seleccionó un archivo nuevo, validarlo
    if (image instanceof File && image.name) {
      // Validar tipo de archivo
      const allowedTypes = ["image/png", "image/jpeg", "image/webp"];
      if (!allowedTypes.includes(image.type)) {
        setError(`❌ Tipo de archivo no permitido. Solo se aceptan PNG, JPEG y WEBP. Archivo seleccionado: ${image.type || "desconocido"}`);
        setLoading(false);
        return;
      }
      
      // Validar extensión
      const allowedExtensions = [".png", ".jpg", ".jpeg", ".webp"];
      const extension = image.name.substring(image.name.lastIndexOf(".")).toLowerCase();
      if (!allowedExtensions.includes(extension)) {
        setError(`❌ Extensión no permitida: ${extension}. Solo se aceptan: .png, .jpg, .jpeg, .webp`);
        setLoading(false);
        return;
      }
      
      // Validar tamaño (10MB máximo)
      const maxSizeMB = 10;
      const maxSizeBytes = maxSizeMB * 1024 * 1024;
      if (image.size > maxSizeBytes) {
        const sizeMB = (image.size / 1024 / 1024).toFixed(2);
        setError(`❌ El archivo es demasiado grande (${sizeMB} MB). Tamaño máximo: ${maxSizeMB} MB.`);
        setLoading(false);
        return;
      }
      
      // Validar que el archivo no esté vacío
      if (image.size === 0) {
        setError("❌ El archivo está vacío. Selecciona una imagen válida.");
        setLoading(false);
        return;
      }
    }
    
    formData.set("notes", notes);

    try {
      const response = await fetch(`${apiBasePath}/api/precipitations/${id}`, {
        method: "PATCH",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        setError(payload?.error ?? "No se pudo actualizar.");
        return;
      }

      router.refresh();
    } catch {
      setError("No se pudo actualizar.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  return (
    <form
      onSubmit={onSubmit}
      className="relative space-y-4 rounded-lg border border-slate-200 bg-white p-6"
    >
      {loading ? (
        <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-white/80 text-sm font-medium text-slate-700">
          Guardando cambios...
        </div>
      ) : null}
      <h3 className="text-sm font-semibold text-slate-800">Editar registro</h3>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-sm font-semibold text-slate-800">
            Fecha de precipitación
          </label>
          <input
            type="date"
            name="precipitationDate"
            defaultValue={defaultDate}
            disabled={loading}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:cursor-not-allowed disabled:bg-slate-100"
          />
        </div>
        <div>
          <label className="text-sm font-semibold text-slate-800">
            Reemplazar imagen (opcional)
          </label>
          <div className="mb-2 mt-1 rounded-md bg-blue-50 px-2 py-1 text-xs text-blue-800">
            <strong>Formatos:</strong> PNG, JPEG, WEBP | <strong>Max:</strong> 10 MB
          </div>
          <input
            type="file"
            name="image"
            accept="image/png,image/jpeg,image/webp"
            disabled={loading}
            className="mt-1 w-full text-sm text-slate-800 file:mr-3 file:rounded-md file:border-0 file:bg-slate-200 file:px-3 file:py-1 file:text-sm file:font-semibold file:text-slate-800 hover:file:bg-slate-300 disabled:cursor-not-allowed"
            onClick={(event) => {
              const target = event.currentTarget;
              target.value = "";
            }}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
              }
              setPreviewUrl(file ? URL.createObjectURL(file) : null);
              setFileName(file?.name ?? null);
            }}
          />
        </div>
      </div>
      <div className="text-xs font-semibold text-slate-700">
        Imagen actual: {imageName ?? "Sin imagen"}
      </div>
      {fileName ? (
        <p className="text-xs font-semibold text-slate-700">
          Archivo seleccionado: {fileName}
        </p>
      ) : null}
      {previewUrl ? (
        <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
          <p className="text-xs font-semibold uppercase text-slate-600">
            Previsualización
          </p>
          <img
            src={previewUrl}
            alt="Previsualización de la gráfica"
            className="mt-2 max-h-64 w-full rounded-md object-contain"
          />
        </div>
      ) : null}
      <div>
        <label className="text-sm font-semibold text-slate-800">
          Notas / Descripción (mínimo 10 caracteres)
        </label>
        <textarea
          name="notes"
          required
          minLength={10}
          maxLength={500}
          defaultValue={defaultNotes ?? ""}
          disabled={loading}
          placeholder="Describe la precipitación con al menos 10 caracteres (máx. 500)"
          className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:cursor-not-allowed disabled:bg-slate-100"
          rows={3}
        />
      </div>
      {error ? (
        <div className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </div>
      ) : null}
      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {loading ? "Guardando..." : "Guardar cambios"}
      </button>
    </form>
  );
}
