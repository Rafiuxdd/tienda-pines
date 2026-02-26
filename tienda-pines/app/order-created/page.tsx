"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { clearCart } from "@/lib/cart";

export default function OrderCreatedPage() {
  const [orderId, setOrderId] = useState<string>("");
  const [whatsUrl, setWhatsUrl] = useState<string>("");
  const [status, setStatus] = useState<"idle" | "confirming" | "confirmed" | "error">("idle");
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oid = params.get("orderId") || "";
    setOrderId(oid);

    const url = sessionStorage.getItem("last_whatsapp_url") || "";
    setWhatsUrl(url);

    // ya se creó el pedido, limpiamos carrito aquí para evitar doble reserva
    clearCart();
  }, []);

  const openWhatsApp = () => {
    if (!whatsUrl) {
      alert("No se encontró el link de WhatsApp. Vuelve al carrito y reserva de nuevo.");
      return;
    }
    window.location.href = whatsUrl;
  };

  const confirmSent = async () => {
    if (!orderId) return;

    setStatus("confirming");
    setError("");

    try {
      const res = await fetch("/api/orders/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setStatus("error");
        setError(data?.error || "No se pudo confirmar.");
        return;
      }

      setStatus("confirmed");
    } catch {
      setStatus("error");
      setError("Error de red.");
    }
  };

  return (
    <div style={{ padding: 20, maxWidth: 850, margin: "0 auto" }}>
      <h1>✅ Pedido creado</h1>

      <p>
        Tu pedido fue reservado. <b>Si no confirmas, se libera automáticamente en 30 min.</b>
      </p>

      <div style={{ border: "1px solid #333", borderRadius: 10, padding: 12 }}>
        <div><b>Pedido:</b> {orderId || "(no disponible)"}</div>

        <div style={{ marginTop: 12, display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button onClick={openWhatsApp} style={{ padding: "10px 14px", cursor: "pointer" }}>
            Abrir WhatsApp (enviar mensaje)
          </button>

          <button
            onClick={confirmSent}
            disabled={!orderId || status === "confirming" || status === "confirmed"}
            style={{ padding: "10px 14px", cursor: "pointer" }}
          >
            {status === "confirming" ? "Confirmando..." : status === "confirmed" ? "✅ Confirmado" : "Ya envié el mensaje"}
          </button>

          <Link href="/" style={{ textDecoration: "none" }}>
            <button style={{ padding: "10px 14px", cursor: "pointer" }}>
              Volver a la tienda
            </button>
          </Link>
        </div>

        {status === "confirmed" ? (
          <p style={{ marginTop: 12 }}>
            Perfecto. En breve te contactamos para confirmar método de pago y entrega.
          </p>
        ) : null}

        {status === "error" ? (
          <p style={{ marginTop: 12, color: "red" }}>{error}</p>
        ) : null}
      </div>
    </div>
  );
}