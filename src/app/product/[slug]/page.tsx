
import { notFound } from "next/navigation";
import StoreHeader from "@/components/StoreHeader";
import Footer from "@/components/Footer";
import AddToCart from "./AddToCart";
import { db } from "@/lib/db";

export default async function Product({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = await db.product.findUnique({ where: { slug } });

  if (!p || !p.active) notFound();

  const outOfStock = p.stock <= 0;

  return (
    <>
      <StoreHeader />
      <main
        className="wrap section"
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 50,
        }}
      >
        <img
          src={p.image}
          alt={p.name}
          style={{
            width: "100%",
            aspectRatio: "4/5",
            objectFit: "cover",
          }}
        />

        <div style={{ paddingTop: 35 }}>
          <div className="eyebrow">{p.category}</div>

          <h1 className="serif" style={{ fontSize: 46, margin: "15px 0" }}>
            {p.name}
          </h1>

          <div style={{ fontSize: 18, marginBottom: 22 }}>
            ₹{p.price.toLocaleString("en-IN")}
          </div>

          <p className="muted" style={{ lineHeight: 1.9 }}>
            {p.description}
          </p>

          {outOfStock ? (
            <p style={{ color: "#b42318", fontWeight: 600 }}>
              OUT OF STOCK
            </p>
          ) : (
            <p className="muted" style={{ fontSize: 12 }}>
              In stock: {p.stock}
            </p>
          )}

          <AddToCart
            product={{
              id: p.id,
              name: p.name,
              price: p.price,
              image: p.image,
              stock: p.stock,
            }}
          />

          <p className="muted" style={{ fontSize: 12, marginTop: 25 }}>
            Complimentary gift packaging · Secure checkout · Easy returns
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
