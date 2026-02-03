"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

  const handleSignOut = async () => {
    try {
      // Limpiar todo el almacenamiento local
      localStorage.clear();
      sessionStorage.clear();

      // Limpiar cookies del lado del cliente
      document.cookie.split(";").forEach((cookie) => {
        const eqPos = cookie.indexOf("=");
        const name = eqPos > -1 ? cookie.substring(0, eqPos).trim() : cookie.trim();
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
      });

      // Cerrar sesión de NextAuth
      await signOut({ redirect: false });

      // Forzar recarga sin caché y redirigir al login
      window.location.href = `${basePath}/login?logout=1&t=${Date.now()}`;
    } catch {
      // Si hay error, forzar redirección de todas formas
      window.location.href = `${basePath}/login?logout=1&t=${Date.now()}`;
    }
  };

  return (
    <button
      type="button"
      onClick={handleSignOut}
      className="rounded-lg bg-red-600 px-5 py-2 text-base font-bold text-white shadow-md hover:bg-red-700 hover:shadow-lg"
    >
      🚪 CERRAR SESIÓN
    </button>
  );
}
