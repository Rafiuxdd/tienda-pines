"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getCart, removeFromCart, setQty } from "@/lib/cart";

type Product = {
  id: string;
  name: string;
  price: any;
  imageUrl?: string | null;
  stock: number;
  isActive: boolean;
};

export default function CartPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState(getCart());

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

  const subtotal = detailed.reduce((sum, it) => {
    const p = it.product;
    if (!p) return sum;
    return sum + Number(p.price) * it.qty;
  }, 0);

  const hasSoldOutInCart = detailed.some((it) => {
    const p = it.product;
    return !p || p.stock <= 0 || p.isActive === false;
  });

  const refresh = () => setCart(getCart());

  const onQty = (productId: string, qty: number) => {
    setQty(productId, qty);
    refresh();
  };

  const onRemove = (productId: string) => {
    removeFromCart(productId);
    refresh();
  };

  return (
    <div style={{ padding: 20, maxWidth: 900, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ margin: 0 }}>🧺 Carrito</h1>
        <Link href="/" style={{ textDecoration: "none" }}>
          <button style={{ padding: "8px 12px", cursor: "pointer" }}>← Seguir comprando</button>
        </Link>
      </div>

      {cart.length === 0 ? (
        <p style={{ marginTop: 20 }}>Tu carrito está vacío.</p>
      ) : (
        <>
          <div style={{ marginTop: 16, display: "grid", gap: 10 }}>
            {detailed.map((it) => {
              const p = it.product;
              const soldOut = !p || p.stock <= 0 || p.isActive === false;

              return (
                <div key={it.productId} style={{ border: "1px solid #333", borderRadius: 8, padding: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                    <div>
                      <div style={{ fontWeight: 700 }}>{p?.name ?? "Producto no disponible"}</div>
                      <div style={{ marginTop: 6 }}>Precio: ${p?.price ?? "-"}</div>
                      {p?.imageUrl ? (
                        <div style={{ marginTop: 6, fontSize: 12, opacity: 0.8, wordBreak: "break-all" }}>
                          Img: {p.imageUrl}
                        </div>
                      ) : null}

                      {soldOut ? (
                        <div style={{ marginTop: 8, color: "red", fontWeight: 700 }}>
                          AGOTADO — quítalo para poder ordenar
                        </div>
                      ) : null}
                    </div>

                    <div style={{ minWidth: 180, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
                      <label>
                        Cantidad:{" "}
                        <input
                          type="number"
                          min={1}
                          value={it.qty}
                          onChange={(e) => onQty(it.productId, Number(e.target.value))}
                          style={{ width: 70, padding: 6 }}
                        />
                      </label>
                      <button onClick={() => onRemove(it.productId)} style={{ padding: "8px 12px", cursor: "pointer" }}>
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: 16, borderTop: "1px solid #333", paddingTop: 12 }}>
            <div>Subtotal: <b>${subtotal.toFixed(2)}</b></div>

            {hasSoldOutInCart ? (
              <div style={{ marginTop: 10, color: "red" }}>
                Hay productos agotados en tu carrito. Elimínalos para continuar.
              </div>
            ) : null}

            <div style={{ marginTop: 12, display: "flex", gap: 10 }}>
              <Link href="/checkout" style={{ textDecoration: "none" }}>
                <button disabled={hasSoldOutInCart} style={{ padding: "10px 14px", cursor: hasSoldOutInCart ? "not-allowed" : "pointer" }}>
                  Continuar a checkout
                </button>
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}