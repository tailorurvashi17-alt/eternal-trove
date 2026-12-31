
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function StoreHeader() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    function updateCount() {
      const cart = JSON.parse(
        localStorage.getItem("et_cart") || "[]"
      );

      const total = cart.reduce(
        (sum: number, item: any) => sum + item.quantity,
        0
      );

      setCount(total);
    }

    updateCount();

    window.addEventListener("cart-updated", updateCount);
    window.addEventListener("storage", updateCount);

    return () => {
      window.removeEventListener("cart-updated", updateCount);
      window.removeEventListener("storage", updateCount);
    };
  }, []);

  return (
    <>
      <div className="topbar">
        COMPLIMENTARY SHIPPING ON ORDERS OVER ₹5,000
      </div>

      <header className="header wrap">
        <Link href="/" className="logo">
          eternal trove.
        </Link>

        <nav className="nav">
          <Link href="/shop">Shop</Link>
          <Link href="/shop?category=Rings">Rings</Link>
          <Link href="/shop?category=Necklaces">Necklaces</Link>
          <Link href="/#story">Our story</Link>
        </nav>

        <Link href="/cart" aria-label={`Shopping bag with ${count} items`}>
          Bag ({count}) <span>↗</span>
        </Link>
      </header>
    </>
  );
}
