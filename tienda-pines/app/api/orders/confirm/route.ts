import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const { orderId } = await req.json();

  if (!orderId) {
    return NextResponse.json({ error: "Falta orderId" }, { status: 400 });
  }

  await prisma.order.update({
    where: { id: orderId },
    data: { status: "AWAITING_MESSAGE" },
  });

  return NextResponse.json({ ok: true });
}