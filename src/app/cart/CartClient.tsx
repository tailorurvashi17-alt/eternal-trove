
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Item = {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
};

export default function CartClient() {
  const [items, setItems] = useState<Item[]>([]);
  const [stock, setStock] = useState<Record<string, number>>({});
  const [stockLoaded, setStockLoaded] = useState(false);
  const [stockError, setStockError] = useState("");

  useEffect(() => {
    async function loadCart() {
      const cart: Item[] = JSON.parse(
        localStorage.getItem("et_cart") || "[]"
      );

      setItems(cart);

      if (cart.length === 0) {
        setStockLoaded(true);
        return;
      }

      try {
        const response = await fetch("/api/cart-stock", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ids: [...new Set(cart.map((item) => item.id))],
          }),
        });

        if (!response.ok) throw new Error("Stock check failed");

        const data = await response.json();

        const stockMap: Record<string, number> = {};

        for (const product of data.products) {
          stockMap[product.id] = product.stock;
        }

        setStock(stockMap);
      } catch {
        setStockError("Unable to check stock. Please refresh the page.");
      } finally {
        setStockLoaded(true);
      }
    }

    loadCart();
  }, []);

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  function save(updatedItems: Item[]) {
    setItems(updatedItems);
    localStorage.setItem("et_cart", JSON.stringify(updatedItems));
    window.dispatchEvent(new Event("cart-updated"));
  }

  function increase(id: string) {
    const available = stock[id] ?? 0;
    const item = items.find((x) => x.id === id);

    if (!item || item.quantity >= available) return;

    save(
      items.map((x) =>
        x.id === id ? { ...x, quantity: x.quantity + 1 } : x
      )
    );
  }

  function decrease(id: string) {
    save(
      items.map((x) =>
        x.id === id
          ? { ...x, quantity: Math.max(1, x.quantity - 1) }
          : x
      )
    );
  }

  const hasStockProblem = items.some(
    (item) => (stock[item.id] ?? 0) < item.quantity
  );

  if (items.length === 0) {
    return (
      <p className="muted">
        Your bag is waiting for something beautiful.{" "}
        <Link href="/shop">Explore the collection ↗</Link>
      </p>
    );
  }

  return (
    <>
      {!stockLoaded && <p className="muted">Checking product availability...</p>}

      {stockError && (
        <p style={{ color: "#b42318" }}>{stockError}</p>
      )}

      <div style={{ display: "grid", gap: 18 }}>
        {items.map((item) => {
          const available = stock[item.id] ?? 0;
          const outOfStock = stockLoaded && available === 0;
          const insufficient =
            stockLoaded && item.quantity > available;

          return (
            <div
              key={item.id}
              className="panel"
              style={{ display: "flex", gap: 18, alignItems: "center" }}
            >
              <img
                src={item.image}
                alt={item.name}
                style={{ width: 90, height: 105, objectFit: "cover" }}
              />

              <div style={{ flex: 1 }}>
                <b>{item.name}</b>

                <p>₹{item.price.toLocaleString("en-IN")}</p>

                {stockLoaded && (
                  <p
                    style={{
                      color: outOfStock || insufficient ? "#b42318" : "#36734a",
                      fontSize: 13,
                    }}
                  >
                    {outOfStock
                      ? "Out of Stock"
                      : insufficient
                      ? `Only ${available} available. Please reduce quantity.`
                      : `In stock: ${available}`}
                  </p>
                )}

                <button
                  onClick={() => decrease(item.id)}
                  disabled={item.quantity <= 1}
                >
                  −
                </button>{" "}
                {item.quantity}{" "}
                <button
                  onClick={() => increase(item.id)}
                  disabled={!stockLoaded || item.quantity >= available}
                >
                  +
                </button>
              </div>

              <button
                onClick={() =>
                  save(items.filter((x) => x.id !== item.id))
                }
              >
                Remove
              </button>
            </div>
          );
        })}
      </div>

      <div style={{ textAlign: "right", marginTop: 28 }}>
        <h2 className="serif">
          Total ₹{total.toLocaleString("en-IN")}
        </h2>

        {stockLoaded && hasStockProblem && (
          <p style={{ color: "#b42318" }}>
            Please update your quantities before checkout.
          </p>
        )}

        {stockLoaded && !stockError && !hasStockProblem ? (
          <Link className="btn" href="/checkout">
            Continue to checkout
          </Link>
        ) : (
          <button className="btn" disabled>
            Continue to checkout
          </button>
        )}
      </div>
    </>
  );
}
