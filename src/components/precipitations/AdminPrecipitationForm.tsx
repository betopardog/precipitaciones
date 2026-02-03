"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function AdminPrecipitationForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const today = new Date().toISOString().slice(0, 10);
  const apiBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = event.currentTarget;
    const formData = new FormData(form);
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
    
    // Validar que se seleccionó un archivo
    if (!(image instanceof File) || !image.name) {
      setError("❌ Debes seleccionar una imagen (PNG, JPEG o WEBP).");
      setLoading(false);
      return;
    }
    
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
    
    formData.set("notes", notes);

    try {
      const response = await fetch(`${apiBasePath}/api/precipitations`, {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        const message =
          payload && typeof payload === "object" && "error" in payload
            ? String(payload.error)
            : "No se pudo crear el registro.";
        setError(message);
        return;
      }

      form.reset();
      setPreviewUrl(null);
      setFileName(null);
      router.refresh();
    } catch {
      setError("No se pudo crear el registro.");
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
      className="relative space-y-6 rounded-xl border-2 border-slate-300 bg-white p-8 shadow-lg"
    >
      {loading ? (
        <div className="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-white/90 text-lg font-bold text-slate-700">
          ⏳ Guardando registro...
        </div>
      ) : null}
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-base font-bold text-slate-900">
            📅 Fecha de precipitación *
          </label>
          <input
            type="date"
            name="precipitationDate"
            required
            disabled={loading}
            defaultValue={today}
            className="w-full rounded-lg border-2 border-slate-300 bg-white px-4 py-3 text-base text-slate-900 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:cursor-not-allowed disabled:bg-slate-100"
          />
        </div>
      <div>
        <label className="mb-2 block text-base font-bold text-slate-900">
          🖼️ Archivo Gráfico (Obligatorio) *
        </label>
        <div className="mb-2 rounded-md bg-blue-50 px-3 py-2 text-xs text-blue-800">
          <strong>Formatos permitidos:</strong> PNG, JPEG, WEBP | <strong>Tamaño máximo:</strong> 10 MB
        </div>
        <input
          type="file"
          name="image"
          accept="image/png,image/jpeg,image/webp"
          required
          disabled={loading}
          className="w-full rounded-lg border-2 border-slate-300 bg-white px-3 py-2.5 text-base text-slate-800 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-sm file:font-bold file:text-white hover:file:bg-blue-700 disabled:cursor-not-allowed"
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
      {fileName ? (
        <div className="rounded-lg bg-green-50 px-4 py-3">
          <p className="text-sm font-bold text-green-800">
            ✅ Archivo seleccionado: <span className="font-normal">{fileName}</span>
          </p>
        </div>
      ) : null}
      {previewUrl ? (
        <div className="rounded-lg border-2 border-blue-200 bg-blue-50 p-4">
          <p className="mb-3 text-sm font-bold uppercase text-blue-900">
            👁️ Previsualización de la imagen
          </p>
          <img
            src={previewUrl}
            alt="Previsualización de la gráfica"
            className="max-h-80 w-full rounded-lg object-contain shadow-md"
          />
        </div>
      ) : null}
      <div>
        <label className="mb-2 block text-base font-bold text-slate-900">
          📝 Descripción (Obligatoria) *
        </label>
        <textarea
          name="notes"
          required
          minLength={10}
          maxLength={500}
          disabled={loading}
          placeholder="Describe la precipitación con al menos 10 caracteres (máx. 500)"
          className="w-full rounded-lg border-2 border-slate-300 bg-white px-4 py-3 text-base text-slate-900 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:cursor-not-allowed disabled:bg-slate-100"
          rows={4}
        />
      </div>
      {error ? (
        <div className="rounded-lg border-2 border-red-300 bg-red-50 px-4 py-3 text-base font-semibold text-red-800">
          ⚠️ {error}
        </div>
      ) : null}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 text-lg font-bold text-white shadow-lg hover:from-blue-700 hover:to-blue-800 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {loading ? "⏳ Guardando..." : "✅ Crear Registro de Precipitación"}
      </button>
    </form>
  );
}
