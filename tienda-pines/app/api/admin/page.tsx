"use client";

import { useEffect, useState } from "react";

export default function AdminPage() {
  const [orders, setOrders] = useState<any[]>([]);

  const load = async () => {
    const res = await fetch("/api/admin/orders");
    const data = await res.json();
    setOrders(data);
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div style={{ padding: 20, maxWidth: 1100, margin: "0 auto" }}>
      <h1>🛠️ Admin - Pedidos</h1>
      <button onClick={load} style={{ padding: "8px 12px", cursor: "pointer" }}>
        Recargar
      </button>

      <div style={{ marginTop: 16, display: "grid", gap: 10 }}>
        {orders.map((o) => (
          <div key={o.id} style={{ border: "1px solid #333", borderRadius: 10, padding: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
              <div>
                <div><b>ID:</b> {o.id}</div>
                <div><b>Cliente:</b> {o.customerFirst} {o.customerLast}</div>
                <div><b>Tel:</b> {o.customerPhone}</div>
              </div>
              <div>
                <div><b>Status:</b> {o.status}</div>
                <div><b>ReservedUntil:</b> {o.reservedUntil ? String(o.reservedUntil) : "-"}</div>
                <div><b>Total:</b> ${o.total}</div>
              </div>
            </div>

            <div style={{ marginTop: 10 }}>
              <b>Items:</b>
              <ul>
                {o.items?.map((it: any) => (
                  <li key={it.id}>
                    {it.name} x{it.qty} — ${it.price}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}