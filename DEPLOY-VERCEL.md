# 🚀 Guía de Despliegue en Vercel

## Requisitos Previos

1. Cuenta en [Vercel](https://vercel.com)
2. Cuenta en [GitHub](https://github.com) (opcional pero recomendado)
3. Repositorio Git con el código

---

## Paso 1: Subir Código a GitHub

```bash
# Inicializar repositorio (si no existe)
git init

# Agregar archivos
git add .

# Crear commit
git commit -m "Preparado para Vercel"

# Conectar con GitHub (crear repo primero en GitHub)
git remote add origin https://github.com/TU_USUARIO/precipitaciones.git

# Subir código
git push -u origin main
```

---

## Paso 2: Crear Proyecto en Vercel

1. Ve a [vercel.com/new](https://vercel.com/new)
2. Conecta tu cuenta de GitHub
3. Selecciona el repositorio `precipitaciones`
4. Click en **"Import"**

---

## Paso 3: Configurar Vercel Postgres

1. En el dashboard de Vercel, ve a **Storage**
2. Click en **"Create Database"**
3. Selecciona **"Postgres"**
4. Nombra tu base de datos: `precipitaciones-db`
5. Click en **"Create"**
6. En la pestaña **".env.local"**, copia las variables
7. Vercel agregará automáticamente `DATABASE_URL` y `POSTGRES_*`

---

## Paso 4: Configurar Vercel Blob (Almacenamiento de Imágenes)

1. En el dashboard de Vercel, ve a **Storage**
2. Click en **"Create Database"**
3. Selecciona **"Blob"**
4. Nombra tu storage: `precipitaciones-images`
5. Click en **"Create"**
6. Vercel agregará automáticamente `BLOB_READ_WRITE_TOKEN`

---

## Paso 5: Configurar Variables de Entorno

Ve a **Settings > Environment Variables** y agrega:

| Variable | Valor | Descripción |
|----------|-------|-------------|
| `NEXTAUTH_SECRET` | `openssl rand -base64 32` | Secreto para sesiones (genera uno nuevo) |
| `NEXTAUTH_URL` | `https://tu-app.vercel.app` | URL de tu aplicación |
| `ADMIN_EMAIL` | `admin` | Usuario administrador |
| `ADMIN_PASSWORD` | `TuContraseñaSegura123` | Contraseña del admin |
| `MAX_UPLOAD_MB` | `10` | Tamaño máximo de archivos |

**Nota:** `DATABASE_URL` y `BLOB_READ_WRITE_TOKEN` se agregan automáticamente.

---

## Paso 6: Ejecutar Migraciones

### Opción A: Desde Vercel CLI

```bash
# Instalar Vercel CLI
npm i -g vercel

# Login
vercel login

# Vincular proyecto
vercel link

# Ejecutar migraciones
vercel env pull .env.local
npx prisma migrate deploy
npx prisma db seed
```

### Opción B: Desde la consola de Vercel

1. Ve a **Settings > Functions**
2. Usa la consola integrada para ejecutar:
   ```
   npx prisma migrate deploy
   npx prisma db seed
   ```

---

## Paso 7: Desplegar

1. En Vercel, ve a **Deployments**
2. Click en **"Redeploy"** o haz push a GitHub
3. Espera a que termine el build
4. ¡Tu aplicación estará disponible!

---

## Variables de Entorno Completas

```env
# Base de datos (automático con Vercel Postgres)
DATABASE_URL="postgres://..."
POSTGRES_URL="postgres://..."
POSTGRES_PRISMA_URL="postgres://..."
POSTGRES_URL_NO_SSL="postgres://..."
POSTGRES_URL_NON_POOLING="postgres://..."
POSTGRES_USER="..."
POSTGRES_HOST="..."
POSTGRES_PASSWORD="..."
POSTGRES_DATABASE="..."

# Blob Storage (automático con Vercel Blob)
BLOB_READ_WRITE_TOKEN="vercel_blob_..."

# NextAuth (configurar manualmente)
NEXTAUTH_SECRET="abc123..."
NEXTAUTH_URL="https://precipitaciones-xxx.vercel.app"

# Aplicación (configurar manualmente)
ADMIN_EMAIL="admin"
ADMIN_PASSWORD="MiContraseñaSegura123"
MAX_UPLOAD_MB="10"
```

---

## Solución de Problemas

### Error: Database connection failed
- Verifica que `DATABASE_URL` esté configurado
- Asegúrate de haber creado Vercel Postgres

### Error: Blob upload failed
- Verifica que `BLOB_READ_WRITE_TOKEN` esté configurado
- Asegúrate de haber creado Vercel Blob

### Error: NextAuth error
- Verifica `NEXTAUTH_SECRET` y `NEXTAUTH_URL`
- `NEXTAUTH_URL` debe ser la URL exacta de tu app

### Error: Admin login failed
- Ejecuta el seed: `npx prisma db seed`
- Verifica `ADMIN_EMAIL` y `ADMIN_PASSWORD`

---

## Comandos Útiles

```bash
# Ver logs
vercel logs

# Ver variables de entorno
vercel env ls

# Agregar variable de entorno
vercel env add VARIABLE_NAME

# Ejecutar comando en producción
vercel --prod
```

---

## Costos Estimados

| Servicio | Plan Gratuito | Plan Pro |
|----------|---------------|----------|
| Vercel (App) | 100GB bandwidth | $20/mes |
| Vercel Postgres | 256MB storage | $0.10/GB |
| Vercel Blob | 1GB storage | $0.15/GB |

**Total estimado:** $0 - $25/mes dependiendo del uso.

---

## Soporte

Si tienes problemas:
1. Revisa los logs en Vercel Dashboard
2. Verifica las variables de entorno
3. Asegúrate de que las migraciones se ejecutaron
