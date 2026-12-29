
"use client";

import { useState, type FormEvent } from "react";

export default function AdminPanel({ products, orders, revenue }: any) {
  const [tab, setTab] = useState("Overview");
  const [list, setList] = useState(products);
  const [editing, setEditing] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    location.href = "/admin/login";
  }

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);

    const r = await fetch("/api/admin/products", {
      method: "POST",
      body: JSON.stringify(Object.fromEntries(f.entries())),
      headers: { "Content-Type": "application/json" },
    });

    if (r.ok) {
      location.reload();
    } else {
      alert("Could not save product");
    }
  }

  function startEdit(p: any) {
    setEditing({ ...p });
  }

  async function saveEdit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);

    try {
      const r = await fetch("/api/admin/products", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });

      if (!r.ok) {
        alert("Could not update product");
        return;
      }

      const updated = await r.json();

      setList((old: any[]) =>
        old.map((p) => (p.id === updated.id ? updated : p))
      );

      setEditing(null);
      alert("Product updated successfully!");
    } catch {
      alert("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <div className="logo">eternal trove.</div>
        <p style={{ fontSize: 10, letterSpacing: ".15em", color: "#aaa" }}>
          ADMIN STUDIO
        </p>

        {["Overview", "Products", "Orders"].map((x) => (
          <a
            key={x}
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setTab(x);
              setEditing(null);
            }}
          >
            {x}
          </a>
        ))}

        <a href="/" target="_blank">View storefront ↗</a>
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            logout();
          }}
        >
          Sign out
        </a>
      </aside>

      <main className="section" style={{ padding: "35px 4%" }}>
        <div className="eyebrow">STORE MANAGEMENT</div>
        <h1 className="serif" style={{ fontSize: 42 }}>{tab}</h1>

        {tab === "Overview" ? (
          <>
            <div className="grid" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
              <div className="stat">
                PAID REVENUE
                <strong>₹{revenue.toLocaleString("en-IN")}</strong>
              </div>
              <div className="stat">
                ORDERS
                <strong>{orders.length}</strong>
              </div>
              <div className="stat">
                PRODUCTS
                <strong>{list.length}</strong>
              </div>
            </div>

            <h2 className="serif" style={{ marginTop: 35 }}>Recent orders</h2>
            <Orders orders={orders.slice(0, 8)} />
          </>
        ) : tab === "Products" ? (
          <>
            <form
              onSubmit={add}
              className="panel form"
              style={{
                maxWidth: "100%",
                gridTemplateColumns: "repeat(2,1fr)",
                marginBottom: 25,
              }}
            >
              <h2 className="serif" style={{ gridColumn: "1/-1" }}>
                Add a product
              </h2>
              <input className="field" name="name" placeholder="Product name" required />
              <input className="field" name="category" placeholder="Category" required />
              <input className="field" name="price" type="number" min="0" placeholder="Price in INR" required />
              <input className="field" name="stock" type="number" min="0" placeholder="Stock quantity" required />
              <input className="field" name="image" placeholder="Image URL" required />
              <textarea className="field" name="description" placeholder="Description" required />
              <button className="btn" style={{ gridColumn: "1/-1" }}>
                Add product
              </button>
            </form>

            {editing && (
              <form
                onSubmit={saveEdit}
                className="panel form"
                style={{
                  maxWidth: "100%",
                  gridTemplateColumns: "repeat(2,1fr)",
                  marginBottom: 25,
                  padding: 20,
                }}
              >
                <h2 className="serif" style={{ gridColumn: "1/-1" }}>
                  Edit product
                </h2>

                <input
                  className="field"
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  placeholder="Product name"
                  required
                />

                <input
                  className="field"
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  placeholder="Category"
                  required
                />

                <input
                  className="field"
                  type="number"
                  min="0"
                  value={editing.price}
                  onChange={(e) => setEditing({ ...editing, price: e.target.value })}
                  placeholder="Price in INR"
                  required
                />

                <input
                  className="field"
                  type="number"
                  min="0"
                  value={editing.stock}
                  onChange={(e) => setEditing({ ...editing, stock: e.target.value })}
                  placeholder="Stock quantity"
                  required
                />

                <input
                  className="field"
                  value={editing.image}
                  onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                  placeholder="Image URL"
                  required
                />

                <textarea
                  className="field"
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  placeholder="Description"
                  required
                />

                <button
                  className="btn"
                  type="submit"
                  disabled={saving}
                  style={{ gridColumn: "1/-1" }}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  className="btn"
                  type="button"
                  onClick={() => setEditing(null)}
                  style={{ gridColumn: "1/-1" }}
                >
                  Cancel
                </button>
              </form>
            )}

            <table className="table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {list.map((p: any) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{p.category}</td>
                    <td>₹{p.price}</td>
                    <td>{p.stock}</td>
                    <td>
                      <button
                        type="button"
                        className="btn"
                        onClick={() => startEdit(p)}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : (
          <Orders orders={orders} />
        )}
      </main>
    </div>
  );
}

function Orders({ orders }: any) {
  return (
    <table className="table">
      <thead>
        <tr>
          <th>Order</th>
          <th>Customer</th>
          <th>Amount</th>
          <th>Payment</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {orders.map((o: any) => (
          <tr key={o.id}>
            <td>{o.id.slice(-8)}</td>
            <td>{o.name}<br />{o.email}</td>
            <td>₹{o.amount.toLocaleString("en-IN")}</td>
            <td>{o.paymentProvider}</td>
            <td>{o.status}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
