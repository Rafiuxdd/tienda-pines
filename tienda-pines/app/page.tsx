"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { addToCart, getCart } from "@/lib/cart";

type Product = {
  id: string;
  name: string;
  price: any;
  imageUrl?: string | null;
  stock: number;
  isActive: boolean;
};

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => setProducts(data));
  }, []);

  const refreshCartCount = () => {
    const cart = getCart();
    const total = cart.reduce((sum, it) => sum + it.qty, 0);
    setCartCount(total);
  };

  useEffect(() => {
    fetch("/api/cleanup-reservations");
    refreshCartCount();
    const onStorage = () => refreshCartCount();
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const onAdd = (id: string) => {
    addToCart(id, 1);
    refreshCartCount();
  };

  return (
    <div style={{ padding: 20, maxWidth: 900, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ margin: 0 }}>🛒 Tienda de Pines</h1>
        <Link href="/cart" style={{ textDecoration: "none" }}>
          <button style={{ padding: "8px 12px", cursor: "pointer" }}>
            Ver carrito ({cartCount})
          </button>
        </Link>
      </div>

      <div style={{ marginTop: 20, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
        {products.map((p) => (
          <div key={p.id} style={{ border: "1px solid #333", borderRadius: 8, padding: 12 }}>
            <div style={{ fontWeight: 700 }}>{p.name}</div>
            <div style={{ marginTop: 6 }}>Precio: ${p.price}</div>

            {p.stock === 0 ? (
              <div style={{ marginTop: 10, color: "red", fontWeight: 700 }}>AGOTADO</div>
            ) : (
              <button onClick={() => onAdd(p.id)} style={{ marginTop: 10, padding: "8px 12px", cursor: "pointer" }}>
                Agregar al carrito
              </button>
            )}

            {p.imageUrl ? (
              <div style={{ marginTop: 10, fontSize: 12, opacity: 0.8, wordBreak: "break-all" }}>
                Img: {p.imageUrl}
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}