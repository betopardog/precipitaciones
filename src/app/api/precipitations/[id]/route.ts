import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, requireSession } from "@/lib/authz";
import { deleteImage, saveImage } from "@/lib/storage";
import { enforceSameOrigin } from "@/lib/security";
import { idParamSchema, precipitationUpdateSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireSession();
  if ("response" in auth) {
    return auth.response;
  }

  const resolvedParams = await params;
  const parsedId = idParamSchema.safeParse(resolvedParams);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Parámetro inválido." }, { status: 400 });
  }

  const record = await prisma.precipitation.findUnique({
    where: { id: parsedId.data.id },
    select: {
      id: true,
      precipitationDate: true,
      createdAt: true,
      notes: true,
      imageOriginalName: true,
      imageMime: true,
      imageSize: true,
    },
  });

  if (!record) {
    return NextResponse.json({ error: "No encontrado." }, { status: 404 });
  }

  return NextResponse.json({ data: record });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

  const resolvedParams = await params;
  const parsedId = idParamSchema.safeParse(resolvedParams);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Parámetro inválido." }, { status: 400 });
  }

  const contentType = request.headers.get("content-type") ?? "";
  let payload: { precipitationDate?: string; notes?: string } = {};
  let imageFile: File | null = null;

  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    const precipitationDate = formData.get("precipitationDate");
    const notes = formData.get("notes");
    const image = formData.get("image");
    payload = {
      precipitationDate: typeof precipitationDate === "string" ? precipitationDate : undefined,
      notes: typeof notes === "string" ? notes : undefined,
    };
    imageFile = image instanceof File ? image : null;
  } else {
    const body = await request.json().catch(() => null);
    if (body && typeof body === "object") {
      payload = {
        precipitationDate: typeof body.precipitationDate === "string" ? body.precipitationDate : undefined,
        notes: typeof body.notes === "string" ? body.notes : undefined,
      };
    }
  }

  const parsed = precipitationUpdateSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos." }, { status: 400 });
  }
  const existing = await prisma.precipitation.findUnique({
    where: { id: parsedId.data.id },
    select: { imagePath: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "No encontrado." }, { status: 404 });
  }

  try {
    let imageUpdate = {};
    if (imageFile && imageFile.size > 0) {
      const stored = await saveImage(imageFile);
      await deleteImage(existing.imagePath);
      imageUpdate = {
        imagePath: stored.relativePath,
        imageOriginalName: stored.originalName,
        imageMime: stored.mime,
        imageSize: stored.size,
      };
    }

    const updateData: any = {
      notes: parsed.data.notes,
    };

    if (parsed.data.precipitationDate) {
      updateData.precipitationDate = new Date(parsed.data.precipitationDate);
    }

    if (Object.keys(imageUpdate).length > 0) {
      Object.assign(updateData, imageUpdate);
    }

    const updated = await prisma.precipitation.update({
      where: { id: parsedId.data.id },
      data: updateData,
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error("Error updating precipitation:", error);
    const errorMessage = error instanceof Error ? error.message : "No se pudo actualizar el registro.";
    return NextResponse.json(
      { error: errorMessage },
      { status: 400 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

  const resolvedParams = await params;
  const parsedId = idParamSchema.safeParse(resolvedParams);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Parámetro inválido." }, { status: 400 });
  }

  const record = await prisma.precipitation.findUnique({
    where: { id: parsedId.data.id },
    select: { imagePath: true, imageOriginalName: true },
  });

  if (!record) {
    return NextResponse.json({ error: "No encontrado." }, { status: 404 });
  }

  await prisma.precipitation.delete({ where: { id: parsedId.data.id } });
  await deleteImage(record.imagePath);

  return NextResponse.json({
    ok: true,
    imageOriginalName: record.imageOriginalName,
  });
}
