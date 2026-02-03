import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { idParamSchema } from "@/lib/validation";
import { readImage, getImageUrl } from "@/lib/storage";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const parsedId = idParamSchema.safeParse(await params);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Parámetro inválido." }, { status: 400 });
  }

  const record = await prisma.precipitation.findUnique({
    where: { id: parsedId.data.id },
    select: {
      imagePath: true,
      imageMime: true,
      imageOriginalName: true,
      imageSize: true,
    },
  });

  if (!record) {
    return NextResponse.json({ error: "No encontrado." }, { status: 404 });
  }

  try {
    const download = request.nextUrl.searchParams.get("download") === "1";
    const inline = request.nextUrl.searchParams.get("inline") === "1";
    
    // Si es una URL de Vercel Blob y no es descarga, redirigir directamente
    const blobUrl = getImageUrl(record.imagePath);
    if (blobUrl && !download) {
      return NextResponse.redirect(blobUrl);
    }

    // Leer y servir la imagen
    const buffer = await readImage(record.imagePath);
    const dispositionType = download ? "attachment" : "inline";
    const safeName = encodeURIComponent(record.imageOriginalName || "grafica");

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": record.imageMime,
        "Content-Length": String(record.imageSize),
        "Content-Disposition": `${dispositionType}; filename="${safeName}"`,
        "Cache-Control": "private, max-age=0, must-revalidate",
      },
    });
  } catch (error) {
    console.error("Error reading image:", error);
    return NextResponse.json({ error: "No se pudo leer la imagen." }, { status: 404 });
  }
}
