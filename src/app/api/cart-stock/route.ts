
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (
      !Array.isArray(body.ids) ||
      body.ids.length > 100 ||
      !body.ids.every((id: unknown) => typeof id === "string")
    ) {
      return NextResponse.json(
        { error: "Invalid product list" },
        { status: 400 }
      );
    }

    const products = await db.product.findMany({
      where: {
        id: { in: body.ids },
        active: true,
      },
      select: {
        id: true,
        stock: true,
      },
    });

    return NextResponse.json({ products });
  } catch (error) {
    console.error("CART STOCK ERROR:", error);

    return NextResponse.json(
      { error: "Unable to check stock" },
      { status: 500 }
    );
  }
}
