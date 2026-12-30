
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { razorpay, stripe } from "@/lib/payments";

const schema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      quantity: z.number().int().min(1).max(20),
    })
  ).min(1),
  customer: z.object({
    name: z.string().min(2),
    email: z.string().email(),
    phone: z.string().min(8),
    address: z.string().min(4),
    city: z.string().min(2),
    postalCode: z.string().min(4),
  }),
  provider: z.enum(["razorpay", "stripe"]),
});

type CheckoutProduct = {
  id: string;
  price: number;
  name: string;
  image: string;
};

export async function POST(req: Request) {
  try {
    const parsed = schema.safeParse(await req.json());

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check your customer and order details." },
        { status: 400 }
      );
    }

    const input = parsed.data;

    // Prevent duplicate product IDs in the cart.
    const productIds = input.items.map((item) => item.id);

    if (new Set(productIds).size !== productIds.length) {
      return NextResponse.json(
        { error: "Invalid cart items" },
        { status: 400 }
      );
    }

    const products = await db.product.findMany({
      where: {
        id: { in: productIds },
        active: true,
      },
    });

    if (products.length !== input.items.length) {
      return NextResponse.json(
        { error: "One or more products are unavailable" },
        { status: 400 }
      );
    }

    let amount = 0;

    for (const p of products) {
      const item = input.items.find((i) => i.id === p.id)!;

      if (p.stock < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${p.name}` },
          { status: 400 }
        );
      }

      amount += p.price * item.quantity;
    }

    const order = await db.order.create({
      data: {
        email: input.customer.email,
        name: input.customer.name,
        phone: input.customer.phone,
        address: input.customer.address,
        city: input.customer.city,
        postalCode: input.customer.postalCode,
        amount,
        paymentProvider: input.provider,
        items: {
          create: products.map((p: CheckoutProduct) => ({
            productId: p.id,
            quantity: input.items.find((i) => i.id === p.id)!.quantity,
            unitPrice: p.price,
          })),
        },
      },
    });

    if (input.provider === "razorpay") {
      if (!razorpay || !process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID) {
        return NextResponse.json(
          { error: "Razorpay is not configured" },
          { status: 503 }
        );
      }

      const rp = await razorpay.orders.create({
        amount: amount * 100,
        currency: "INR",
        receipt: order.id,
      });

      await db.order.update({
        where: { id: order.id },
        data: { paymentReference: rp.id },
      });

      return NextResponse.json({
        orderId: order.id,
        razorpayOrderId: rp.id,
        amount,
        keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      });
    }

    if (!stripe) {
      return NextResponse.json(
        { error: "Stripe is not configured" },
        { status: 503 }
      );
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: input.customer.email,
      line_items: products.map((p: CheckoutProduct) => ({
        quantity: input.items.find((i) => i.id === p.id)!.quantity,
        price_data: {
          currency: "inr",
          unit_amount: p.price * 100,
          product_data: {
            name: p.name,
            images: [p.image],
          },
        },
      })),
      metadata: { orderId: order.id },
      success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/checkout?cancelled=1`,
    });

    await db.order.update({
      where: { id: order.id },
      data: { paymentReference: session.id },
    });

    return NextResponse.json({
      orderId: order.id,
      url: session.url,
    });

  } catch (error) {
    console.error("CHECKOUT ERROR:", error);

    return NextResponse.json(
      { error: "Unable to create checkout. Please try again." },
      { status: 500 }
    );
  }
}
