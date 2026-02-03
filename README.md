## Precipitaciones - Iteración 1

Base inicial para la aplicación de gestión de precipitaciones con autenticación, roles y seguridad reforzada. Esta iteración incluye estructura, Prisma, NextAuth, middleware, headers de seguridad y seed del admin.

## Stack

- Next.js (App Router) + TypeScript + TailwindCSS
- PostgreSQL + Prisma (migraciones y seed)
- NextAuth (Credentials) con sesión JWT

## Por qué JWT en NextAuth

- Sesiones stateless y simples de escalar en Docker.
- Menor dependencia de tablas de sesión y menos I/O.
- Se incluye `role` y `userId` en el token y la sesión mediante callbacks.

## Requisitos previos

- Node.js 20+
- Docker + Docker Compose (para base de datos o despliegue)
- Windows + WSL2 o Ubuntu 24.04

## Configuración de entorno

1) Copia `.env.example` a `.env` y ajusta valores.
2) Asegura `NEXTAUTH_SECRET` con un valor fuerte (32+ chars).

## Desarrollo local (sin Docker)

```bash
npm install
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

Abrir `http://localhost:3000`.

## Desarrollo con Docker (app + db)

```bash
docker compose up --build
```

Luego ejecutar migraciones y seed en el contenedor:

```bash
docker compose exec app npm run prisma:migrate
docker compose exec app npm run prisma:seed
```

## Despliegue en Ubuntu 24.04 (Docker)

```bash
docker compose up --build -d
docker compose exec app npm run prisma:migrate
docker compose exec app npm run prisma:seed
```

## Seguridad aplicada en Iteración 1

- **SQLi**: acceso a DB solo vía Prisma.
- **XSS**: React escapa por defecto, no se usa `dangerouslySetInnerHTML`.
- **CSRF**: NextAuth aplica protección CSRF en sign-in.
- **Sesiones**: cookies HttpOnly y secure en prod, JWT con expiración.
- **Headers**: CSP mínima, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS en producción.
- **RBAC**: middleware protege UI y limita `/admin` a `ADMIN`.

## Estructura relevante

- `prisma/schema.prisma`: modelos `User` y `Precipitation`.
- `prisma/seed.ts`: creación/actualización del ADMIN inicial.
- `src/app/api/auth/[...nextauth]/route.ts`: NextAuth Credentials.
- `middleware.ts`: protección de rutas UI y roles.
- `next.config.ts`: headers de seguridad.

## Próximas iteraciones

- CRUD de precipitaciones y subida/servicio seguro de imágenes.
- UI completa de admin/consulta.
- Reportes CSV/PDF.
