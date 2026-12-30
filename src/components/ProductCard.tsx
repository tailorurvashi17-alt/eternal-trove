
import Link from "next/link";

export default function ProductCard({
  p,
}: {
  p: {
    id: string;
    name: string;
    slug: string;
    price: number;
    image: string;
    category: string;
    stock: number;
  };
}) {
  const outOfStock = p.stock <= 0;

  return (
    <Link href={`/product/${p.slug}`}>
      <div style={{ position: "relative" }}>
        <img
          className="product-img"
          src={p.image}
          alt={p.name}
        />

        {outOfStock && (
          <span
            style={{
              position: "absolute",
              top: 12,
              left: 12,
              background: "#333",
              color: "#fff",
              padding: "7px 12px",
              fontSize: 11,
              letterSpacing: 1,
            }}
          >
            OUT OF STOCK
          </span>
        )}
      </div>

      <div className="tag" style={{ marginTop: 14 }}>
        {p.category}
      </div>

      <div className="product-name">{p.name}</div>

      <div className="price">
        ₹{p.price.toLocaleString("en-IN")}
      </div>

      {!outOfStock && p.stock <= 5 && (
        <div style={{ color: "#a36b32", fontSize: 12, marginTop: 6 }}>
          Only {p.stock} left
        </div>
      )}
    </Link>
  );
}
