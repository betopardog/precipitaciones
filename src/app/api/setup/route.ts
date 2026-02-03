import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

// Esta API solo funciona si no existe ningún usuario admin
// Se usa para la configuración inicial en Vercel

export async function POST(request: Request) {
  try {
    // Verificar si ya existe un admin
    const existingAdmin = await prisma.user.findFirst({
      where: { role: "ADMIN" },
    });

    if (existingAdmin) {
      return NextResponse.json(
        { error: "Ya existe un administrador configurado." },
        { status: 400 }
      );
    }

    // Obtener credenciales de variables de entorno
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Variables ADMIN_EMAIL y ADMIN_PASSWORD no configuradas." },
        { status: 500 }
      );
    }

    // Crear usuario admin
    const passwordHash = await bcrypt.hash(password, 12);

    const admin = await prisma.user.create({
      data: {
        email,
        passwordHash,
        role: "ADMIN",
        isActive: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Administrador "${admin.email}" creado correctamente.`,
    });
  } catch (error) {
    console.error("Setup error:", error);
    return NextResponse.json(
      { error: "Error al crear el administrador." },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    // Verificar estado de la configuración
    const adminCount = await prisma.user.count({
      where: { role: "ADMIN" },
    });

    return NextResponse.json({
      configured: adminCount > 0,
      message: adminCount > 0 
        ? "Sistema configurado correctamente." 
        : "Sistema no configurado. Ejecute POST /api/setup para crear el administrador.",
    });
  } catch (error) {
    console.error("Setup check error:", error);
    return NextResponse.json(
      { error: "Error al verificar la configuración.", configured: false },
      { status: 500 }
    );
  }
}
