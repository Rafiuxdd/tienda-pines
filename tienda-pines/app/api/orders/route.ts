import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const { customerFirst, customerLast, customerPhone, items } = body;

    if (!customerFirst || !customerLast || !customerPhone || !items?.length) {
      return NextResponse.json({ error: "Datos incompletos" }, { status: 400 });
    }

    const productIds = items.map((i: any) => i.productId);

    const products = await prisma.product.findMany({
      where: {
        id: { in: productIds },
        isActive: true,
      },
    });

    // Validar stock
    for (const item of items) {
      const product = products.find((p) => p.id === item.productId);

      if (!product || product.stock < item.qty) {
        return NextResponse.json(
          { error: `Sin stock: ${product?.name}` },
          { status: 400 }
        );
      }
    }

    // Obtener envío
    const settings = await prisma.settings.findFirst();
    const shippingFee = settings?.shippingFee || 0;

    let subtotal = 0;

    const orderItems = items.map((item: any) => {
      const product = products.find((p) => p.id === item.productId)!;

      subtotal += Number(product.price) * item.qty;

      return {
        productId: product.id,
        qty: item.qty,
        price: Number(product.price),
        name: product.name,
        imageUrl: product.imageUrl,
      };
    });

    const total = subtotal + shippingFee;

    // ⏱️ 30 minutos de reserva
    const reservedUntil = new Date(Date.now() + 30 * 60 * 1000);

    const order = await prisma.order.create({
      data: {
        id: crypto.randomUUID(),
        customerFirst,
        customerLast,
        customerPhone,
        subtotal,
        shippingFee,
        total,
        status: "RESERVED",
        reservedUntil,
        items: {
          create: orderItems,
        },
      },
    });

    // 🔥 APARTAR STOCK (clave)
    for (const item of items) {
      await prisma.product.update({
        where: { id: item.productId },
        data: {
          stock: {
            decrement: item.qty,
          },
        },
      });
    }

    // 📲 Mensaje WhatsApp
const message = `
🧾 Pedido reservado
Nombre: ${customerFirst} ${customerLast}
Tel: ${customerPhone}

Productos:
${orderItems
  .map((i) => `- ${i.name} x${i.qty} = $${i.price * i.qty}\n🖼️ ${i.imageUrl || "Sin imagen"}`)
  .join("\n\n")}

Subtotal: $${subtotal}
Envío: $${shippingFee}
Total: $${total}
`;

    const whatsappUrl = `https://wa.me/${
      process.env.WHATSAPP_OWNER_NUMBER
    }?text=${encodeURIComponent(message)}`;

    return NextResponse.json({
      ok: true,
      orderId: order.id,
      whatsappUrl,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Error al crear pedido" },
      { status: 500 }
    );
  }
}