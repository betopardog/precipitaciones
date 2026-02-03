import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, requireSession } from "@/lib/authz";
import { precipitationCreateSchema, precipitationQuerySchema } from "@/lib/validation";
import { saveImage } from "@/lib/storage";
import { enforceSameOrigin } from "@/lib/security";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const auth = await requireSession();
  if ("response" in auth) {
    return auth.response;
  }

  const query = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = precipitationQuerySchema.safeParse(query);
  if (!parsed.success) {
    return NextResponse.json({ error: "Parámetros inválidos." }, { status: 400 });
  }

  const { from, to, page, pageSize } = parsed.data;
  const where: { precipitationDate?: { gte?: Date; lte?: Date } } = {};

  if (from || to) {
    where.precipitationDate = {};
    if (from) {
      where.precipitationDate.gte = new Date(from);
    }
    if (to) {
      where.precipitationDate.lte = new Date(to);
    }
  }

  const [total, data] = await prisma.$transaction([
    prisma.precipitation.count({ where }),
    prisma.precipitation.findMany({
      where,
      orderBy: { precipitationDate: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        precipitationDate: true,
        createdAt: true,
        imageOriginalName: true,
        imageMime: true,
        imageSize: true,
        notes: true,
      },
    }),
  ]);

  return NextResponse.json({ data, total, page, pageSize });
}

export async function POST(request: NextRequest) {
  const sameOrigin = enforceSameOrigin(request);
  if (sameOrigin) {
    return sameOrigin;
  }

  const auth = await requireSession();
  if ("response" in auth) {
    return auth.response;
  }

  const roleResponse = requireRole(auth.session, "ADMIN");
  if (roleResponse) {
    return roleResponse;
  }

  const formData = await request.formData();
  const precipitationDate = formData.get("precipitationDate");
  const notes = formData.get("notes");
  const image = formData.get("image");

  const parsed = precipitationCreateSchema.safeParse({
    precipitationDate,
    notes: typeof notes === "string" ? notes : undefined,
  });

  if (!parsed.success || !(image instanceof File)) {
    return NextResponse.json(
      {
        error: "Datos inválidos.",
        details: parsed.success ? "Archivo inválido." : parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  try {
    const stored = await saveImage(image);
    const record = await prisma.precipitation.create({
      data: {
        precipitationDate: new Date(parsed.data.precipitationDate),
        notes: parsed.data.notes,
        imagePath: stored.relativePath,
        imageOriginalName: stored.originalName,
        imageMime: stored.mime,
        imageSize: stored.size,
        uploadedById: auth.session.user?.id ?? "",
      },
    });

    return NextResponse.json({ data: record }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "No se pudo guardar la imagen.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
