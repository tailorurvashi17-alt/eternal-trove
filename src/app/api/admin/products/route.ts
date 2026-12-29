
import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  if (!(await getAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const b = await req.json();
    const name = String(b.name);

    const slug =
      name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") +
      "-" +
      Date.now().toString().slice(-5);

    const p = await db.product.create({
      data: {
        name,
        slug,
        category: String(b.category),
        price: Math.round(Number(b.price)),
        stock: Math.max(0, Math.round(Number(b.stock))),
        image: String(b.image),
        description: String(b.description),
      },
    });

    return NextResponse.json(p);
  } catch {
    return NextResponse.json({ error: "Invalid product" }, { status: 400 });
  }
}

export async function PUT(req: Request) {
  if (!(await getAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const b = await req.json();

    if (!b.id || !b.name || !b.category) {
      return NextResponse.json({ error: "Missing product details" }, { status: 400 });
    }

    const price = Number(b.price);
    const stock = Number(b.stock);

    if (
      !Number.isFinite(price) || price < 0 ||
      !Number.isInteger(stock) || stock < 0
    ) {
      return NextResponse.json({ error: "Invalid price or stock" }, { status: 400 });
    }

    const updated = await db.product.update({
      where: { id: String(b.id) },
      data: {
        name: String(b.name),
        category: String(b.category),
        price: Math.round(price),
        stock,
        image: String(b.image),
        description: String(b.description),
      },
    });

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Could not update product" }, { status: 400 });
  }
}
