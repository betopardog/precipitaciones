# 🚀 Guía de Despliegue en Vercel

## ✅ Estado: LISTO PARA DESPLEGAR

La aplicación está configurada y lista para Vercel.

---

## Paso 1: Subir Código a GitHub

```bash
# En la carpeta del proyecto (C:\precipitaciones)
git init
git add .
git commit -m "Sistema de Precipitaciones - Listo para Vercel"

# Crear repositorio en GitHub y conectar
git remote add origin https://github.com/TU_USUARIO/precipitaciones.git
git branch -M main
git push -u origin main
```

---

## Paso 2: Crear Proyecto en Vercel

1. Ve a **[vercel.com/new](https://vercel.com/new)**
2. Conecta tu cuenta de GitHub
3. Selecciona el repositorio `precipitaciones`
4. **NO hagas deploy todavía** - primero configura el storage

---

## Paso 3: Configurar Neon Postgres (Recomendado)

> ⚠️ Vercel Postgres está deprecado. Usa **Neon** en su lugar.

1. Ve a **[neon.tech](https://neon.tech)** y crea una cuenta
2. Crea un nuevo proyecto: `precipitaciones`
3. Copia la **Connection String**
4. En Vercel, ve a **Settings > Environment Variables**
5. Agrega: `DATABASE_URL` = `tu_connection_string_de_neon`

---

## Paso 4: Configurar Vercel Blob

1. En Vercel Dashboard, ve a **Storage**
2. Click en **"Create"** > **"Blob"**
3. Nombra: `precipitaciones-images`
4. Click **"Create"**
5. Vercel agregará automáticamente `BLOB_READ_WRITE_TOKEN`

---

## Paso 5: Configurar Variables de Entorno

En Vercel **Settings > Environment Variables**, agrega:

| Variable | Valor | Notas |
|----------|-------|-------|
| `DATABASE_URL` | `postgres://...` | De Neon |
| `NEXTAUTH_SECRET` | `genera_uno_seguro` | Usa: `openssl rand -base64 32` |
| `NEXTAUTH_URL` | `https://tu-app.vercel.app` | Tu URL de Vercel |
| `ADMIN_EMAIL` | `admin` | Usuario administrador |
| `ADMIN_PASSWORD` | `TuPassword123!` | **Usa una contraseña segura** |
| `MAX_UPLOAD_MB` | `10` | Límite de archivos |

---

## Paso 6: Desplegar

1. En Vercel, haz click en **"Deploy"**
2. Espera a que termine el build (~2-3 minutos)
3. Vercel ejecutará las migraciones automáticamente

---

## Paso 7: Crear Usuario Admin

Después del primer despliegue, crea el admin:

### Opción A: Usando la API (más fácil)
```bash
curl -X POST https://tu-app.vercel.app/api/setup
```

### Opción B: Usando Vercel CLI
```bash
npm i -g vercel
vercel login
vercel link
vercel env pull .env.local
npx prisma db seed
```

---

## 🎉 ¡Listo!

Tu aplicación estará disponible en:
- **https://tu-app.vercel.app**

Credenciales:
- Usuario: El valor de `ADMIN_EMAIL`
- Contraseña: El valor de `ADMIN_PASSWORD`

---

## Variables de Entorno Completas

```env
# Base de datos Neon
DATABASE_URL="postgres://user:pass@host/db?sslmode=require"

# Blob Storage (automático)
BLOB_READ_WRITE_TOKEN="vercel_blob_..."

# NextAuth
NEXTAUTH_SECRET="tu_secreto_32_caracteres_minimo"
NEXTAUTH_URL="https://tu-app.vercel.app"

# Admin
ADMIN_EMAIL="admin"
ADMIN_PASSWORD="MiPasswordSeguro123!"
MAX_UPLOAD_MB="10"
```

---

## Solución de Problemas

| Error | Solución |
|-------|----------|
| Database connection failed | Verifica `DATABASE_URL` de Neon |
| Blob upload failed | Verifica que creaste Vercel Blob |
| NextAuth error | Verifica `NEXTAUTH_URL` sea exacto |
| Admin login failed | Ejecuta `POST /api/setup` o seed |
| Build failed | Revisa logs en Vercel Dashboard |

---

## Costos Estimados

| Servicio | Gratis | Pro |
|----------|--------|-----|
| Vercel | 100GB bandwidth | $20/mes |
| Neon | 512MB DB | $19/mes |
| Vercel Blob | 1GB | $0.15/GB |

**Total:** $0 para uso básico, ~$40/mes para producción.
