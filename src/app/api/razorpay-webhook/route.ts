
import { NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  console.log("RAZORPAY WEBHOOK RECEIVED", new Date().toISOString());
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers.get("x-razorpay-signature");

    if (!secret || !signature) {
      return NextResponse.json(
        { error: "Missing webhook configuration" },
        { status: 400 }
      );
    }

    const rawBody = await req.text();

    const expected = crypto
      .createHmac("sha256", secret)
      .update(rawBody)
      .digest("hex");

    const expectedBuffer = Buffer.from(expected, "hex");
    const receivedBuffer = Buffer.from(signature, "hex");

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return NextResponse.json(
        { error: "Invalid webhook signature" },
        { status: 400 }
      );
    }

    const body = JSON.parse(rawBody);

    if (body.event !== "payment.captured") {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const payment = body.payload?.payment?.entity;

    if (
      !payment?.id ||
      !payment?.order_id ||
      payment.status !== "captured" ||
      payment.currency !== "INR"
    ) {
      return NextResponse.json(
        { error: "Invalid payment details" },
        { status: 400 }
      );
    }

    await db.$transaction(async (tx) => {
      const alreadyPaid = await tx.order.findFirst({
        where: {
          status: "PAID",
          paymentReference: payment.id,
        },
      });

      if (alreadyPaid) return;

      const order = await tx.order.findFirst({
        where: {
          status: "PENDING",
          paymentReference: payment.order_id,
        },
        include: { items: true },
      });

      if (!order) {
        throw new Error("Matching pending order not found");
      }

      if (payment.amount !== order.amount * 100) {
        throw new Error("Payment amount mismatch");
      }

      const updated = await tx.order.updateMany({
        where: {
          id: order.id,
          status: "PENDING",
          paymentReference: payment.order_id,
        },
        data: {
          status: "PAID",
          paymentReference: payment.id,
        },
      });

      if (updated.count !== 1) {
        throw new Error("Order already processed");
      }

      for (const item of order.items) {
        const stockUpdate = await tx.product.updateMany({
          where: {
            id: item.productId,
            stock: { gte: item.quantity },
          },
          data: {
            stock: { decrement: item.quantity },
          },
        });

        if (stockUpdate.count !== 1) {
          throw new Error("Insufficient stock");
        }
      }
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("RAZORPAY WEBHOOK ERROR:", error);

    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
