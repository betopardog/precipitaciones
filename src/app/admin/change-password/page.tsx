"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signOut } from "next-auth/react";

export default function ChangePasswordPage() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    // Validaciones del lado del cliente
    if (!currentPassword) {
      setError("Ingresa tu contraseña actual.");
      setLoading(false);
      return;
    }

    if (newPassword.length < 6) {
      setError("La nueva contraseña debe tener al menos 6 caracteres.");
      setLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "No se pudo cambiar la contraseña.");
        return;
      }

      setSuccess("✅ Contraseña actualizada correctamente. Serás redirigido al login...");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      // Cerrar sesión después de 2 segundos para que inicie con la nueva contraseña
      setTimeout(() => {
        signOut({ callbackUrl: "/login" });
      }, 2000);
    } catch {
      setError("Error de conexión. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto flex max-w-md flex-col gap-6 px-6 py-16">
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-semibold text-slate-900">
              🔐 Cambiar Contraseña
            </h1>
            <Link
              href="/admin/precipitations"
              className="text-sm text-blue-600 hover:underline"
            >
              ← Volver
            </Link>
          </div>
          <p className="mt-2 text-sm text-slate-700">
            Ingresa tu contraseña actual y la nueva contraseña.
          </p>

          <form className="mt-6 space-y-4" onSubmit={onSubmit}>
            <div>
              <label
                htmlFor="currentPassword"
                className="text-sm font-medium text-slate-800"
              >
                Contraseña Actual
              </label>
              <input
                id="currentPassword"
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200"
                type="password"
                autoComplete="current-password"
                required
                placeholder="Ingresa tu contraseña actual"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                disabled={loading}
              />
            </div>

            <div>
              <label
                htmlFor="newPassword"
                className="text-sm font-medium text-slate-800"
              >
                Nueva Contraseña
              </label>
              <input
                id="newPassword"
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                placeholder="Mínimo 6 caracteres"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                disabled={loading}
              />
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="text-sm font-medium text-slate-800"
              >
                Confirmar Nueva Contraseña
              </label>
              <input
                id="confirmPassword"
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                placeholder="Repite la nueva contraseña"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
              />
            </div>

            {error ? (
              <div className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">
                ❌ {error}
              </div>
            ) : null}

            {success ? (
              <div className="rounded-md border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-800">
                {success}
              </div>
            ) : null}

            <button
              className="w-full rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:opacity-60"
              type="submit"
              disabled={loading}
            >
              {loading ? "Guardando..." : "Cambiar Contraseña"}
            </button>
          </form>

          <div className="mt-4 rounded-md bg-amber-50 border border-amber-200 px-3 py-2">
            <p className="text-xs text-amber-800">
              <strong>Nota:</strong> Después de cambiar tu contraseña, se cerrará la sesión automáticamente y deberás iniciar sesión con la nueva contraseña.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
