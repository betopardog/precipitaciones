"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

type Props = {
  requiredRole?: "ADMIN" | "USER";
};

export function SessionGuard({ requiredRole }: Props) {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    // Verificar sesión cuando el componente se monta o cuando cambia el estado
    if (status === "loading") return;

    if (status === "unauthenticated" || !session?.user) {
      // Sin sesión, redirigir al login
      router.replace("/login");
      return;
    }

    if (requiredRole === "ADMIN" && session.user.role !== "ADMIN") {
      // No tiene el rol requerido
      router.replace("/precipitations");
      return;
    }
  }, [session, status, router, requiredRole]);

  // También verificar cuando la ventana recupera el foco (botón atrás)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        // Forzar verificación de sesión
        router.refresh();
      }
    };

    const handleFocus = () => {
      // Forzar verificación de sesión cuando la ventana recupera el foco
      router.refresh();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleFocus);
    
    // También manejar el evento pageshow (detecta navegación con botón atrás)
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        // La página fue restaurada desde el cache del navegador
        router.refresh();
      }
    };
    window.addEventListener("pageshow", handlePageShow);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, [router]);

  return null;
}
