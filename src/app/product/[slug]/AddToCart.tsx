
"use client";

import { useState } from "react";

export default function AddToCart({
  product,
}: {
  product: {
    id: string;
    name: string;
    price: number;
    image: string;
    stock: number;
  };
}) {
  const [added, setAdded] = useState(false);
  const [message, setMessage] = useState("");

  const outOfStock = product.stock <= 0;

  function addToCart() {
    if (outOfStock) return;

    const cart = JSON.parse(localStorage.getItem("et_cart") || "[]");
    const old = cart.find((x: any) => x.id === product.id);

    if (old) {
      if (old.quantity >= product.stock) {
        setMessage(`Only ${product.stock} items available.`);
        return;
      }

      old.quantity++;
    } else {
      cart.push({
        ...product,
        quantity: 1,
      });
    }

    localStorage.setItem("et_cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("cart-updated"));
    setAdded(true);
    setMessage("");
  }

  return (
    <div>
      <button
        className="btn"
        onClick={addToCart}
        disabled={outOfStock}
        style={{
          opacity: outOfStock ? 0.5 : 1,
          cursor: outOfStock ? "not-allowed" : "pointer",
        }}
      >
        {outOfStock
          ? "Out of Stock"
          : added
          ? "Added to bag ✓"
          : "Add to bag"}
      </button>

      {message && (
        <p style={{ color: "#b42318", fontSize: 13, marginTop: 10 }}>
          {message}
        </p>
      )}
    </div>
  );
}
