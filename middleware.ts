import { NextResponse } from "next/server";
import { withAuth } from "next-auth/middleware";

export default withAuth(
  (req) => {
    const response = NextResponse.next();
    
    // Headers estrictos para evitar caché del navegador
    // Esto previene que el botón "atrás" muestre contenido protegido
    response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0");
    response.headers.set("Pragma", "no-cache");
    response.headers.set("Expires", "0");
    response.headers.set("Surrogate-Control", "no-store");
    
    // Headers de seguridad adicionales
    response.headers.set("X-Content-Type-Options", "nosniff");
    response.headers.set("X-Frame-Options", "DENY");
    response.headers.set("X-XSS-Protection", "1; mode=block");
    
    return response;
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
        const pathname = req.nextUrl.pathname;
        const effectivePath =
          basePath && pathname.startsWith(basePath)
            ? pathname.slice(basePath.length) || "/"
            : pathname;
        
        // Rutas públicas (listado de precipitaciones)
        const isPublic =
          effectivePath === "/" || 
          effectivePath === "/precipitations" ||
          /^\/precipitations\/\d+$/.test(effectivePath);
        
        if (isPublic) {
          return true;
        }
        
        // Sin token = no autorizado
        if (!token) {
          return false;
        }
        
        // Rutas de admin requieren rol ADMIN
        if (effectivePath.startsWith("/admin")) {
          return token.role === "ADMIN";
        }
        
        return true;
      },
    },
    pages: {
      signIn: "/login",
    },
  }
);

export const config = {
  matcher: [
    // Proteger todas las rutas excepto assets estáticos y API
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
