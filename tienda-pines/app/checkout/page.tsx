"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { clearCart, getCart } from "@/lib/cart";

type Product = {
  id: string;
  name: string;
  price: any;
  imageUrl?: string | null;
  stock: number;
  isActive: boolean;
};

export default function CheckoutPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart] = useState(getCart());

  const [customerFirst, setCustomerFirst] = useState("");
  const [customerLast, setCustomerLast] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((data) => setProducts(data));
  }, []);

  const productMap = useMemo(() => {
    const m = new Map<string, Product>();
    products.forEach((p) => m.set(p.id, p));
    return m;
  }, [products]);

  const detailed = cart.map((it) => ({ ...it, product: productMap.get(it.productId) }));

  const hasSoldOutInCart = detailed.some((it) => {
    const p = it.product;
    return !p || p.stock <= 0 || p.isActive === false;
  });

  const subtotal = detailed.reduce((sum, it) => {
    const p = it.product;
    if (!p) return sum;
    return sum + Number(p.price) * it.qty;
  }, 0);

  const onReserve = async () => {
    setErr(null);

    if (!customerFirst.trim() || !customerLast.trim() || !customerPhone.trim()) {
      setErr("Completa nombre, apellido y teléfono.");
      return;
    }

    if (cart.length === 0) {
      setErr("Tu carrito está vacío.");
      return;
    }

    if (hasSoldOutInCart) {
      setErr("Hay productos agotados en tu carrito. Regresa y elimínalos.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerFirst,
          customerLast,
          customerPhone,
          items: cart,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setErr(data?.error || "No se pudo crear el pedido.");
        setLoading(false);
        return;
      }

      const data = await res.json();
      const url = data.url || data.whatsappUrl;
      if (!url) {
        setErr("Pedido creado, pero no se generó el link de WhatsApp.");
        setLoading(false);
        return;
      }

      // Limpia carrito y abre WhatsApp
      clearCart();
      sessionStorage.setItem("last_whatsapp_url", url);
window.location.href = `/order-created?orderId=${encodeURIComponent(data.orderId || data.orderId)}`;
    } catch {
      setErr("Error de red.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 20, maxWidth: 900, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ margin: 0 }}>✅ Checkout</h1>
        <Link href="/cart" style={{ textDecoration: "none" }}>
          <button style={{ padding: "8px 12px", cursor: "pointer" }}>← Volver al carrito</button>
        </Link>
      </div>

      <div style={{ marginTop: 16, display: "grid", gap: 10 }}>
        <label>
          Nombre:
          <input value={customerFirst} onChange={(e) => setCustomerFirst(e.target.value)} style={{ width: "100%", padding: 8, marginTop: 6 }} />
        </label>
        <label>
          Apellido:
          <input value={customerLast} onChange={(e) => setCustomerLast(e.target.value)} style={{ width: "100%", padding: 8, marginTop: 6 }} />
        </label>
        <label>
          Teléfono (con código país si puedes, ej: 5037xxxxxxx):
          <input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} style={{ width: "100%", padding: 8, marginTop: 6 }} />
        </label>
      </div>

      <div style={{ marginTop: 16, borderTop: "1px solid #333", paddingTop: 12 }}>
        <div style={{ fontWeight: 700 }}>Resumen:</div>
        <ul>
          {detailed.map((it) => (
            <li key={it.productId}>
              {it.product?.name ?? "Producto"} x{it.qty} — ${it.product ? Number(it.product.price) * it.qty : "-"}
            </li>
          ))}
        </ul>
        <div>Subtotal: <b>${subtotal.toFixed(2)}</b></div>
        <div style={{ marginTop: 10, opacity: 0.8 }}>
          (El total final incluye envío fijo desde la base de datos, lo verás en el WhatsApp.)
        </div>

        {err ? <div style={{ marginTop: 10, color: "red" }}>{err}</div> : null}

        <button
          onClick={onReserve}
          disabled={loading}
          style={{ marginTop: 12, padding: "10px 14px", cursor: loading ? "not-allowed" : "pointer" }}
        >
          {loading ? "Creando pedido..." : "Reservar y abrir WhatsApp"}
        </button>
      </div>
    </div>
  );
}