import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";

// Next.js App Router — params harus di-await
export async function PUT(req: NextRequest, context: { params: Promise<{ nik: string }> }) {
  const { nik } = await context.params; // ✅ tunggu promise-nya
  const nikLama = nik;

  try {
    const body = await req.json();
    const nikBaru = body.nik;

    if (body.birthDate && isNaN(Date.parse(body.birthDate))) {
      return NextResponse.json({ message: "Tanggal lahir tidak valid" }, { status: 400 });
    }

    if (nikBaru !== nikLama) {
      const existing = await prisma.user.findUnique({ where: { nik: nikBaru } });
      if (existing) {
        return NextResponse.json({ message: "NIK sudah terdaftar" }, { status: 400 });
      }
    }

    const updated = await prisma.user.update({
      where: { nik: nikLama },
      data: {
        ...body,
        birthDate: body.birthDate ? new Date(body.birthDate) : undefined,
      },
    });

    return NextResponse.json(updated);
  } catch (error: unknown) {
    console.error("PUT /user error:", error);

    if (error instanceof PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ message: "NIK sudah terdaftar" }, { status: 400 });
    }

    return NextResponse.json({ message: "Terjadi Kesalahan" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ nik: string }> }) {
  const { nik } = await context.params; // ✅ tunggu promise-nya
  await prisma.user.delete({ where: { nik } });
  return NextResponse.json({ message: "User deleted" });
}
