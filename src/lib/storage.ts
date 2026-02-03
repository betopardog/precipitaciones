import path from "path";
import { promises as fs } from "fs";
import crypto from "crypto";

// Vercel Blob - importación dinámica para compatibilidad local
let vercelBlob: typeof import("@vercel/blob") | null = null;

const loadVercelBlob = async () => {
  if (!vercelBlob && process.env.BLOB_READ_WRITE_TOKEN) {
    vercelBlob = await import("@vercel/blob");
  }
  return vercelBlob;
};

const isVercelEnvironment = () => {
  return !!process.env.BLOB_READ_WRITE_TOKEN;
};

const allowedMimeTypes = ["image/png", "image/jpeg", "image/webp"] as const;
const allowedExtensions = [".png", ".jpg", ".jpeg", ".webp"] as const;

const getStorageRoot = () => path.join(process.cwd(), "storage");

const ensureStorageRoot = async () => {
  const root = getStorageRoot();
  await fs.mkdir(root, { recursive: true });
  return root;
};

const getMaxUploadBytes = () => {
  const maxMb = Number(process.env.MAX_UPLOAD_MB ?? "10");
  return Math.max(1, maxMb) * 1024 * 1024;
};

const sniffMagicBytes = (buffer: Uint8Array, mime: string) => {
  if (buffer.length < 12) {
    console.error(`Buffer too small: ${buffer.length} bytes`);
    return false;
  }
  
  if (mime === "image/png") {
    const magic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    const isValid = magic.every((value, index) => buffer[index] === value);
    if (!isValid) {
      const actual = Array.from(buffer.slice(0, 8)).map(b => `0x${b.toString(16).padStart(2, '0')}`).join(' ');
      console.error(`PNG magic bytes mismatch. Expected: 0x89 0x50 0x4e 0x47 0x0d 0x0a 0x1a 0x0a, Got: ${actual}`);
    }
    return isValid;
  }
  if (mime === "image/jpeg") {
    const isValid = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    if (!isValid) {
      const actual = Array.from(buffer.slice(0, 3)).map(b => `0x${b.toString(16).padStart(2, '0')}`).join(' ');
      console.error(`JPEG magic bytes mismatch. Expected: 0xff 0xd8 0xff, Got: ${actual}`);
    }
    return isValid;
  }
  if (mime === "image/webp") {
    const riff = String.fromCharCode(...buffer.slice(0, 4)) === "RIFF";
    const webp = String.fromCharCode(...buffer.slice(8, 12)) === "WEBP";
    const isValid = riff && webp;
    if (!isValid) {
      console.error(`WEBP magic bytes mismatch. RIFF: ${riff}, WEBP: ${webp}`);
    }
    return isValid;
  }
  return false;
};

export type StoredImage = {
  relativePath: string;
  originalName: string;
  mime: string;
  size: number;
};

export const validateUpload = async (file: File) => {
  if (!allowedMimeTypes.includes(file.type as (typeof allowedMimeTypes)[number])) {
    throw new Error("Tipo de archivo no permitido.");
  }

  const extension = path.extname(file.name).toLowerCase();
  if (!allowedExtensions.includes(extension as (typeof allowedExtensions)[number])) {
    throw new Error("Extensión de archivo no permitida.");
  }

  if (file.size > getMaxUploadBytes()) {
    throw new Error("El archivo excede el tamaño permitido.");
  }

  const buffer = new Uint8Array(await file.arrayBuffer());
  
  console.log(`Validating file: ${file.name}, type: ${file.type}, size: ${file.size} bytes`);
  
  if (!sniffMagicBytes(buffer, file.type)) {
    throw new Error(
      `El archivo "${file.name}" no es una imagen válida. ` +
      `Aunque tiene extensión ${path.extname(file.name)}, el contenido interno no corresponde a un archivo de imagen real. ` +
      `Verifica que no sea un archivo renombrado o corrupto.`
    );
  }
};

// Guardar imagen - compatible con Vercel Blob y local
export const saveImage = async (file: File): Promise<StoredImage> => {
  await validateUpload(file);
  
  const extension = path.extname(file.name).toLowerCase();
  const fileName = `${crypto.randomUUID()}${extension}`;

  if (isVercelEnvironment()) {
    // Usar Vercel Blob
    const blob = await loadVercelBlob();
    if (!blob) {
      throw new Error("Vercel Blob no está disponible.");
    }
    
    const { url } = await blob.put(`precipitations/${fileName}`, file, {
      access: "public",
      contentType: file.type,
    });

    return {
      relativePath: url, // En Vercel, guardamos la URL completa
      originalName: file.name,
      mime: file.type,
      size: file.size,
    };
  } else {
    // Usar sistema de archivos local
    const root = await ensureStorageRoot();
    const fullPath = path.join(root, fileName);
    const normalizedRoot = path.resolve(root);
    const normalizedPath = path.resolve(fullPath);

    if (!normalizedPath.startsWith(normalizedRoot)) {
      throw new Error("Ruta inválida.");
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(fullPath, buffer);

    return {
      relativePath: fileName,
      originalName: file.name,
      mime: file.type,
      size: file.size,
    };
  }
};

// Leer imagen - compatible con Vercel Blob y local
export const readImage = async (relativePath: string): Promise<Buffer> => {
  if (isVercelEnvironment() && relativePath.startsWith("http")) {
    // Es una URL de Vercel Blob, hacer fetch
    const response = await fetch(relativePath);
    if (!response.ok) {
      throw new Error("No se pudo leer la imagen desde Vercel Blob.");
    }
    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
  } else {
    // Sistema de archivos local
    const root = getStorageRoot();
    const fullPath = path.join(root, relativePath);
    const normalizedRoot = path.resolve(root);
    const normalizedPath = path.resolve(fullPath);

    if (!normalizedPath.startsWith(normalizedRoot)) {
      throw new Error("Ruta inválida.");
    }

    return fs.readFile(fullPath);
  }
};

// Obtener URL de imagen (para redirección directa en Vercel)
export const getImageUrl = (relativePath: string): string | null => {
  if (relativePath.startsWith("http")) {
    return relativePath; // Ya es una URL de Vercel Blob
  }
  return null; // Es local, necesita servirse por API
};

// Eliminar imagen - compatible con Vercel Blob y local
export const deleteImage = async (relativePath: string) => {
  try {
    if (isVercelEnvironment() && relativePath.startsWith("http")) {
      // Eliminar de Vercel Blob
      const blob = await loadVercelBlob();
      if (blob) {
        await blob.del(relativePath);
      }
    } else {
      // Eliminar de sistema de archivos local
      const root = getStorageRoot();
      const fullPath = path.join(root, relativePath);
      const normalizedRoot = path.resolve(root);
      const normalizedPath = path.resolve(fullPath);
      if (!normalizedPath.startsWith(normalizedRoot)) {
        return;
      }
      await fs.unlink(fullPath);
    }
  } catch {
    // ignore missing file
  }
};
